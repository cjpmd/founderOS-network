export type OutgoingEmail = { id: string; to: string; subject: string; text: string };
export type SendResult = { ok: true } | { ok: false; error: string };

/** Anything that can deliver an email. Swap the provider without touching the rest of the app. */
export interface EmailSender {
  readonly name: string;
  send(email: OutgoingEmail): Promise<SendResult>;
}

/** Delivers nothing. Used until a real provider is configured; the outbox keeps the record. */
export class MockEmailSender implements EmailSender {
  readonly name = "mock";
  readonly sent: OutgoingEmail[] = [];
  async send(email: OutgoingEmail): Promise<SendResult> {
    this.sent.push(email);
    return { ok: true };
  }
}

/** Resend's HTTP API. Needs RESEND_API_KEY and EMAIL_FROM (a verified sender on the network's domain). */
export class ResendEmailSender implements EmailSender {
  readonly name = "resend";
  constructor(
    private readonly apiKey: string,
    private readonly from: string,
    private readonly fetchImpl: typeof fetch = fetch,
  ) {}
  async send(email: OutgoingEmail): Promise<SendResult> {
    try {
      const res = await this.fetchImpl("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${this.apiKey}`,
          "Content-Type": "application/json",
          // Retrying the same outbox row never sends twice.
          "Idempotency-Key": `outbox-${email.id}`,
        },
        body: JSON.stringify({ from: this.from, to: [email.to], subject: email.subject, text: email.text }),
      });
      if (res.ok) return { ok: true };
      return { ok: false, error: `Resend ${res.status}: ${(await res.text()).slice(0, 300)}` };
    } catch (e) {
      return { ok: false, error: e instanceof Error ? e.message : String(e) };
    }
  }
}

/** Picks the sender from the environment. Mock unless EMAIL_PROVIDER=resend and its settings are present. */
export function senderFromEnv(env: Record<string, string | undefined> = process.env): EmailSender {
  if (env.EMAIL_PROVIDER === "resend") {
    if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
      throw new Error("EMAIL_PROVIDER=resend needs RESEND_API_KEY and EMAIL_FROM.");
    }
    return new ResendEmailSender(env.RESEND_API_KEY, env.EMAIL_FROM);
  }
  return new MockEmailSender();
}
