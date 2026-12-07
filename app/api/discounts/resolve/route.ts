import { NextResponse } from "next/server";
import { z } from "zod";
import { handleRouteError, jsonError } from "@/lib/api";
import { resolveDiscount } from "@/lib/discounts";
import { readJsonBody } from "@/lib/schemas";

const schema = z.object({
  package_id: z.number().int().positive(),
  event_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  code: z.string().trim().max(64).optional(),
});

export async function POST(request: Request) {
  try {
    const body = schema.parse(await readJsonBody(request));
    const discount = await resolveDiscount({
      code: body.code,
      packageId: body.package_id,
      onDate: body.event_date,
    });
    if (!discount) return NextResponse.json({ discount: null });
    return NextResponse.json({
      discount: {
        id: discount.id,
        name: discount.name,
        code: discount.code,
        type: discount.type,
        value: discount.value,
      },
    });
  } catch (err) {
    if (
      typeof err === "object" &&
      err &&
      "code" in err &&
      (err as { code: string }).code === "INVALID_DISCOUNT"
    ) {
      return jsonError("Invalid or unavailable discount code", 400, {
        code: "INVALID_DISCOUNT",
      });
    }
    return handleRouteError(err, "Could not validate discount");
  }
}
