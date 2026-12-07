import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { handleRouteError, jsonError } from "@/lib/api";
import { upsertSettings } from "@/lib/crud";
import { getShutterSettings } from "@/lib/data";
import { revalidatePublicSite } from "@/lib/revalidate-public";
import { readJsonBody, shutterSettingsSchema } from "@/lib/schemas";

export async function GET() {
  try {
    return NextResponse.json(await getShutterSettings());
  } catch (err) {
    return handleRouteError(err, "Could not load Shutter settings");
  }
}

export async function PUT(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = shutterSettingsSchema.parse(await readJsonBody(request));
    await upsertSettings(body);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not save Shutter settings");
  }
}
