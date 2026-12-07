import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/api";
import { getShutterServices } from "@/lib/data";

export async function GET() {
  try {
    return NextResponse.json(await getShutterServices());
  } catch (err) {
    return handleRouteError(err, "Could not load services");
  }
}
