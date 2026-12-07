import { Resend } from "resend";
import { brand } from "@/lib/content";
import { renderEmailTemplate } from "@/lib/email-templates";

type MailPayload = {
  to: string;
  subject: string;
  html: string;
  template?: {
    key: string;
    vars: Record<string, string>;
  };
};

function resendConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

export function mailFrom() {
  return (
    process.env.RESEND_FROM?.trim() ||
    process.env.SMTP_FROM?.trim() ||
    "Velvet Keepsake <onboarding@resend.dev>"
  );
}

export function adminNotifyEmail() {
  return (
    process.env.ADMIN_NOTIFY_EMAIL?.trim() ||
    process.env.ADMIN_EMAIL?.trim() ||
    brand.email
  );
}

function appOrigin() {
  return (process.env.APP_URL || "http://localhost:3000").replace(/\/$/, "");
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function wrapEmail(body: string) {
  return `
  <div style="margin:0;padding:0;background:#0A0A0A;color:#F5F5F7;font-family:Georgia,'Times New Roman',serif;">
    <div style="max-width:560px;margin:0 auto;padding:32px 20px;">
      <p style="margin:0 0 8px;font-size:11px;letter-spacing:0.22em;text-transform:uppercase;color:#E5A93C;">
        Velvet Keepsake
      </p>
      <div style="height:1px;width:64px;background:linear-gradient(to right,#E5A93C,transparent);margin:0 0 24px;"></div>
      <div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#E8E8EA;">
        ${body}
      </div>
      <p style="margin:28px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#8E8E93;">
        — Velvet Keepsake Weddings
      </p>
    </div>
  </div>`;
}

export type SendEmailResult = {
  delivered: boolean;
  via: "resend" | "console";
};

function logEmailFallback(payload: MailPayload, reason: string) {
  console.warn(`[email:${reason}]`, {
    to: payload.to,
    subject: payload.subject,
  });
  console.info("[email:dev-fallback]", {
    to: payload.to,
    subject: payload.subject,
    html: payload.html.slice(0, 800),
  });
}

/**
 * Sends via Resend when configured.
 * Unverified-domain / sandbox recipient limits fall back to console so local
 * OTP + transactional flows keep working until a domain is verified.
 */
export async function sendEmail(payload: MailPayload): Promise<SendEmailResult> {
  if (!payload.to?.trim()) {
    return { delivered: false, via: "console" };
  }

  let outgoing = payload;
  if (payload.template) {
    const rendered = await renderEmailTemplate(
      payload.template.key,
      payload.template.vars,
      { subject: payload.subject, html: payload.html }
    );
    outgoing = {
      ...payload,
      subject: rendered.subject,
      html: wrapEmail(rendered.html),
    };
  }

  if (!resendConfigured()) {
    logEmailFallback(outgoing, "dev");
    return { delivered: false, via: "console" };
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { error } = await resend.emails.send({
    from: mailFrom(),
    to: outgoing.to,
    subject: outgoing.subject,
    html: outgoing.html,
  });

  if (!error) {
    return { delivered: true, via: "resend" };
  }

  const msg = error.message || "Resend send failed";
  const sandboxBlocked =
    /only send testing emails/i.test(msg) ||
    /verify a domain/i.test(msg);

  if (sandboxBlocked) {
    logEmailFallback(outgoing, "resend-sandbox");
    return { delivered: false, via: "console" };
  }

  throw new Error(msg);
}

export function bookingDepositReceivedEmail(opts: {
  customerName: string;
  bookingId: number;
  eventDate: string;
  depositAmount: number;
  totalAmount: number;
}): MailPayload {
  const remaining = Math.max(0, opts.totalAmount - opts.depositAmount);
  const accountUrl = `${appOrigin()}/account/bookings/${opts.bookingId}`;
  return {
    to: "",
    subject: `Deposit received — booking #${opts.bookingId}`,
    html: `
      <p>Hi ${escapeHtml(opts.customerName)},</p>
      <p>We received your deposit of <strong>Rs. ${opts.depositAmount.toLocaleString("en-LK")}</strong>
      for booking <strong>#${opts.bookingId}</strong> on <strong>${escapeHtml(opts.eventDate)}</strong>.</p>
      <p>Package total: <strong>Rs. ${opts.totalAmount.toLocaleString("en-LK")}</strong><br/>
      Remaining balance: <strong>Rs. ${remaining.toLocaleString("en-LK")}</strong></p>
      <p>Your order is now <strong>waiting for photographer approval</strong>.
      We will email you once it is confirmed.</p>
      <p><a href="${accountUrl}" style="color:#E5A93C;">View booking</a></p>
    `,
    template: {
      key: "deposit_received",
      vars: {
        name: opts.customerName,
        bookingId: String(opts.bookingId),
        eventDate: opts.eventDate,
        depositAmount: opts.depositAmount.toLocaleString("en-LK"),
        totalAmount: opts.totalAmount.toLocaleString("en-LK"),
        remainingAmount: remaining.toLocaleString("en-LK"),
        accountUrl,
      },
    },
  };
}

export function bookingStatusEmail(opts: {
  customerName: string;
  bookingId: number;
  eventDate: string;
  status: "confirmed" | "declined";
}): MailPayload {
  const label = opts.status === "confirmed" ? "confirmed" : "declined";
  const accountUrl = `${appOrigin()}/account/bookings/${opts.bookingId}`;
  const extra =
    opts.status === "confirmed"
      ? `<p>Your photographer has approved the booking. See your account for package total, advance paid, and remaining balance.</p>
         <p><a href="${accountUrl}" style="color:#E5A93C;">Open booking</a></p>`
      : "<p>If you have questions about this decision, reply to this email or contact Velvet Keepsake.</p>";
  return {
    to: "",
    subject: `Booking #${opts.bookingId} ${label}`,
    html: `
      <p>Hi ${escapeHtml(opts.customerName)},</p>
      <p>Your booking <strong>#${opts.bookingId}</strong> for
      <strong>${escapeHtml(opts.eventDate)}</strong> has been
      <strong>${label}</strong> by the photographer.</p>
      ${extra}
    `,
    template: {
      key:
        opts.status === "confirmed"
          ? "booking_confirmed"
          : "booking_declined",
      vars: {
        name: opts.customerName,
        bookingId: String(opts.bookingId),
        eventDate: opts.eventDate,
        status: label,
        accountUrl,
      },
    },
  };
}

export function shootCompletedEmail(opts: {
  customerName: string;
  bookingId: number;
  eventDate: string;
  packageName: string;
  remainingAmount: number;
}): MailPayload {
  const accountUrl = `${appOrigin()}/account/bookings/${opts.bookingId}`;
  const remaining = Math.max(0, opts.remainingAmount);
  const paymentNote =
    remaining > 0
      ? `A balance of Rs. ${remaining.toLocaleString("en-LK")} is still outstanding on this booking.`
      : "Payment for this booking is fully settled. Thank you.";
  return {
    to: "",
    subject: `Shoot complete — booking #${opts.bookingId}`,
    html: `
      <p>Hi ${escapeHtml(opts.customerName)},</p>
      <p>Your <strong>${escapeHtml(opts.packageName)}</strong> shoot on
      <strong>${escapeHtml(opts.eventDate)}</strong> (booking
      <strong>#${opts.bookingId}</strong>) is marked <strong>complete</strong>.</p>
      <p>${escapeHtml(paymentNote)}</p>
      <p><a href="${accountUrl}" style="color:#E5A93C;">View booking</a></p>
    `,
    template: {
      key: "shoot_completed",
      vars: {
        name: opts.customerName,
        bookingId: String(opts.bookingId),
        eventDate: opts.eventDate,
        packageName: opts.packageName,
        remainingAmount: remaining.toLocaleString("en-LK"),
        paymentNote,
        accountUrl,
      },
    },
  };
}

export function bookingCreatedEmail(opts: {
  customerName: string;
  bookingId: number;
  eventDate: string;
  packageName: string;
  depositAmount: number;
  totalAmount: number;
}): MailPayload {
  const payUrl = `${appOrigin()}/book/pay/${opts.bookingId}`;
  return {
    to: "",
    subject: `Complete your deposit — booking #${opts.bookingId}`,
    html: `
      <p>Hi ${escapeHtml(opts.customerName)},</p>
      <p>Your booking request for <strong>${escapeHtml(opts.packageName)}</strong>
      on <strong>${escapeHtml(opts.eventDate)}</strong> is ready.</p>
      <p>Total: <strong>Rs. ${opts.totalAmount.toLocaleString("en-LK")}</strong><br/>
      Deposit due now: <strong>Rs. ${opts.depositAmount.toLocaleString("en-LK")}</strong></p>
      <p><a href="${payUrl}" style="display:inline-block;padding:12px 18px;background:#E5A93C;color:#0A0A0A;text-decoration:none;font-weight:600;">Pay deposit</a></p>
    `,
    template: {
      key: "booking_created_customer",
      vars: {
        name: opts.customerName,
        bookingId: String(opts.bookingId),
        eventDate: opts.eventDate,
        packageName: opts.packageName,
        depositAmount: opts.depositAmount.toLocaleString("en-LK"),
        totalAmount: opts.totalAmount.toLocaleString("en-LK"),
        payUrl,
      },
    },
  };
}

export function bookingCreatedAdminEmail(opts: {
  bookingId: number;
  customerName: string;
  customerEmail: string;
  eventDate: string;
  packageName: string;
  totalAmount: number;
  depositAmount: number;
}): MailPayload {
  const adminUrl = `${appOrigin()}/admin/bookings?highlight=${opts.bookingId}`;
  return {
    to: "",
    subject: `New booking #${opts.bookingId} — deposit pending`,
    html: `
      <p>A new booking was created and is awaiting deposit.</p>
      <p>
        <strong>#${opts.bookingId}</strong> · ${escapeHtml(opts.packageName)}<br/>
        Date: <strong>${escapeHtml(opts.eventDate)}</strong><br/>
        Customer: ${escapeHtml(opts.customerName)} (${escapeHtml(opts.customerEmail)})<br/>
        Total Rs. ${opts.totalAmount.toLocaleString("en-LK")} ·
        Deposit Rs. ${opts.depositAmount.toLocaleString("en-LK")}
      </p>
      <p><a href="${adminUrl}" style="color:#E5A93C;">Open in Curator Panel</a></p>
    `,
    template: {
      key: "booking_created_admin",
      vars: {
        bookingId: String(opts.bookingId),
        name: opts.customerName,
        email: opts.customerEmail,
        eventDate: opts.eventDate,
        packageName: opts.packageName,
        totalAmount: opts.totalAmount.toLocaleString("en-LK"),
        depositAmount: opts.depositAmount.toLocaleString("en-LK"),
        adminUrl,
      },
    },
  };
}

export function bookingBalancePaidEmail(opts: {
  customerName: string;
  bookingId: number;
  eventDate: string;
  totalAmount: number;
}): MailPayload {
  const accountUrl = `${appOrigin()}/account/bookings/${opts.bookingId}`;
  return {
    to: "",
    subject: `Payment complete — booking #${opts.bookingId}`,
    html: `
      <p>Hi ${escapeHtml(opts.customerName)},</p>
      <p>We received the remaining balance for booking <strong>#${opts.bookingId}</strong>
      on <strong>${escapeHtml(opts.eventDate)}</strong>.</p>
      <p>Package total paid: <strong>Rs. ${opts.totalAmount.toLocaleString("en-LK")}</strong></p>
      <p><a href="${accountUrl}" style="color:#E5A93C;">View booking / invoice</a></p>
    `,
    template: {
      key: "balance_paid",
      vars: {
        name: opts.customerName,
        bookingId: String(opts.bookingId),
        eventDate: opts.eventDate,
        totalAmount: opts.totalAmount.toLocaleString("en-LK"),
        accountUrl,
      },
    },
  };
}

export function inquiryReceivedCustomerEmail(opts: {
  name: string;
  weddingDate?: string | null;
}): MailPayload {
  return {
    to: "",
    subject: "We received your inquiry — Velvet Keepsake",
    html: wrapEmail(`
      <p>Hi ${escapeHtml(opts.name)},</p>
      <p>Thank you for reaching out. We received your inquiry${
        opts.weddingDate
          ? ` for <strong>${escapeHtml(opts.weddingDate)}</strong>`
          : ""
      } and will reply soon.</p>
      <p>If anything is urgent, email us at
        <a href="mailto:${brand.email}" style="color:#E5A93C;">${brand.email}</a>.</p>
    `),
  };
}

export function inquiryReceivedAdminEmail(opts: {
  name: string;
  email: string;
  weddingDate?: string | null;
  message: string;
}): MailPayload {
  const adminUrl = `${appOrigin()}/admin/inquiries`;
  return {
    to: "",
    subject: `New inquiry from ${opts.name}`,
    html: wrapEmail(`
      <p><strong>${escapeHtml(opts.name)}</strong>
      (${escapeHtml(opts.email)}) sent an inquiry.</p>
      ${
        opts.weddingDate
          ? `<p>Wedding / shoot date: <strong>${escapeHtml(opts.weddingDate)}</strong></p>`
          : ""
      }
      <p style="white-space:pre-wrap;">${escapeHtml(opts.message)}</p>
      <p><a href="${adminUrl}" style="color:#E5A93C;">Open inquiries</a></p>
    `),
  };
}

export function welcomeCustomerEmail(opts: {
  name: string;
}): MailPayload {
  const accountUrl = `${appOrigin()}/account`;
  const bookUrl = `${appOrigin()}/book`;
  return {
    to: "",
    subject: "Welcome to Velvet Keepsake",
    html: `
      <p>Hi ${escapeHtml(opts.name)},</p>
      <p>Your account is ready. You can manage bookings, invoices, and wedding details anytime.</p>
      <p>
        <a href="${bookUrl}" style="color:#E5A93C;">Book a date</a>
        ·
        <a href="${accountUrl}" style="color:#E5A93C;">My account</a>
      </p>
    `,
    template: {
      key: "welcome",
      vars: { name: opts.name, accountUrl, bookUrl },
    },
  };
}

export function loginOtpEmail(opts: {
  name?: string;
  otp: string;
}): MailPayload {
  return {
    to: "",
    subject: `${opts.otp} is your Velvet Keepsake sign-in code`,
    html: wrapEmail(`
      <p>Hi ${escapeHtml(opts.name || "there")},</p>
      <p>Use this one-time code to finish signing in:</p>
      <p style="font-size:28px;letter-spacing:0.35em;font-weight:700;color:#E5A93C;margin:20px 0;">
        ${escapeHtml(opts.otp)}
      </p>
      <p>This code expires in 10 minutes. If you did not try to sign in, you can ignore this email.</p>
    `),
  };
}

export function passwordResetOtpEmail(opts: {
  name?: string;
  otp: string;
}): MailPayload {
  return {
    to: "",
    subject: `${opts.otp} is your Velvet Keepsake password reset code`,
    html: wrapEmail(`
      <p>Hi ${escapeHtml(opts.name || "there")},</p>
      <p>Use this one-time code to reset your password:</p>
      <p style="font-size:28px;letter-spacing:0.35em;font-weight:700;color:#E5A93C;margin:20px 0;">
        ${escapeHtml(opts.otp)}
      </p>
      <p>This code expires in 10 minutes. If you did not ask to reset your password, you can ignore this email.</p>
    `),
  };
}
