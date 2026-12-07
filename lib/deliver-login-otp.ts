import { loginOtpEmail, sendEmail } from "@/lib/email";
import {
  loginOtpSmsMessage,
  maskPhone,
  normalizeLkPhone,
  sendSms,
} from "@/lib/sms";

export type OtpDeliveryChannel = "email" | "sms" | "both" | "console";

export async function deliverLoginOtp(input: {
  email: string;
  phone?: string | null;
  name?: string;
  otp: string;
}): Promise<{
  otpDelivery: OtpDeliveryChannel;
  emailMasked: string;
  phoneMasked?: string;
}> {
  const phone94 = input.phone ? normalizeLkPhone(input.phone) : null;

  const mail = loginOtpEmail({ name: input.name, otp: input.otp });
  mail.to = input.email;
  const emailResult = await sendEmail(mail);

  let smsSent = false;
  let smsVia: "textlk" | "console" | null = null;
  if (phone94) {
    const smsResult = await sendSms({
      to: phone94,
      message: loginOtpSmsMessage(input.otp),
    });
    smsSent = smsResult.sent;
    smsVia = smsResult.via;
  }

  const emailOk = emailResult.delivered;
  let otpDelivery: OtpDeliveryChannel = "console";
  if (emailOk && smsSent) otpDelivery = "both";
  else if (smsSent) otpDelivery = "sms";
  else if (emailOk) otpDelivery = "email";
  else if (smsVia === "console" || emailResult.via === "console") {
    otpDelivery = "console";
  }

  const [user, domain] = input.email.split("@");
  const emailMasked =
    user && domain
      ? `${user.slice(0, Math.min(2, user.length))}${"*".repeat(
          Math.max(1, user.length - Math.min(2, user.length))
        )}@${domain}`
      : input.email;

  return {
    otpDelivery,
    emailMasked,
    phoneMasked: phone94 ? maskPhone(phone94) : undefined,
  };
}
