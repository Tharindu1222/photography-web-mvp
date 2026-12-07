import { NextResponse } from "next/server";
import { z } from "zod";
import { getSession } from "@/lib/auth";
import { handleRouteError, jsonError } from "@/lib/api";
import { getDepositPercent } from "@/lib/bookings";
import { getPool } from "@/lib/db";
import { readJsonBody } from "@/lib/schemas";

const updateSchema = z.object({
  percent: z.number().min(1).max(100),
});

export async function GET() {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    return NextResponse.json({ percent: await getDepositPercent() });
  } catch (err) {
    return handleRouteError(err, "Could not load deposit percent");
  }
}

export async function PATCH(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = updateSchema.parse(await readJsonBody(request));
    const pool = getPool();
    await pool.query(
      `INSERT INTO site_settings (setting_key, setting_value)
       VALUES ('deposit_percent', :value)
       ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
      { value: String(body.percent) }
    );
    return NextResponse.json({ percent: body.percent });
  } catch (err) {
    return handleRouteError(err, "Could not save deposit percent");
  }
}
