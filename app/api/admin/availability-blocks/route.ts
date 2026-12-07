import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getPool, type AvailabilityBlock } from "@/lib/db";
import { toDateOnly } from "@/lib/bookings";
import { handleRouteError, jsonError } from "@/lib/api";
import { readJsonBody } from "@/lib/schemas";

const createSchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  reason: z.string().trim().max(255).optional().default(""),
  block_type: z.enum(["blocked", "tentative"]).optional().default("blocked"),
});

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const url = new URL(request.url);
    const from = url.searchParams.get("from");
    const to = url.searchParams.get("to");
    const pool = getPool();

    if (from && to) {
      const [rows] = await pool.query(
        `SELECT id, block_date, reason, created_by_admin, block_type, created_at
         FROM availability_blocks
         WHERE block_date BETWEEN :from AND :to
         ORDER BY block_date ASC`,
        { from, to }
      );
      return NextResponse.json(
        (rows as AvailabilityBlock[]).map((r) => ({
          ...r,
          block_date: toDateOnly(r.block_date as unknown as string),
        }))
      );
    }

    const [rows] = await pool.query(
      `SELECT id, block_date, reason, created_by_admin, block_type, created_at
       FROM availability_blocks ORDER BY block_date DESC LIMIT 365`
    );
    return NextResponse.json(
      (rows as AvailabilityBlock[]).map((r) => ({
        ...r,
        block_date: toDateOnly(r.block_date as unknown as string),
      }))
    );
  } catch (err) {
    return handleRouteError(err, "Could not load blocks");
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = createSchema.parse(await readJsonBody(request));
    const pool = getPool();
    const [result] = await pool.query(
      `INSERT INTO availability_blocks
         (block_date, reason, created_by_admin, block_type)
       VALUES (:block_date, :reason, :created_by_admin, :block_type)`,
      {
        block_date: body.date,
        reason: body.reason,
        created_by_admin: session.email,
        block_type: body.block_type,
      }
    );
    const insert = result as { insertId: number };
    return NextResponse.json(
      {
        id: insert.insertId,
        block_date: body.date,
        reason: body.reason,
        created_by_admin: session.email,
        block_type: body.block_type,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleRouteError(err, "Could not create block");
  }
}
