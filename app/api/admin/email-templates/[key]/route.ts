import { NextResponse } from "next/server";
import type { ResultSetHeader } from "mysql2";
import { z } from "zod";
import { handleRouteError, jsonError } from "@/lib/api";
import { getSession } from "@/lib/auth";
import { getPool } from "@/lib/db";
import { readJsonBody } from "@/lib/schemas";

const updateSchema = z
  .object({
    subject: z.string().trim().min(1).max(255),
    body_html: z.string().trim().min(1).max(200_000),
  })
  .strict();

type RouteContext = { params: Promise<{ key: string }> };

export async function PATCH(request: Request, context: RouteContext) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const key = (await context.params).key;
    if (!/^[a-z0-9_]{1,100}$/.test(key)) {
      return jsonError("Invalid template key", 400);
    }

    const body = updateSchema.parse(await readJsonBody(request));
    const [result] = await getPool().query<ResultSetHeader>(
      `UPDATE email_templates
       SET subject = :subject, body_html = :body_html
       WHERE template_key = :key`,
      { key, ...body }
    );
    if (!result.affectedRows) return jsonError("Email template not found", 404);

    return NextResponse.json({ ok: true });
  } catch (error) {
    return handleRouteError(error, "Could not update email template");
  }
}
