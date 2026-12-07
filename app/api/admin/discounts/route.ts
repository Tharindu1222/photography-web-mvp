import { NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { z } from "zod";
import { handleRouteError, jsonError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { getPool, type Discount } from "@/lib/db";
import { readJsonBody } from "@/lib/schemas";

const nullableDate = z.union([
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  z.literal(""),
  z.null(),
]);
const activeFlag = z
  .union([z.boolean(), z.literal(0), z.literal(1)])
  .transform((value) => (value ? 1 : 0));

const createSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    code: z.string().trim().max(64).nullable().optional(),
    type: z.enum(["percent", "fixed"]),
    value: z.number().positive().max(9_999_999_999),
    starts_at: nullableDate.optional(),
    ends_at: nullableDate.optional(),
    active: activeFlag.optional().default(1),
    package_id: z.number().int().positive().nullable().optional(),
  })
  .refine(
    (value) =>
      value.type !== "percent" || (value.value > 0 && value.value <= 100),
    { path: ["value"], message: "Percent discount must be between 0 and 100" }
  )
  .refine(
    (value) =>
      !value.starts_at ||
      !value.ends_at ||
      value.starts_at <= value.ends_at,
    { path: ["ends_at"], message: "End date must be on or after start date" }
  );

export async function GET() {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT d.id, d.name, d.code, d.type, d.value, d.starts_at, d.ends_at,
              d.active, d.package_id, d.created_at, d.updated_at,
              p.name AS package_name
       FROM discounts d
       LEFT JOIN packages p ON p.id = d.package_id
       ORDER BY d.active DESC, d.id DESC`
    );
    return NextResponse.json(
      rows.map((row) => ({
        ...row,
        value: Number(row.value),
        active: Number(row.active),
      }))
    );
  } catch (err) {
    return handleRouteError(err, "Could not load discounts");
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = createSchema.parse(await readJsonBody(request));
    const pool = getPool();
    if (body.package_id) {
      const [packages] = await pool.query<RowDataPacket[]>(
        "SELECT id FROM packages WHERE id = :id LIMIT 1",
        { id: body.package_id }
      );
      if (!packages.length) return jsonError("Package not found", 404);
    }

    const values = {
      ...body,
      code: body.code || null,
      starts_at: body.starts_at || null,
      ends_at: body.ends_at || null,
      package_id: body.package_id || null,
      active: body.active,
    };
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO discounts
         (name, code, type, value, starts_at, ends_at, active, package_id)
       VALUES
         (:name, :code, :type, :value, :starts_at, :ends_at, :active, :package_id)`,
      values
    );
    return NextResponse.json(
      { id: result.insertId, ...values } satisfies Partial<Discount>,
      { status: 201 }
    );
  } catch (err) {
    return handleRouteError(err, "Could not create discount");
  }
}
