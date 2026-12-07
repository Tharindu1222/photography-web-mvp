import { money } from "@/lib/money";

export type QuoteInput = {
  packagePrice: number;
  addonPrices: number[];
  discountType?: "percent" | "fixed" | null;
  discountValue?: number;
  depositPercent: number;
};

export type Quote = {
  subtotal: number;
  discountAmount: number;
  total: number;
  depositAmount: number;
  balanceAmount: number;
  depositPercent: number;
};

export function computeQuote(input: QuoteInput): Quote {
  const subtotal = money(
    Number(input.packagePrice) +
      input.addonPrices.reduce((s, n) => s + Number(n || 0), 0)
  );
  let discountAmount = 0;
  if (input.discountType === "percent" && input.discountValue) {
    discountAmount = money((subtotal * Number(input.discountValue)) / 100);
  } else if (input.discountType === "fixed" && input.discountValue) {
    discountAmount = money(Math.min(subtotal, Number(input.discountValue)));
  }
  const total = money(Math.max(0, subtotal - discountAmount));
  const depositPercent = Number(input.depositPercent) || 30;
  const depositAmount = money((total * depositPercent) / 100);
  const balanceAmount = money(Math.max(0, total - depositAmount));
  return {
    subtotal,
    discountAmount,
    total,
    depositAmount,
    balanceAmount,
    depositPercent,
  };
}
