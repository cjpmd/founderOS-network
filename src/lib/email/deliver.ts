import type { EmailSender } from "./sender";

export type OutboxRow = { id: string; to_email: string; subject: string; body: string };

export interface OutboxStore {
  claim(limit: number): Promise<OutboxRow[]>;
  mark(id: string, ok: boolean, provider: string, error?: string): Promise<void>;
}

export const EMAIL_FOOTER = (siteName: string, siteUrl: string) =>
  `\n\n--\n${siteName}\n${siteUrl}\nYou're getting this because you have an account or registered for an event. ` +
  `Manage your account at ${siteUrl}/app/account`;

/** Sends one batch from the outbox and records each result. */
export async function deliverOutbox(store: OutboxStore, sender: EmailSender, footer: string, limit = 50) {
  const rows = await store.claim(limit);
  let sent = 0;
  let failed = 0;
  for (const row of rows) {
    const result = await sender.send({ id: row.id, to: row.to_email, subject: row.subject, text: row.body + footer });
    await store.mark(row.id, result.ok, sender.name, result.ok ? undefined : result.error);
    if (result.ok) sent++;
    else failed++;
  }
  return { claimed: rows.length, sent, failed, provider: sender.name };
}
