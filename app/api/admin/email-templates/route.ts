import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { handleRouteError, jsonError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { getPool } from "@/lib/db";

export async function GET() {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const [rows] = await getPool().query<RowDataPacket[]>(
      `SELECT id, template_key, subject, body_html, updated_at
       FROM email_templates
       ORDER BY template_key`
    );
    return NextResponse.json(rows);
  } catch (error) {
    return handleRouteError(error, "Could not load email templates");
  }
}
