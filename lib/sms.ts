/**
 * Text.lk SMS gateway (Sri Lanka).
 * Docs: https://text.lk/docs/sms-api-endpoints/
 */

export type SendSmsResult = {
  sent: boolean;
  via: "textlk" | "console";
  error?: string;
};

function textlkConfigured() {
  return Boolean(process.env.TEXTLK_API_TOKEN?.trim());
}

export function textlkSenderId() {
  return process.env.TEXTLK_SENDER_ID?.trim() || "TextLKDemo";
}

/** Normalize Sri Lankan mobiles to Text.lk format: 947XXXXXXXX */
export function normalizeLkPhone(raw: string): string | null {
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return null;

  let n = digits;
  if (n.startsWith("0") && n.length === 10) n = `94${n.slice(1)}`;
  if (n.startsWith("94") && n.length === 11) return n;
  if (n.length === 9 && n.startsWith("7")) return `94${n}`;
  return null;
}

export function maskPhone(phone94: string): string {
  if (phone94.length < 8) return phone94;
  return `${phone94.slice(0, 4)}****${phone94.slice(-3)}`;
}

export async function sendSms(input: {
  to: string;
  message: string;
}): Promise<SendSmsResult> {
  const recipient = normalizeLkPhone(input.to);
  if (!recipient) {
    return { sent: false, via: "console", error: "Invalid phone number" };
  }

  if (!textlkConfigured()) {
    console.info("[sms:dev]", {
      to: recipient,
      message: input.message,
    });
    return { sent: false, via: "console" };
  }

  try {
    const res = await fetch("https://app.text.lk/api/v3/sms/send", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${process.env.TEXTLK_API_TOKEN}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        recipient,
        sender_id: textlkSenderId(),
        type: "plain",
        message: input.message,
      }),
    });

    const data = (await res.json().catch(() => null)) as {
      status?: boolean | string;
      message?: string;
    } | null;

    const ok =
      res.ok &&
      (data?.status === true ||
        data?.status === "success" ||
        /success|queued|delivered/i.test(String(data?.message || "")));

    if (!ok) {
      const err =
        (data && typeof data.message === "string" && data.message) ||
        `Text.lk HTTP ${res.status}`;
      console.warn("[sms:textlk-failed]", { to: recipient, error: err });
      console.info("[sms:dev-fallback]", {
        to: recipient,
        message: input.message,
      });
      return { sent: false, via: "console", error: err };
    }

    return { sent: true, via: "textlk" };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "SMS send failed";
    console.warn("[sms:textlk-error]", msg);
    console.info("[sms:dev-fallback]", {
      to: recipient,
      message: input.message,
    });
    return { sent: false, via: "console", error: msg };
  }
}

export function loginOtpSmsMessage(otp: string): string {
  return `Velvet Keepsake sign-in code: ${otp}. Valid for 10 minutes. Do not share this code.`;
}
