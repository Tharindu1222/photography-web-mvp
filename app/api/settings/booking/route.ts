import { NextResponse } from "next/server";
import { handleRouteError } from "@/lib/api";
import { getDepositPercent } from "@/lib/bookings";

export async function GET() {
  try {
    return NextResponse.json({ depositPercent: await getDepositPercent() });
  } catch (err) {
    return handleRouteError(err, "Could not load booking settings");
  }
}
