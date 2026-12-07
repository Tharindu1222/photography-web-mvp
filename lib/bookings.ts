import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getPool, type Booking, type BookingAddonSnapshot } from "@/lib/db";
import { money } from "@/lib/money";

export { money } from "@/lib/money";

export const DEPOSIT_PERCENT = 30;

export const HELD_STATUSES = ["deposit_paid", "confirmed"] as const;

export function parseAddonsJson(
  raw: Booking["addons_json"]
): BookingAddonSnapshot[] {
  if (Array.isArray(raw)) return raw;
  if (typeof raw === "string") {
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
}

export function remainingBalance(
  totalAmount: number,
  depositAmount: number,
  status: string,
  paidTotal?: number
): number {
  if (typeof paidTotal === "number") {
    return money(Math.max(0, totalAmount - paidTotal));
  }
  if (status === "pending_payment" || status === "cancelled") {
    return money(totalAmount);
  }
  // Deposit collected; balance due after photographer confirms.
  return money(Math.max(0, totalAmount - depositAmount));
}

/** Sum of successful PayHere payments for a booking. */
export async function getBookingPaidTotal(bookingId: number): Promise<number> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT COALESCE(SUM(amount), 0) AS paid
     FROM payments
     WHERE booking_id = :id AND status = 'success'`,
    { id: bookingId }
  );
  return money(Number((rows[0] as { paid: number | string } | undefined)?.paid || 0));
}

export function calcDeposit(total: number, percent = DEPOSIT_PERCENT): number {
  return money((total * percent) / 100);
}

export async function getDepositPercent(): Promise<number> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT setting_value FROM site_settings WHERE setting_key = 'deposit_percent' LIMIT 1"
  );
  const n = Number(rows[0]?.setting_value);
  if (!Number.isFinite(n) || n <= 0 || n > 100) return DEPOSIT_PERCENT;
  return n;
}

export function toDateOnly(value: string | Date): string {
  if (typeof value === "string") {
    // Handles "YYYY-MM-DD" and ISO timestamps from JSON/MySQL.
    const m = value.match(/^(\d{4}-\d{2}-\d{2})/);
    if (m) return m[1];
    const d = new Date(value);
    if (!Number.isNaN(d.getTime())) {
      return localYmd(d);
    }
    return value.slice(0, 10);
  }
  return localYmd(value);
}

function localYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export type BookingRow = Booking & {
  package_name?: string;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
};

export function mapBookingRow(row: BookingRow): BookingRow {
  return {
    ...row,
    package_price: Number(row.package_price),
    total_amount: Number(row.total_amount),
    deposit_amount: Number(row.deposit_amount),
    deposit_percent: Number(row.deposit_percent),
    discount_amount: Number(row.discount_amount || 0),
    addons_json: parseAddonsJson(row.addons_json),
    event_date: toDateOnly(row.event_date as string | Date),
  };
}

export async function isDateUnavailable(
  eventDate: string,
  excludeBookingId?: number
): Promise<boolean> {
  const pool = getPool();
  const [blocks] = await pool.query<RowDataPacket[]>(
    `SELECT id FROM availability_blocks
     WHERE block_date = :d AND block_type = 'blocked'
     LIMIT 1`,
    { d: eventDate }
  );
  if (blocks.length > 0) return true;

  // Only completed deposits / confirmed bookings lock a date.
  if (excludeBookingId) {
    const [held] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM bookings
       WHERE event_date = :d
         AND status IN ('deposit_paid', 'confirmed')
         AND id <> :id
       LIMIT 1`,
      { d: eventDate, id: excludeBookingId }
    );
    return held.length > 0;
  }

  const [held] = await pool.query<RowDataPacket[]>(
    `SELECT id FROM bookings
     WHERE event_date = :d
       AND status IN ('deposit_paid', 'confirmed')
     LIMIT 1`,
    { d: eventDate }
  );
  return held.length > 0;
}

export type AvailabilityRange = {
  reserved: string[];
  blocked: string[];
  tentative: string[];
  unavailable: string[];
};

