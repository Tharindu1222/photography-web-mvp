import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { handleRouteError, jsonError, parsePositiveIntId } from "@/lib/api";
import { updateById } from "@/lib/crud";
import { revalidatePublicSite } from "@/lib/revalidate-public";
import { readJsonBody, shutterServiceUpdateSchema } from "@/lib/schemas";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  const id = parsePositiveIntId((await params).id);
  if (id === null) return jsonError("Invalid id", 400);

  try {
    const body = shutterServiceUpdateSchema.parse(await readJsonBody(request));
    const affected = await updateById("shutter_services", id, body);
    if (affected === 0) return jsonError("Not found", 404);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not update service");
  }
}
