import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getPool, type PageBlock } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { handleRouteError, jsonError } from "@/lib/api";
import { insertOrdered } from "@/lib/crud";
import { revalidatePublicSite } from "@/lib/revalidate-public";
import { pageBlockCreateSchema, readJsonBody } from "@/lib/schemas";

const LIST_GROUPS = new Set(["category", "testimonial"]);

function slotKey(group: string, title: string): string {
  if (!LIST_GROUPS.has(group)) return group;
  const slug =
    title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 32) || "item";
  return `${group}-${slug}-${Date.now().toString(36)}`.slice(0, 64);
}

export async function GET() {
  try {
    const pool = getPool();
    const [rows] = await pool.query(
      `SELECT id, group_key, slot_key, eyebrow, title, body, image, sort_order
       FROM page_blocks
       ORDER BY sort_order ASC, id ASC`
    );
    return NextResponse.json(rows as PageBlock[]);
  } catch (err) {
    return handleRouteError(err, "Could not load page blocks");
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = pageBlockCreateSchema.parse(await readJsonBody(request));
    const pool = getPool();

    if (!LIST_GROUPS.has(body.group_key)) {
      const [existing] = await pool.query<RowDataPacket[]>(
        "SELECT id FROM page_blocks WHERE group_key = :group_key LIMIT 1",
        { group_key: body.group_key }
      );
      if (existing.length > 0) {
        return jsonError("This section already exists", 409);
      }
    }

    const eyebrow = "eyebrow" in body ? body.eyebrow : "";
    const title = "title" in body ? body.title : "";
    const copy = "body" in body ? body.body : "";
    const id = await insertOrdered(
      "page_blocks",
      {
        group_key: body.group_key,
        slot_key: slotKey(body.group_key, title),
        eyebrow,
        title,
        body: copy,
        image: body.image,
      },
      undefined,
      { column: "group_key", value: body.group_key }
    );

    revalidatePublicSite();
    return NextResponse.json({ id }, { status: 201 });
  } catch (err) {
    return handleRouteError(err, "Could not save page block");
  }
}
