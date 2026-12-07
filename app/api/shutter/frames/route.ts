import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { handleRouteError, jsonError } from "@/lib/api";
import { insertOrdered } from "@/lib/crud";
import { getShutterFrames } from "@/lib/data";
import { revalidatePublicSite } from "@/lib/revalidate-public";
import { readJsonBody, shutterFrameSchema } from "@/lib/schemas";

export async function GET() {
  try {
    return NextResponse.json(await getShutterFrames());
  } catch (err) {
    return handleRouteError(err, "Could not load frames");
  }
}

export async function POST(request: Request) {
  const session = await getSession();
  if (!session) return jsonError("Unauthorized", 401);

  try {
    const body = shutterFrameSchema.parse(await readJsonBody(request));
    const id = await insertOrdered(
      "shutter_frames",
      {
        title: body.title,
        category: body.category,
        image: body.image,
        featured: body.featured ? 1 : 0,
      },
      body.sort_order
    );
    revalidatePublicSite();
    return NextResponse.json({ id }, { status: 201 });
  } catch (err) {
    return handleRouteError(err, "Could not save frame");
  }
}
