import assert from "node:assert";

async function main() {
  const pricingModule = await import("../lib/pricing.ts");
  const { computeQuote } = pricingModule.default ?? pricingModule;
  const q = computeQuote({
    packagePrice: 100000,
    addonPrices: [10000],
    discountType: "percent",
    discountValue: 10,
    depositPercent: 30,
  });
  assert.strictEqual(q.subtotal, 110000);
  assert.strictEqual(q.discountAmount, 11000);
  assert.strictEqual(q.total, 99000);
  assert.strictEqual(q.depositAmount, 29700);
  assert.strictEqual(q.balanceAmount, 69300);
  console.log("test-pricing OK");
}

main();