export async function getAvailabilityRange(
  from: string,
  to: string
): Promise<AvailabilityRange> {
  const pool = getPool();
  const [blockRows] = await pool.query<RowDataPacket[]>(
    `SELECT block_date AS d, block_type FROM availability_blocks
     WHERE block_date BETWEEN :from AND :to`,
    { from, to }
  );
  // Calendar only shows deposit-complete / confirmed reservations.
  const [bookingRows] = await pool.query<RowDataPacket[]>(
    `SELECT event_date AS d FROM bookings
     WHERE event_date BETWEEN :from AND :to
       AND status IN ('deposit_paid', 'confirmed')`,
    { from, to }
  );

  const blocked = Array.from(
    new Set(
      blockRows
        .filter((r) => r.block_type === "blocked")
        .map((r) => toDateOnly(r.d as string | Date))
    )
  ).sort();
  const tentative = Array.from(
    new Set(
      blockRows
        .filter((r) => r.block_type === "tentative")
        .map((r) => toDateOnly(r.d as string | Date))
    )
  ).sort();
  const reserved = Array.from(
    new Set(bookingRows.map((r) => toDateOnly(r.d as string | Date)))
  ).sort();
  const unavailable = Array.from(new Set([...blocked, ...reserved])).sort();
  return { reserved, blocked, tentative, unavailable };
}

export async function getUnavailableDates(
  from: string,
  to: string
): Promise<string[]> {
  const range = await getAvailabilityRange(from, to);
  return range.unavailable;
}

export async function getBookingById(
  id: number
): Promise<BookingRow | null> {
  const pool = getPool();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT b.*, p.name AS package_name,
            c.name AS customer_name, c.email AS customer_email, c.phone AS customer_phone
     FROM bookings b
     JOIN packages p ON p.id = b.package_id
     JOIN customers c ON c.id = b.customer_id
     WHERE b.id = :id
     LIMIT 1`,
    { id }
  );
  if (!rows[0]) return null;
  return mapBookingRow(rows[0] as BookingRow);
}

export async function insertBooking(params: {
  customerId: number;
  packageId: number;
  eventDate: string;
  contactName: string;
  contactPhone: string;
  contactEmail: string;
  eventLocation: string;
  eventCity: string;
  eventProvince: string;
  eventNotes: string;
  packagePrice: number;
  addons: BookingAddonSnapshot[];
  totalAmount: number;
  depositAmount: number;
  depositPercent?: number;
  discountId?: number | null;
  discountLabel?: string;
  discountAmount?: number;
}): Promise<number> {
  const pool = getPool();
  const depositPercent = params.depositPercent ?? (await getDepositPercent());
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [blocks] = await conn.query<RowDataPacket[]>(
      `SELECT id FROM availability_blocks
       WHERE block_date = :d AND block_type = 'blocked'
       LIMIT 1 FOR UPDATE`,
      { d: params.eventDate }
    );
    if (blocks.length > 0) {
      throw Object.assign(new Error("Date unavailable"), { code: "DATE_UNAVAILABLE" });
    }

    const [held] = await conn.query<RowDataPacket[]>(
      `SELECT id FROM bookings
       WHERE event_date = :d
         AND status IN ('deposit_paid', 'confirmed')
       LIMIT 1 FOR UPDATE`,
      { d: params.eventDate }
    );
    if (held.length > 0) {
      throw Object.assign(new Error("Date unavailable"), { code: "DATE_UNAVAILABLE" });
    }

    const [result] = await conn.query<ResultSetHeader>(
      `INSERT INTO bookings (
         customer_id, package_id, event_date,
         contact_name, contact_phone, contact_email,
         event_location, event_city, event_province, event_notes,
         status, package_price, addons_json, total_amount, deposit_amount, deposit_percent,
         discount_id, discount_label, discount_amount
       ) VALUES (
         :customer_id, :package_id, :event_date,
         :contact_name, :contact_phone, :contact_email,
         :event_location, :event_city, :event_province, :event_notes,
         'pending_payment', :package_price, CAST(:addons_json AS JSON),
         :total_amount, :deposit_amount, :deposit_percent,
         :discount_id, :discount_label, :discount_amount
       )`,
      {
        customer_id: params.customerId,
        package_id: params.packageId,
        event_date: params.eventDate,
        contact_name: params.contactName,
        contact_phone: params.contactPhone,
        contact_email: params.contactEmail,
        event_location: params.eventLocation,
        event_city: params.eventCity,
        event_province: params.eventProvince,
        event_notes: params.eventNotes,
        package_price: params.packagePrice,
        addons_json: JSON.stringify(params.addons),
        total_amount: params.totalAmount,
        deposit_amount: params.depositAmount,
        deposit_percent: depositPercent,
        discount_id: params.discountId ?? null,
        discount_label: params.discountLabel ?? "",
        discount_amount: params.discountAmount ?? 0,
      }
    );

    await conn.commit();
    return result.insertId;
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
