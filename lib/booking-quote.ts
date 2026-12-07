import type { Quote } from "@/lib/pricing";

type DiscountResolveInput = {
  packageId: number;
  eventDate: string;
  code: string;
};

export function buildDiscountResolveBody(input: DiscountResolveInput) {
  const code = input.code.trim();
  return {
    package_id: input.packageId,
    event_date: input.eventDate,
    ...(code ? { code } : {}),
  };
}

export function quotesMatch(current: Quote | null, fresh: Quote) {
  if (!current) return false;
  return (
    current.subtotal === fresh.subtotal &&
    current.discountAmount === fresh.discountAmount &&
    current.total === fresh.total &&
    current.depositAmount === fresh.depositAmount &&
    current.balanceAmount === fresh.balanceAmount &&
    current.depositPercent === fresh.depositPercent
  );
}
