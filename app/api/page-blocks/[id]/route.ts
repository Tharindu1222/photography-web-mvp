import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { handleRouteError, jsonError, parsePositiveIntId } from "@/lib/api";
import { deleteById, updateById } from "@/lib/crud";
import { revalidatePublicSite } from "@/lib/revalidate-public";
import { pageBlockUpdateSchema, readJsonBody } from "@/lib/schemas";

type Params = { params: Promise<{ id: string }> };

const LIST_GROUPS = new Set(["category", "testimonial"]);

export async function PUT(request: Request, { params }: Params) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  const id = parsePositiveIntId((await params).id);
  if (id === null) return jsonError("Invalid id", 400);

  try {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT group_key FROM page_blocks WHERE id = :id",
      { id }
    );
    const group = rows[0]?.group_key;
    if (typeof group !== "string") return jsonError("Not found", 404);

    const body = pageBlockUpdateSchema(group).parse(await readJsonBody(request));
    const affected = await updateById("page_blocks", id, body);
    if (affected === 0) return jsonError("Not found", 404);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not update page block");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  const id = parsePositiveIntId((await params).id);
  if (id === null) return jsonError("Invalid id", 400);

  try {
    const pool = getPool();
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT group_key FROM page_blocks WHERE id = :id",
      { id }
    );
    const group = rows[0]?.group_key;
    if (typeof group !== "string") return jsonError("Not found", 404);
    if (!LIST_GROUPS.has(group)) {
      return jsonError("This section cannot be deleted", 400);
    }

    const affected = await deleteById("page_blocks", id);
    if (affected === 0) return jsonError("Not found", 404);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not delete page block");
  }
}
