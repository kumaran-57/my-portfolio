import { z } from "zod";

export const contactPayloadSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters.")
    .max(80, "Name must be 80 characters or fewer."),
  email: z
    .string()
    .trim()
    .email("Please provide a valid email address.")
    .max(120, "Email must be 120 characters or fewer."),
  subject: z
    .string()
    .trim()
    .min(3, "Subject must be at least 3 characters.")
    .max(120, "Subject must be 120 characters or fewer."),
  message: z
    .string()
    .trim()
    .min(15, "Message must be at least 15 characters.")
    .max(2500, "Message must be 2,500 characters or fewer."),
  // Honeypot field: must remain empty for legitimate submissions
  website: z.string().max(200).optional().default(""),
});

export type ContactPayload = z.infer<typeof contactPayloadSchema>;

function cleanText(value: string): string {
  return value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "").trim();
}

/** Strips control characters and neutralizes angle brackets. */
export function sanitizeText(value: string): string {
  return cleanText(value).replace(/[<>]/g, (char) => (char === "<" ? "&lt;" : "&gt;"));
}

export function sanitizeContactPayload(payload: ContactPayload): ContactPayload {
  return {
    name: sanitizeText(payload.name),
    email: sanitizeText(payload.email),
    subject: sanitizeText(payload.subject),
    message: sanitizeText(payload.message),
    website: payload.website,
  };
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function formatContactEmail(payload: ContactPayload) {
  const name = cleanText(payload.name);
  const email = cleanText(payload.email);
  const subject = cleanText(payload.subject).replace(/[\r\n]+/g, " ");
  const message = cleanText(payload.message);
  const htmlMessage = escapeHtml(message).replace(/\r\n|\r|\n/g, "<br>");

  return {
    subject: `[Ping Me] ${subject}`,
    text: `New portfolio inquiry\n\nName: ${name}\nEmail: ${email}\nSubject: ${subject}\n\nMessage\n${message}\n\nReply directly to this email to respond to the sender.`,
    html: `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#eef2f5;color:#172333;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef2f5;">
  <tr><td align="center" style="padding:28px 12px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #dce4ea;border-radius:14px;overflow:hidden;">
      <tr><td style="padding:28px 30px;background:#10243b;color:#ffffff;">
        <p style="margin:0 0 8px;font-size:12px;letter-spacing:1.5px;color:#8dd9e5;font-weight:bold;">MK &nbsp; / &nbsp; PING ME</p>
        <h1 style="margin:0;font-size:25px;line-height:1.3;">New portfolio inquiry</h1>
        <p style="margin:8px 0 0;font-size:14px;line-height:1.5;color:#d4e1eb;">A visitor has sent you a message through your contact form.</p>
      </td></tr>
      <tr><td style="padding:28px 30px;color:#172333;">
        <p style="margin:0 0 7px;color:#60778c;font-size:12px;font-weight:bold;letter-spacing:0.7px;">SUBJECT</p>
        <h2 style="margin:0 0 22px;font-size:21px;line-height:1.45;overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(subject)}</h2>
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f7fa;border:1px solid #e0e7ed;border-radius:9px;">
          <tr><td style="padding:14px 16px 5px;font-size:12px;color:#60778c;font-weight:bold;">Name</td></tr>
          <tr><td style="padding:0 16px 12px;font-size:16px;line-height:1.5;overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(name)}</td></tr>
          <tr><td style="padding:0 16px 5px;font-size:12px;color:#60778c;font-weight:bold;">Email address</td></tr>
          <tr><td style="padding:0 16px 14px;font-size:15px;line-height:1.5;color:#195b7d;overflow-wrap:anywhere;word-break:break-word;">${escapeHtml(email)}</td></tr>
        </table>
        <h2 style="margin:24px 0 10px;font-size:15px;color:#172333;">Message</h2>
        <div style="padding:17px 18px;border-left:3px solid #227d91;background:#f4f7fa;border-radius:0 6px 6px 0;font-size:15px;line-height:1.75;overflow-wrap:anywhere;word-break:break-word;">${htmlMessage}</div>
        <p style="margin:24px 0 0;font-size:13px;line-height:1.6;color:#526779;">Reply directly to this email to respond to the sender.</p>
      </td></tr>
      <tr><td style="padding:17px 30px;border-top:1px solid #e0e7ed;background:#f8fafb;font-size:12px;line-height:1.5;color:#60778c;">Muthukumaran. R &nbsp; &bull; &nbsp; Portfolio contact form</td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`,
  };
}

export function formatContactConfirmation(payload: ContactPayload) {
  const name = cleanText(payload.name).replace(/\s+/g, " ");
  const greeting = name ? `Hello ${name},` : "Hello,";
  return {
    subject: "Thank you for reaching out | Muthukumaran. R",
    text: `${greeting}\n\nThank you for getting in touch through my portfolio. Your message has been received, and I appreciate you taking the time to reach out.\n\nI'll review your inquiry and get back to you as soon as I can.\n\nBest regards,\nMuthukumaran. R\nAI/ML Engineer\n\nThis is an automated confirmation of your Ping Me submission.`,
    html: `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background:#eef2f5;color:#172333;font-family:Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#eef2f5;">
  <tr><td align="center" style="padding:28px 12px;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#ffffff;border:1px solid #dce4ea;border-radius:14px;overflow:hidden;">
      <tr><td style="padding:28px 30px;background:#10243b;color:#ffffff;">
        <p style="margin:0 0 8px;font-size:12px;letter-spacing:1.5px;color:#8dd9e5;font-weight:bold;">MK &nbsp; / &nbsp; PING ME</p>
        <h1 style="margin:0;font-size:25px;line-height:1.3;">Thank you for reaching out</h1>
        <p style="margin:8px 0 0;font-size:14px;line-height:1.5;color:#d4e1eb;">Your message has been received.</p>
      </td></tr>
      <tr><td style="padding:28px 30px;color:#172333;font-size:15px;line-height:1.75;overflow-wrap:anywhere;word-break:break-word;">
        <p style="margin:0 0 16px;">${escapeHtml(greeting)}</p>
        <p style="margin:0 0 16px;">Thank you for getting in touch through my portfolio. Your message has been received, and I appreciate you taking the time to reach out.</p>
        <p style="margin:0 0 24px;">I'll review your inquiry and get back to you as soon as I can.</p>
        <p style="margin:0;">Best regards,<br><strong>Muthukumaran. R</strong><br><span style="color:#526779;">AI/ML Engineer</span></p>
      </td></tr>
      <tr><td style="padding:17px 30px;border-top:1px solid #e0e7ed;background:#f8fafb;font-size:12px;line-height:1.5;color:#60778c;">This is an automated confirmation of your Ping Me submission.</td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`,
  };
}
