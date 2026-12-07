import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { handleRouteError, jsonError, parsePositiveIntId } from "@/lib/api";
import { deleteById, updateById } from "@/lib/crud";
import { revalidatePublicSite } from "@/lib/revalidate-public";
import { readJsonBody, shutterFrameUpdateSchema } from "@/lib/schemas";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  const id = parsePositiveIntId((await params).id);
  if (id === null) return jsonError("Invalid id", 400);

  try {
    const body = shutterFrameUpdateSchema.parse(await readJsonBody(request));
    const affected = await updateById("shutter_frames", id, {
      ...body,
      featured:
        body.featured === undefined ? undefined : body.featured ? 1 : 0,
    });
    if (affected === 0) return jsonError("Not found", 404);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not update frame");
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  const id = parsePositiveIntId((await params).id);
  if (id === null) return jsonError("Invalid id", 400);

  try {
    const affected = await deleteById("shutter_frames", id);
    if (affected === 0) return jsonError("Not found", 404);
    revalidatePublicSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleRouteError(err, "Could not delete frame");
  }
}
