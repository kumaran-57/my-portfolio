import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContactForm } from "@/components/contact/ContactForm";

describe("Ping Me form", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("uses the same-origin contact API and reveals success after acceptance", async () => {
    const endpoint = "/api/contact";
    const provider = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ ok: true, message: "Thank you. Your message has been submitted." }),
    });
    vi.stubGlobal("fetch", provider);
    render(<ContactForm />);
    fireEvent.change(screen.getByLabelText("Name"), { target: { value: "Ada Lovelace" } });
    fireEvent.change(screen.getByLabelText("Email"), { target: { value: "ada@example.org" } });
    fireEvent.change(screen.getByLabelText("Subject"), { target: { value: "Project inquiry" } });
    fireEvent.change(screen.getByLabelText("Message"), { target: { value: "Interested in discussing your research." } });
    fireEvent.click(screen.getByRole("button", { name: "Send message" }));
    expect(await screen.findByText("Message sent!")).toBeVisible();
    expect(provider).toHaveBeenCalledWith(endpoint, expect.objectContaining({ method: "POST" }));
  });
});
