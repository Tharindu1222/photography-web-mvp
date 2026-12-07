import { createHash } from "crypto";
import { requireEnv } from "@/lib/env";

export type PayHereCheckoutFields = {
  merchant_id: string;
  return_url: string;
  cancel_url: string;
  notify_url: string;
  order_id: string;
  items: string;
  currency: string;
  amount: string;
  first_name: string;
  last_name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  country: string;
  hash: string;
};

function md5Upper(value: string): string {
  return createHash("md5").update(value, "utf8").digest("hex").toUpperCase();
}

export function getPayHereMode(): "sandbox" | "live" {
  const mode = (process.env.PAYHERE_MODE || "sandbox").toLowerCase();
  return mode === "live" ? "live" : "sandbox";
}

export function getPayHereCheckoutUrl(): string {
  return getPayHereMode() === "live"
    ? "https://www.payhere.lk/pay/checkout"
    : "https://sandbox.payhere.lk/pay/checkout";
}

export function getPayHereCurrency(): string {
  return process.env.PAYHERE_CURRENCY || "LKR";
}

export function assertPayHereConfigured() {
  requireEnv("PAYHERE_MERCHANT_ID");
  requireEnv("PAYHERE_MERCHANT_SECRET");
}

export function formatPayHereAmount(amount: number): string {
  return amount.toFixed(2);
}

export function buildCheckoutHash(params: {
  merchantId: string;
  orderId: string;
  amount: string;
  currency: string;
  merchantSecret: string;
}): string {
  const secretHash = md5Upper(params.merchantSecret);
  return md5Upper(
    params.merchantId +
      params.orderId +
      params.amount +
      params.currency +
      secretHash
  );
}

export function verifyNotifySignature(params: {
  merchantId: string;
  orderId: string;
  amount: string;
  currency: string;
  statusCode: string;
  md5sig: string;
  merchantSecret: string;
}): boolean {
  const secretHash = md5Upper(params.merchantSecret);
  const local = md5Upper(
    params.merchantId +
      params.orderId +
      params.amount +
      params.currency +
      params.statusCode +
      secretHash
  );
  return local === params.md5sig.toUpperCase();
}

export function buildCheckoutFields(input: {
  orderId: string;
  amount: number;
  itemName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  returnUrl: string;
  cancelUrl: string;
  notifyUrl: string;
}): PayHereCheckoutFields {
  assertPayHereConfigured();
  const merchantId = process.env.PAYHERE_MERCHANT_ID!;
  const merchantSecret = process.env.PAYHERE_MERCHANT_SECRET!;
  const currency = getPayHereCurrency();
  const amount = formatPayHereAmount(input.amount);
  const hash = buildCheckoutHash({
    merchantId,
    orderId: input.orderId,
    amount,
    currency,
    merchantSecret,
  });

  return {
    merchant_id: merchantId,
    return_url: input.returnUrl,
    cancel_url: input.cancelUrl,
    notify_url: input.notifyUrl,
    order_id: input.orderId,
    items: input.itemName.slice(0, 255),
    currency,
    amount,
    first_name: input.firstName.slice(0, 100) || "Customer",
    last_name: input.lastName.slice(0, 100) || "-",
    email: input.email,
    phone: input.phone || "0000000000",
    address: "Sri Lanka",
    city: "Colombo",
    country: "Sri Lanka",
    hash,
  };
}

export function isPayHereSuccessStatus(statusCode: string | number): boolean {
  return String(statusCode) === "2";
}
