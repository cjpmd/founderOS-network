import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Card, Container, Notice, PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Outbox (development)", robots: { index: false } };

type Mail = { id: string; to_email: string; subject: string; template: string; body: string; status: string; created_at: string };

/** Shows emails the app would have sent. Nothing in the outbox is ever delivered. */
export default async function OutboxPage() {
  if (process.env.NODE_ENV === "production") notFound();
  const user = await getCurrentUser();
  if (!user?.isAdmin) notFound();

  const supabase = await createClient();
  const { data } = await supabase
    .from("outbox")
    .select("id, to_email, subject, template, body, status, created_at")
    .order("created_at", { ascending: false })
    .limit(100)
    .returns<Mail[]>();

  return (
    <Container>
      <PageHeader title="Outbox" intro="Emails the app has queued, with their status. Locally nothing is delivered: the mock sender is used unless EMAIL_PROVIDER is set." />
      <Notice>Sign-in links are sent by Supabase itself. Locally, open the Supabase mail viewer (see README).</Notice>
      <ul className="mt-6 space-y-3">
        {(data ?? []).map((m) => (
          <li key={m.id}>
            <Card>
              <p className="text-sm text-muted">
                {new Date(m.created_at).toLocaleString("en-GB")} · to {m.to_email} · {m.template} · {m.status}
              </p>
              <p className="mt-1 font-semibold">{m.subject}</p>
              <p className="mt-2 text-sm">{m.body}</p>
            </Card>
          </li>
        ))}
      </ul>
    </Container>
  );
}
