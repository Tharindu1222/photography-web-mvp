import { NextResponse } from "next/server";
import { z } from "zod";
import { getAvailabilityRange } from "@/lib/bookings";
import { handleRouteError, jsonError } from "@/lib/api";

const querySchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const parsed = querySchema.parse({
      from: url.searchParams.get("from"),
      to: url.searchParams.get("to"),
    });
    if (parsed.to < parsed.from) {
      return jsonError("`to` must be on or after `from`", 400, {
        code: "INVALID_DATE_RANGE",
      });
    }
    const range = await getAvailabilityRange(parsed.from, parsed.to);
    return NextResponse.json(range);
  } catch (err) {
    return handleRouteError(err, "Could not load availability");
  }
}
