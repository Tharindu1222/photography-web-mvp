import { NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { z } from "zod";
import {
  handleRouteError,
  jsonError,
  parsePositiveIntId,
} from "@/lib/api";
import { getSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { readJsonBody } from "@/lib/schemas";

const nullableDate = z.union([
  z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  z.literal(""),
  z.null(),
]);
const activeFlag = z
  .union([z.boolean(), z.literal(0), z.literal(1)])
  .transform((value) => (value ? 1 : 0));

const updateSchema = z
  .object({
    name: z.string().trim().min(1).max(255),
    code: z.string().trim().max(64).nullable(),
    type: z.enum(["percent", "fixed"]),
    value: z.number().positive().max(9_999_999_999),
    starts_at: nullableDate,
    ends_at: nullableDate,
    active: activeFlag,
    package_id: z.number().int().positive().nullable(),
  })
  .refine(
    (value) => value.type !== "percent" || value.value <= 100,
    { path: ["value"], message: "Percent discount must be at most 100" }
  )
  .refine(
    (value) =>
      !value.starts_at ||
      !value.ends_at ||
      value.starts_at <= value.ends_at,
    { path: ["ends_at"], message: "End date must be on or after start date" }
  );

type RouteContext = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const id = parsePositiveIntId((await context.params).id);
    if (!id) return jsonError("Invalid id", 400);
    const body = updateSchema.parse(await readJsonBody(request));
    const pool = getPool();
    if (body.package_id) {
      const [packages] = await pool.query<RowDataPacket[]>(
        "SELECT id FROM packages WHERE id = :id LIMIT 1",
        { id: body.package_id }
      );
      if (!packages.length) return jsonError("Package not found", 404);
    }

    const [result] = await pool.query<ResultSetHeader>(
      `UPDATE discounts
       SET name = :name, code = :code, type = :type, value = :value,
           starts_at = :starts_at, ends_at = :ends_at, active = :active,
           package_id = :package_id
       WHERE id = :id`,
      {
        id,
        ...body,
        code: body.code || null,
        starts_at: body.starts_at || null,
        ends_at: body.ends_at || null,
        active: body.active,
      }
    );
    if (!result.affectedRows) return jsonError("Discount not found", 404);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not update discount");
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const id = parsePositiveIntId((await context.params).id);
    if (!id) return jsonError("Invalid id", 400);
    const pool = getPool();
    const [result] = await pool.query<ResultSetHeader>(
      "DELETE FROM discounts WHERE id = :id",
      { id }
    );
    if (!result.affectedRows) return jsonError("Discount not found", 404);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not delete discount");
  }
}
