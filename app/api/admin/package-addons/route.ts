import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { getPool, type PackageAddon } from "@/lib/db";
import { handleRouteError, jsonError } from "@/lib/api";
import { readJsonBody, sortOrderField } from "@/lib/schemas";

const createSchema = z.object({
  package_id: z.number().int().positive(),
  name: z.string().trim().min(1).max(255),
  price: z.number().nonnegative().max(9_999_999_999),
  sort_order: sortOrderField,
  is_active: z.union([z.boolean(), z.number()]).optional().default(true),
});

export async function GET(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const url = new URL(request.url);
    const packageIdRaw = url.searchParams.get("package_id");
    const pool = getPool();

    if (packageIdRaw) {
      const packageId = Number(packageIdRaw);
      if (!Number.isInteger(packageId) || packageId < 1) {
        return jsonError("Invalid package_id", 400);
      }
      const [rows] = await pool.query(
        `SELECT id, package_id, name, price, sort_order, is_active, created_at
         FROM package_addons WHERE package_id = :package_id
         ORDER BY sort_order ASC, id ASC`,
        { package_id: packageId }
      );
      return NextResponse.json(
        (rows as PackageAddon[]).map((a) => ({ ...a, price: Number(a.price) }))
      );
    }

    const [rows] = await pool.query(
      `SELECT id, package_id, name, price, sort_order, is_active, created_at
       FROM package_addons ORDER BY package_id ASC, sort_order ASC, id ASC`
    );
    return NextResponse.json(
      (rows as PackageAddon[]).map((a) => ({ ...a, price: Number(a.price) }))
    );
  } catch (err) {
    return handleRouteError(err, "Could not load add-ons");
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = createSchema.parse(await readJsonBody(request));
    const pool = getPool();
    const [pkg] = await pool.query(
      "SELECT id FROM packages WHERE id = :id LIMIT 1",
      { id: body.package_id }
    );
    if (!(pkg as unknown[]).length) return jsonError("Package not found", 404);

    let sortOrder = body.sort_order;
    if (sortOrder === undefined) {
      const [maxRows] = await pool.query(
        `SELECT COALESCE(MAX(sort_order), -1) AS m FROM package_addons
         WHERE package_id = :package_id`,
        { package_id: body.package_id }
      );
      sortOrder = Number((maxRows as { m: number }[])[0]?.m ?? -1) + 1;
    }

    const [result] = await pool.query(
      `INSERT INTO package_addons (package_id, name, price, sort_order, is_active)
       VALUES (:package_id, :name, :price, :sort_order, :is_active)`,
      {
        package_id: body.package_id,
        name: body.name,
        price: body.price,
        sort_order: sortOrder,
        is_active: body.is_active ? 1 : 0,
      }
    );
    const insert = result as { insertId: number };
    return NextResponse.json(
      {
        id: insert.insertId,
        package_id: body.package_id,
        name: body.name,
        price: body.price,
        sort_order: sortOrder,
        is_active: body.is_active ? 1 : 0,
      },
      { status: 201 }
    );
  } catch (err) {
    return handleRouteError(err, "Could not create add-on");
  }
}
