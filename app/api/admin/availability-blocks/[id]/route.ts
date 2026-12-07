import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import {
  handleRouteError,
  jsonError,
  parsePositiveIntId,
} from "@/lib/api";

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
      "DELETE FROM availability_blocks WHERE id = :id",
      { id }
    );
    const header = result as { affectedRows: number };
    if (!header.affectedRows) return jsonError("Block not found", 404);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not delete block");
  }
}
