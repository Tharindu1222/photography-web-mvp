import nodemailer from "nodemailer";

type MailPayload = {
  to: string;
  subject: string;
  html: string;
};

function smtpConfigured() {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.SMTP_FROM
  );
}

export async function sendEmail(payload: MailPayload): Promise<void> {
  if (!smtpConfigured()) {
    console.info("[email:dev]", {
      to: payload.to,
      subject: payload.subject,
      html: payload.html.slice(0, 500),
    });
    return;
  }

  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM,
    to: payload.to,
    subject: payload.subject,
    html: payload.html,
  });
}

export function bookingDepositReceivedEmail(opts: {
  customerName: string;
  bookingId: number;
  eventDate: string;
  depositAmount: number;
  totalAmount: number;
}): MailPayload {
  const remaining = Math.max(0, opts.totalAmount - opts.depositAmount);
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
      <p>— Velvet Keepsake Weddings</p>
    `,
  };
}

export function bookingStatusEmail(opts: {
  customerName: string;
  bookingId: number;
  eventDate: string;
  status: "confirmed" | "declined";
}): MailPayload {
  const label = opts.status === "confirmed" ? "confirmed" : "declined";
  const extra =
    opts.status === "confirmed"
      ? "<p>Your photographer has approved the booking. See your account dashboard for package total, advance paid, and remaining balance.</p>"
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
      <p>— Velvet Keepsake Weddings</p>
    `,
  };
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}
