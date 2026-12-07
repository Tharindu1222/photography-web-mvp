import { NextResponse } from "next/server";
import { getPool, type PackageAddon } from "@/lib/db";
import { handleRouteError, parsePositiveIntId, jsonError } from "@/lib/api";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id: raw } = await context.params;
    const id = parsePositiveIntId(raw);
    if (!id) return jsonError("Invalid package id", 400);

    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, package_id, name, price, sort_order, is_active, created_at
       FROM package_addons
       WHERE package_id = :id AND is_active = 1
       ORDER BY sort_order ASC, id ASC`,
      { id }
    );
    const list = (rows as PackageAddon[]).map((a) => ({
      ...a,
      price: Number(a.price),
    }));
    return NextResponse.json(list);
  } catch (err) {
    return handleRouteError(err, "Could not load add-ons");
  }
}
