import assert from "node:assert/strict";
import {
  buildDiscountResolveBody,
  quotesMatch,
} from "../lib/booking-quote.ts";

const baseRequest = {
  packageId: 7,
  eventDate: "2026-12-20",
};

assert.deepEqual(
  buildDiscountResolveBody({ ...baseRequest, code: "  " }),
  {
    package_id: 7,
    event_date: "2026-12-20",
  },
  "blank codes must resolve the server's automatic promotion"
);

assert.deepEqual(
  buildDiscountResolveBody({ ...baseRequest, code: " winter10 " }),
  {
    package_id: 7,
    event_date: "2026-12-20",
    code: "winter10",
  },
  "entered codes must be trimmed and sent to the resolver"
);

const displayedQuote = {
  subtotal: 100_000,
  discountAmount: 10_000,
  total: 90_000,
  depositAmount: 27_000,
  balanceAmount: 63_000,
  depositPercent: 30,
};

assert.equal(quotesMatch(displayedQuote, { ...displayedQuote }), true);
assert.equal(
  quotesMatch(displayedQuote, {
    ...displayedQuote,
    discountAmount: 0,
    total: 100_000,
    depositAmount: 30_000,
    balanceAmount: 70_000,
  }),
  false,
  "a changed promotion must force another review"
);

console.log("booking quote regression checks passed");
