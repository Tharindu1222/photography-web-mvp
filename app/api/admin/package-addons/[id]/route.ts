import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import {
  handleRouteError,
  jsonError,
  parsePositiveIntId,
} from "@/lib/api";
import { readJsonBody, sortOrderField } from "@/lib/schemas";

const updateSchema = z.object({
  name: z.string().trim().min(1).max(255).optional(),
  price: z.number().nonnegative().max(9_999_999_999).optional(),
  sort_order: sortOrderField,
  is_active: z.union([z.boolean(), z.number()]).optional(),
});

export async function PUT(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const { id: raw } = await context.params;
    const id = parsePositiveIntId(raw);
    if (!id) return jsonError("Invalid id", 400);

    const body = updateSchema.parse(await readJsonBody(request));
    const fields: string[] = [];
    const values: Record<string, string | number> = { id };

    if (body.name !== undefined) {
      fields.push("name = :name");
      values.name = body.name;
    }
    if (body.price !== undefined) {
      fields.push("price = :price");
      values.price = body.price;
    }
    if (body.sort_order !== undefined) {
      fields.push("sort_order = :sort_order");
      values.sort_order = body.sort_order;
    }
    if (body.is_active !== undefined) {
      fields.push("is_active = :is_active");
      values.is_active = body.is_active ? 1 : 0;
    }

    if (fields.length === 0) return jsonError("No fields to update", 400);

    const pool = getPool();
    const [result] = await pool.query(
      `UPDATE package_addons SET ${fields.join(", ")} WHERE id = :id`,
      values
    );
    const header = result as { affectedRows: number };
    if (!header.affectedRows) return jsonError("Add-on not found", 404);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not update add-on");
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const { id: raw } = await context.params;
    const id = parsePositiveIntId(raw);
    if (!id) return jsonError("Invalid id", 400);

    const pool = getPool();
    const [result] = await pool.query(
      "DELETE FROM package_addons WHERE id = :id",
      { id }
    );
    const header = result as { affectedRows: number };
    if (!header.affectedRows) return jsonError("Add-on not found", 404);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not delete add-on");
  }
}
