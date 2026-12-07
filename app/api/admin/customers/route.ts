import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { handleRouteError, jsonError } from "@/lib/api";

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const q = new URL(request.url).searchParams.get("q")?.trim() || "";
    const pool = getPool();

    const params: Record<string, string> = {};
    let where = "";
    if (q) {
      where = `WHERE c.name LIKE :q OR c.email LIKE :q OR c.phone LIKE :q`;
      params.q = `%${q}%`;
    }

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT
         c.id,
         c.name,
         c.email,
         c.phone,
         c.created_at,
         COUNT(b.id) AS booking_count,
         SUM(b.status IN ('deposit_paid', 'confirmed')) AS active_bookings,
         MAX(b.event_date) AS latest_event_date
       FROM customers c
       LEFT JOIN bookings b ON b.customer_id = c.id
       ${where}
       GROUP BY c.id, c.name, c.email, c.phone, c.created_at
       ORDER BY c.created_at DESC`,
      params
    );

    return NextResponse.json(
      rows.map((r) => ({
        id: Number(r.id),
        name: String(r.name || ""),
        email: String(r.email || ""),
        phone: String(r.phone || ""),
        created_at: String(r.created_at || ""),
        booking_count: Number(r.booking_count || 0),
        active_bookings: Number(r.active_bookings || 0),
        latest_event_date: r.latest_event_date
          ? String(r.latest_event_date).slice(0, 10)
          : null,
      }))
    );
  } catch (err) {
    return handleRouteError(err, "Could not load customers");
  }
}
