import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OPTIONS, POST } from "@/app/api/contact/route.server";
import { sanitizeContactPayload } from "@/lib/contact";
import { contactRateLimiter } from "@/lib/rate-limit";

function buildRequest(body: unknown, ip = "203.0.113.10"): Request {
  return new Request("http://localhost:3000/api/contact", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-forwarded-for": ip,
    },
    body: typeof body === "string" ? body : JSON.stringify(body),
  });
}

describe("Contact API validation, sanitization, and rate limiting", () => {
  const provider = vi.fn<typeof fetch>();
  const valid = {
    name: "Ada Lovelace",
    email: "ada@example.org",
    subject: "Research Inquiry",
    message: "Interested in discussing your segmentation pipeline.",
    website: "",
  };

  beforeEach(() => {
    contactRateLimiter.reset();
    vi.stubEnv("RESEND_API_KEY", "test-key");
    vi.stubEnv("CONTACT_TO_EMAIL", "owner@example.org");
    provider.mockReset().mockImplementation(async () => new Response(null, { status: 200 }));
    vi.stubGlobal("fetch", provider);
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("confirms a valid submission after the provider accepts it", async () => {
    const res = await POST(buildRequest(valid));
    expect(res.status).toBe(200);
    expect(await res.json()).toMatchObject({ ok: true, deliveredExternally: true, confirmationSent: true, message: "Thank you. Your message has been submitted." });
    expect(provider).toHaveBeenCalledTimes(2);
    expect(JSON.parse(String(provider.mock.calls[0]?.[1]?.body))).toMatchObject({
      to: ["owner@example.org"],
      reply_to: valid.email,
      subject: "[Ping Me] Research Inquiry",
      text: expect.stringContaining(valid.message),
      html: expect.stringContaining("New portfolio inquiry"),
    });
    expect(JSON.parse(String(provider.mock.calls[1]?.[1]?.body))).toMatchObject({
      to: [valid.email],
      subject: "Thank you for reaching out | Muthukumaran. R",
      text: expect.stringContaining("Your message has been received"),
      html: expect.stringContaining("Hello Ada Lovelace,"),
    });
  });

  it("escapes user-supplied HTML and keeps message line breaks in the formatted email", async () => {
    const message = "Hello <script>alert(1)</script> & goodbye!\nSecond line with &lt;literal&gt;";
    const res = await POST(buildRequest({ ...valid, name: "Ada & Grace", subject: "Research <Inquiry>", message }));
    expect(res.status).toBe(200);
    const body = JSON.parse(String(provider.mock.calls[0]?.[1]?.body));
    expect(body.html).toContain("Ada &amp; Grace");
    expect(body.html).toContain("Research &lt;Inquiry&gt;");
    expect(body.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt; &amp; goodbye!<br>Second line with &amp;lt;literal&amp;gt;");
    expect(body.html).not.toContain("<script>");
    expect(body.text).toContain(message);
    expect(JSON.parse(String(provider.mock.calls[1]?.[1]?.body)).html).toContain("Hello Ada &amp; Grace,");
  });

  it("uses the server-side default inbox when no recipient override is configured", async () => {
    vi.stubEnv("CONTACT_TO_EMAIL", "");
    vi.stubEnv("CONTACT_FROM_EMAIL", "");
    const res = await POST(buildRequest(valid));
    expect(res.status).toBe(200);
    expect(JSON.parse(String(provider.mock.calls[0]?.[1]?.body))).toMatchObject({
      to: ["kumaranifet14@gmail.com"],
      from: "onboarding@resend.dev",
    });
  });

  it("returns 503 when delivery is unavailable", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    const res = await POST(buildRequest(valid));
    expect(res.status).toBe(503);
    expect(await res.json()).toMatchObject({ ok: false });
    expect(provider).not.toHaveBeenCalled();
  });

  it("returns 502 when the provider rejects delivery", async () => {
    provider.mockResolvedValueOnce(new Response(null, { status: 401 }));
    const res = await POST(buildRequest(valid));
    expect(res.status).toBe(502);
    expect(await res.json()).toMatchObject({ ok: false });
    expect(provider).toHaveBeenCalledOnce();
  });

  it("keeps an accepted inquiry successful when its confirmation email fails", async () => {
    provider.mockResolvedValueOnce(new Response(null, { status: 200 }));
    provider.mockResolvedValueOnce(new Response(null, { status: 403 }));
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    try {
      const res = await POST(buildRequest(valid));
      expect(res.status).toBe(200);
      expect(await res.json()).toMatchObject({
        ok: true,
        deliveredExternally: true,
        confirmationSent: false,
        message: "Thank you. Your message has been submitted.",
      });
      expect(provider).toHaveBeenCalledTimes(2);
    } finally {
      warn.mockRestore();
    }
  });

  it("allows requests from the configured GitHub Pages origin", async () => {
    vi.stubEnv("CONTACT_ALLOWED_ORIGIN", "https://kumaran-57.github.io");
    const origin = "https://kumaran-57.github.io";
    const request = buildRequest(valid);
    request.headers.set("origin", origin);
    const preflight = OPTIONS(request);
    expect(preflight.status).toBe(204);
    expect(preflight.headers.get("Access-Control-Allow-Origin")).toBe(origin);
    const res = await POST(request);
    expect(res.status).toBe(200);
    expect(res.headers.get("Access-Control-Allow-Origin")).toBe(origin);
  });

  it("rejects cross-origin requests outside the configured Pages origin", async () => {
    vi.stubEnv("CONTACT_ALLOWED_ORIGIN", "https://kumaran-57.github.io");
    const request = buildRequest(valid);
    request.headers.set("origin", "https://unrelated.example");
    expect(OPTIONS(request).status).toBe(403);
    expect((await POST(request)).status).toBe(403);
    expect(provider).not.toHaveBeenCalled();
  });

  it("silently discards honeypot submissions", async () => {
    const res = await POST(buildRequest({ ...valid, website: "spam" }));
    expect(res.status).toBe(200);
    expect(provider).not.toHaveBeenCalled();
  });

  it("returns 400 with field errors for invalid inputs", async () => {
    const res = await POST(
      buildRequest({
        name: "A",
        email: "not-an-email",
        subject: "Hi",
        message: "Too short",
      })
    );
    const json = (await res.json()) as {
      ok: boolean;
      errors?: Record<string, string>;
    };
    expect(res.status).toBe(400);
    expect(json.ok).toBe(false);
    expect(json.errors?.name).toBeDefined();
    expect(json.errors?.email).toBeDefined();
    expect(json.errors?.subject).toBeDefined();
    expect(json.errors?.message).toBeDefined();
  });

  it("returns 400 on malformed JSON", async () => {
    const res = await POST(buildRequest("{invalid-json"));
    expect(res.status).toBe(400);
  });

  it("neutralizes angle brackets and control characters in sanitization", () => {
    const clean = sanitizeContactPayload({
      name: "Test\u0000User",
      email: "user@example.com",
      subject: "<script>alert(1)</script>",
      message: "Hello <b>world</b>!",
      website: "",
    });
    expect(clean.name).toBe("TestUser");
    expect(clean.subject).toBe("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(clean.message).toBe("Hello &lt;b&gt;world&lt;/b&gt;!");
  });

  it("enforces per-IP rate limiting after 5 requests", async () => {
    const valid = {
      name: "Test Engineer",
      email: "test@example.com",
      subject: "Rate limit check",
      message: "Testing sliding window rate limiter behavior properly.",
      website: "",
    };

    for (let i = 0; i < 5; i += 1) {
      const res = await POST(buildRequest(valid, "198.51.100.42"));
      expect(res.status).toBe(200);
    }

    const blocked = await POST(buildRequest(valid, "198.51.100.42"));
    expect(blocked.status).toBe(429);
    expect(blocked.headers.get("Retry-After")).toBeTruthy();
  });
});
