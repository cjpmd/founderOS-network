import { describe, expect, it, vi } from "vitest";
import { deliverOutbox, type OutboxStore } from "@/lib/email/deliver";
import { MockEmailSender, ResendEmailSender, senderFromEnv, type EmailSender } from "@/lib/email/sender";

describe("outbox delivery", () => {
  it("sends each claimed email with the footer and records the result", async () => {
    const marks: [string, boolean, string, string?][] = [];
    const store: OutboxStore = {
      claim: async () => [
        { id: "1", to_email: "a@x.example", subject: "Hi", body: "Body" },
        { id: "2", to_email: "b@x.example", subject: "Hi", body: "Body" },
      ],
      mark: async (...args) => void marks.push(args),
    };
    const failing: EmailSender = { name: "test", send: async (e) => (e.id === "2" ? { ok: false, error: "nope" } : { ok: true }) };
    const result = await deliverOutbox(store, failing, "\n--footer");
    expect(result).toEqual({ claimed: 2, sent: 1, failed: 1, provider: "test" });
    expect(marks).toEqual([["1", true, "test", undefined], ["2", false, "test", "nope"]]);

    const mock = new MockEmailSender();
    await deliverOutbox(store, mock, "\n--footer");
    expect(mock.sent[0].text).toBe("Body\n--footer");
  });
});

describe("choosing a sender", () => {
  it("uses the mock unless Resend is fully configured", () => {
    expect(senderFromEnv({}).name).toBe("mock");
    expect(() => senderFromEnv({ EMAIL_PROVIDER: "resend" })).toThrow(/RESEND_API_KEY/);
    expect(senderFromEnv({ EMAIL_PROVIDER: "resend", RESEND_API_KEY: "k", EMAIL_FROM: "a@b.example" }).name).toBe("resend");
  });

  it("calls Resend with an idempotency key and reports errors", async () => {
    const fetchImpl = vi.fn(async () => new Response("bad", { status: 422 }));
    const sender = new ResendEmailSender("key", "Network <hi@network.example>", fetchImpl as unknown as typeof fetch);
    const r = await sender.send({ id: "abc", to: "a@x.example", subject: "S", text: "T" });
    expect(r).toEqual({ ok: false, error: "Resend 422: bad" });
    const [, init] = fetchImpl.mock.calls[0] as unknown as [string, RequestInit];
    expect((init.headers as Record<string, string>)["Idempotency-Key"]).toBe("outbox-abc");
  });
});
