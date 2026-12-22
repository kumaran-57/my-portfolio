import { NextResponse } from "next/server";
import { contactPayloadSchema, formatContactEmail, formatContactConfirmation } from "@/lib/contact";
import { contactRateLimiter } from "@/lib/rate-limit";

function getClientIdentifier(request: Request): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const firstIp = forwardedFor.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown-client";
}

export async function POST(request: Request) {
  const origin = request.headers.get("origin");
  if (origin && origin !== new URL(request.url).origin) {
    return NextResponse.json({ ok: false, message: "Origin not allowed." }, { status: 403 });
  }

  const clientId = getClientIdentifier(request);
  const rateLimit = contactRateLimiter.check(clientId);

  if (!rateLimit.allowed) {
    return NextResponse.json(
      {
        ok: false,
        message: `Rate limit exceeded. Please wait ${rateLimit.resetAfterSeconds}s before trying again.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateLimit.resetAfterSeconds),
        },
      }
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, message: "Malformed JSON request body." },
      { status: 400 }
    );
  }

  const parsed = contactPayloadSchema.safeParse(rawBody);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = issue.path[0];
      if (typeof key === "string" && !errors[key]) {
        errors[key] = issue.message;
      }
    }
    return NextResponse.json(
      {
        ok: false,
        message: "Please correct the highlighted fields.",
        errors,
      },
      { status: 400 }
    );
  }

  // Silent spam drop when honeypot field is filled
  if (parsed.data.website && parsed.data.website.trim().length > 0) {
    return NextResponse.json({
      ok: true,
      message: "Inquiry received.",
    });
  }

  const email = formatContactEmail(parsed.data);

  const resendApiKey = process.env.RESEND_API_KEY?.trim();
  // Keep the recipient on the server so it never appears in public portfolio content.
  const contactToEmail = process.env.CONTACT_TO_EMAIL?.trim() || "kumaranifet14@gmail.com";
  const contactFromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || "onboarding@resend.dev";

  if (!resendApiKey) {
    return NextResponse.json(
      { ok: false, message: "Contact form delivery is currently unavailable. Please try again later or connect with me on LinkedIn." },
      { status: 503 }
    );
  }

  function sendEmail(to: string, content: ReturnType<typeof formatContactEmail>, replyTo?: string) {
    return fetch("https://api.resend.com/emails", {
      method: "POST",
      signal: AbortSignal.timeout(10_000),
      headers: {
        Authorization: `Bearer ${resendApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: contactFromEmail,
        to: [to],
        ...content,
        reply_to: replyTo,
      }),
    });
  }

  try {
    const upstream = await sendEmail(contactToEmail, email, parsed.data.email);

    if (!upstream.ok) {
      return NextResponse.json(
        {
          ok: false,
          message: "Upstream mail delivery failed. Please retry shortly.",
        },
        { status: 502 }
      );
    }
  } catch {
    return NextResponse.json(
      {
        ok: false,
        message: "Mail delivery service temporarily unreachable.",
      },
      { status: 502 }
    );
  }

  // An accepted inquiry remains successful even if its separate acknowledgement fails.
  let confirmationSent = false;
  try {
    const confirmation = await sendEmail(parsed.data.email, formatContactConfirmation(parsed.data));
    confirmationSent = confirmation.ok;
    if (!confirmationSent) console.warn("Contact confirmation rejected by Resend:", confirmation.status);
  } catch {
    console.warn("Contact confirmation could not be sent.");
  }

  return NextResponse.json(
    {
      ok: true,
      deliveredExternally: true,
      confirmationSent,
      message: "Thank you. Your message has been submitted.",
    },
    { status: 200 }
  );
}
