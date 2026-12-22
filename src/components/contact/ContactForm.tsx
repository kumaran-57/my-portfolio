"use client";

import { useState, type FormEvent } from "react";
import { Send, CheckCircle2, AlertTriangle } from "lucide-react";

interface FormState {
  name: string;
  email: string;
  subject: string;
  message: string;
  website: string; // Honeypot
}

const INITIAL_STATE: FormState = {
  name: "",
  email: "",
  subject: "",
  message: "",
  website: "",
};

export function ContactForm() {
  const [form, setForm] = useState<FormState>(INITIAL_STATE);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<"success" | "error" | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setStatusMessage(null);
    setStatusType(null);
    setFieldErrors({});

    try {
      const response = await fetch(process.env.NEXT_PUBLIC_CONTACT_API_URL || "/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = (await response.json()) as {
        ok?: boolean;
        message?: string;
        errors?: Record<string, string>;
      };

      if (!response.ok || !data.ok) {
        setStatusType("error");
        setStatusMessage(
          data.message ?? "Unable to process your submission. Please verify your inputs."
        );
        if (data.errors) {
          setFieldErrors(data.errors);
        }
        return;
      }

      setStatusType("success");
      setStatusMessage(
        data.message ?? "Thank you. Your message has been submitted."
      );
      setForm(INITIAL_STATE);
    } catch {
      setStatusType("error");
      setStatusMessage("Network error while sending message. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-busy={submitting}
      className="space-y-5 rounded-xl border border-border bg-graphite p-6 sm:p-8"
    >
      <div className="border-b border-border pb-4">
        <h2 className="mt-1 font-heading text-xl font-semibold text-ivory">
          Send a message
        </h2>
      </div>

      {/* Honeypot anti-spam field hidden from assistive tech and sighted users */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={(e) => setForm((prev) => ({ ...prev, website: e.target.value }))}
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="block font-mono-label text-xs uppercase tracking-wider text-ivory"
          >
            Name
          </label>
          <input
            id="contact-name"
            name="name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            aria-invalid={Boolean(fieldErrors.name)}
            autoComplete="name"
            className="mt-2 w-full border border-border bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
          />
          {fieldErrors.name ? (
            <p className="mt-1.5 text-xs text-crimson">{fieldErrors.name}</p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block font-mono-label text-xs uppercase tracking-wider text-ivory"
          >
            Email
          </label>
          <input
            id="contact-email"
            name="email"
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
            aria-invalid={Boolean(fieldErrors.email)}
            autoComplete="email"
            className="mt-2 w-full border border-border bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
          />
          {fieldErrors.email ? (
            <p className="mt-1.5 text-xs text-crimson">{fieldErrors.email}</p>
          ) : null}
        </div>
      </div>

      <div>
        <label
          htmlFor="contact-subject"
          className="block font-mono-label text-xs uppercase tracking-wider text-ivory"
        >
          Subject
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          required
          value={form.subject}
          onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
          aria-invalid={Boolean(fieldErrors.subject)}

          className="mt-2 w-full border border-border bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
        />
        {fieldErrors.subject ? (
          <p className="mt-1.5 text-xs text-crimson">{fieldErrors.subject}</p>
        ) : null}
      </div>

      <div>
        <label
          htmlFor="contact-message"
          className="block font-mono-label text-xs uppercase tracking-wider text-ivory"
        >
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          value={form.message}
          onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
          aria-invalid={Boolean(fieldErrors.message)}

          className="mt-2 w-full border border-border bg-obsidian px-3.5 py-2.5 text-sm text-ivory focus:border-gold focus:outline-none"
        />
        {fieldErrors.message ? (
          <p className="mt-1.5 text-xs text-crimson">{fieldErrors.message}</p>
        ) : null}
      </div>

      {statusMessage && statusType === "success" && (
        <div role="status" className="contact-success flex items-center gap-4 rounded-lg border border-gold/40 bg-gold/10 p-4 text-ivory">
          <span className="contact-success-mark grid size-12 shrink-0 place-items-center rounded-full border border-gold/40 bg-graphite text-gold">
            <CheckCircle2 className="size-8" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p className="font-heading text-base font-semibold">Message sent!</p>
            <p className="mt-1 text-sm leading-relaxed text-muted">{statusMessage}</p>
          </div>
        </div>
      )}

      {statusMessage && statusType === "error" && (
        <div role="alert" className="flex items-start gap-2.5 rounded-lg border border-crimson/45 bg-crimson/10 px-4 py-3 text-sm text-ivory">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-crimson" aria-hidden="true" />
          <span>{statusMessage}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-md border border-gold bg-gold px-6 py-3 text-sm font-semibold text-obsidian transition-colors hover:border-ivory hover:bg-ivory disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        <Send className="h-3.5 w-3.5" aria-hidden="true" />
        {submitting ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
