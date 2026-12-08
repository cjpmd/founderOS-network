import type { Metadata } from "next";
import Link from "next/link";
import { Card, Container, Notice, PageHeader } from "@/components/ui";
import { eventTypeLabels, formatDateTime } from "@/lib/format";
import { previewEvents, previewMode } from "@/lib/preview-data";
import { createPublicClient } from "@/lib/supabase/public";

export const metadata: Metadata = {
  title: "Events",
  description: "Matching nights, founder treks, workshops and showcases.",
};

type EventRow = { id: string; type: string; title: string; starts_at: string; venue: string; audiences: string[] };

export default async function EventsPage() {
  const supabase = await createPublicClient();
  const { data } = supabase
    ? await supabase
        .from("events")
        .select("id, type, title, starts_at, venue, audiences")
        .gte("starts_at", new Date().toISOString())
        .order("starts_at")
        .returns<EventRow[]>()
    : { data: (previewMode() ? previewEvents : []) as EventRow[] };

  return (
    <Container>
      <PageHeader title="Events" intro="Matching nights, founder treks, workshops and showcases. Most are for members; some are open to everyone." />
      {(data ?? []).length === 0 ? <Notice>No upcoming events yet. Check back soon.</Notice> : null}
      <ul className="grid gap-4 sm:grid-cols-2">
        {(data ?? []).map((e) => (
          <li key={e.id}>
            <Card className="h-full">
              <p className="text-sm font-semibold text-accent">{eventTypeLabels[e.type] ?? e.type}</p>
              <h2 className="mt-1 text-lg font-semibold">
                <Link href={`/events/${e.id}`} className="hover:text-accent">{e.title}</Link>
              </h2>
              <p className="mt-2 text-sm text-muted">{formatDateTime(e.starts_at)}</p>
              <p className="text-sm text-muted">{e.venue}</p>
              <p className="mt-2 text-sm">{e.audiences.includes("public") ? "Open to everyone" : "Members only"}</p>
            </Card>
          </li>
        ))}
      </ul>
    </Container>
  );
}
