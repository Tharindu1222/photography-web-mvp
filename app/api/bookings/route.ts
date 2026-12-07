import { NextResponse } from "next/server";
import { z } from "zod";
import { getPool, type BookingAddonSnapshot, type PackageAddon } from "@/lib/db";
import { getCustomerSession } from "@/lib/customer-auth";
import {
  getDepositPercent,
  insertBooking,
  money,
} from "@/lib/bookings";
import { resolveDiscount } from "@/lib/discounts";
import { computeQuote } from "@/lib/pricing";
import { handleRouteError, jsonError } from "@/lib/api";
import {
  adminNotifyEmail,
  bookingCreatedAdminEmail,
  bookingCreatedEmail,
  sendEmail,
} from "@/lib/email";
import { readJsonBody } from "@/lib/schemas";

const schema = z.object({
  package_id: z.number().int().positive(),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  contact_name: z.string().trim().min(2).max(255),
  contact_phone: z.string().trim().min(7).max(64),
  contact_email: z.string().trim().email().max(255),
  event_location: z.string().trim().min(2).max(512),
  event_city: z.string().trim().min(2).max(128),
  event_province: z.string().trim().min(2).max(128),
  event_notes: z.string().trim().max(5000).optional().default(""),
  addon_ids: z.array(z.number().int().positive()).max(50).optional().default([]),
  discountCode: z.string().trim().max(64).optional(),
  expectedTotal: z.number().finite().nonnegative().optional(),
  expectedDeposit: z.number().finite().nonnegative().optional(),
  expectedDepositPercent: z.number().finite().positive().max(100).optional(),
  expectedDiscountAmount: z.number().finite().nonnegative().optional(),
});

const QUOTE_TOLERANCE = 0.009;

export async function POST(request: Request) {
  const session = await getCustomerSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = schema.parse(await readJsonBody(request));
    const today = new Date();
    const todayStr = today.toISOString().slice(0, 10);
    if (body.event_date < todayStr) {
      return jsonError("Event date must be today or later", 400, {
        code: "INVALID_DATE_RANGE",
      });
    }

    const pool = getPool();
    const [pkgRows] = await pool.query(
      "SELECT id, name, price FROM packages WHERE id = :id LIMIT 1",
      { id: body.package_id }
    );
    const pkg = (pkgRows as Array<{ id: number; name: string; price: number }>)[0];
    if (!pkg) return jsonError("Package not found", 404);

    const uniqueAddonIds = Array.from(new Set(body.addon_ids));
    let addons: BookingAddonSnapshot[] = [];
    if (uniqueAddonIds.length > 0) {
      const placeholders = uniqueAddonIds.map((_, i) => `:a${i}`).join(",");
      const params: Record<string, number> = { package_id: body.package_id };
      uniqueAddonIds.forEach((id, i) => {
        params[`a${i}`] = id;
      });
      const [addonRows] = await pool.query(
        `SELECT id, name, price FROM package_addons
         WHERE package_id = :package_id AND is_active = 1
           AND id IN (${placeholders})`,
        params
      );
      const found = addonRows as PackageAddon[];
      if (found.length !== uniqueAddonIds.length) {
        return jsonError("One or more add-ons are invalid", 400);
      }
      addons = found.map((a) => ({
        id: a.id,
        name: a.name,
        price: Number(a.price),
      }));
    }

    const packagePrice = money(Number(pkg.price));
    const depositPercent = await getDepositPercent();
    let discount;
    try {
      discount = await resolveDiscount({
        code: body.discountCode,
        packageId: body.package_id,
        onDate: body.event_date,
      });
    } catch (err) {
      if (
        typeof err === "object" &&
        err &&
        "code" in err &&
        (err as { code: string }).code === "INVALID_DISCOUNT"
      ) {
        return jsonError("Invalid or unavailable discount code", 400, {
          code: "INVALID_DISCOUNT",
        });
      }
      throw err;
    }
    const quote = computeQuote({
      packagePrice,
      addonPrices: addons.map((addon) => addon.price),
      discountType: discount?.type,
      discountValue: discount?.value,
      depositPercent,
    });
    const totalAmount = quote.total;
    const depositAmount = quote.depositAmount;

    const expectedQuote = [
      [body.expectedTotal, quote.total],
      [body.expectedDeposit, quote.depositAmount],
      [body.expectedDepositPercent, quote.depositPercent],
      [body.expectedDiscountAmount, quote.discountAmount],
    ] as const;
    if (
      expectedQuote.some(
        ([expected, authoritative]) =>
          expected !== undefined &&
          Math.abs(expected - authoritative) > QUOTE_TOLERANCE
      )
    ) {
      return jsonError(
        "Your quote changed. Please review the updated totals.",
        409,
        {
          code: "QUOTE_CHANGED",
          quote,
          subtotal: quote.subtotal,
          total: quote.total,
          deposit: quote.depositAmount,
          balance: quote.balanceAmount,
          depositPercent: quote.depositPercent,
          discountAmount: quote.discountAmount,
        }
      );
    }

    let bookingId: number;
    try {
      bookingId = await insertBooking({
        customerId: session.id,
        packageId: body.package_id,
        eventDate: body.event_date,
        contactName: body.contact_name,
        contactPhone: body.contact_phone,
        contactEmail: body.contact_email.toLowerCase(),
        eventLocation: body.event_location,
        eventCity: body.event_city,
        eventProvince: body.event_province,
        eventNotes: body.event_notes,
        packagePrice,
        addons,
        totalAmount,
        depositAmount,
        depositPercent,
        discountId: discount?.id ?? null,
        discountLabel: discount?.name ?? "",
        discountAmount: quote.discountAmount,
      });
    } catch (err) {
      if (
        typeof err === "object" &&
        err &&
        "code" in err &&
        (err as { code: string }).code === "DATE_UNAVAILABLE"
      ) {
        return jsonError("That date is unavailable", 409, {
          code: "DATE_UNAVAILABLE",
        });
      }
      throw err;
    }

    const customerMail = bookingCreatedEmail({
      customerName: body.contact_name,
      bookingId,
      eventDate: body.event_date,
      packageName: pkg.name,
      depositAmount,
      totalAmount,
    });
    customerMail.to = body.contact_email.toLowerCase();
    await sendEmail(customerMail).catch((err) =>
      console.error("booking created email failed", err)
    );

    const adminMail = bookingCreatedAdminEmail({
      bookingId,
      customerName: body.contact_name,
      customerEmail: body.contact_email.toLowerCase(),
      eventDate: body.event_date,
      packageName: pkg.name,
      totalAmount,
      depositAmount,
    });
    adminMail.to = adminNotifyEmail();
    await sendEmail(adminMail).catch((err) =>
      console.error("booking admin email failed", err)
    );

    return NextResponse.json(
      {
        id: bookingId,
        status: "pending_payment",
        total_amount: totalAmount,
        deposit_amount: depositAmount,
        package_name: pkg.name,
        discount_label: discount?.name ?? "",
        discount_amount: quote.discountAmount,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleRouteError(err, "Could not create booking");
  }
}
