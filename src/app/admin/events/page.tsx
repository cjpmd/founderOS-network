import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";
import { eventTypeLabels, formatDateTime } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Events admin", robots: { index: false } };

type Row = { id: string; type: string; title: string; starts_at: string; capacity: number | null; event_registrations: { status: string }[] };

export default async function AdminEvents() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("id, type, title, starts_at, capacity, event_registrations(status)")
    .order("starts_at")
    .returns<Row[]>();
  return (
    <>
      <PageHeader title="Events" intro="Registrations and attendee sheets. Creating and editing events arrives in Phase 6." />
      <ul className="space-y-3">
        {(data ?? []).map((e) => {
          const registered = e.event_registrations.filter((r) => r.status === "registered").length;
          const waiting = e.event_registrations.filter((r) => r.status === "waitlist").length;
          return (
            <li key={e.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{e.title}</p>
                  <p className="text-sm text-muted">
                    {eventTypeLabels[e.type]} · {formatDateTime(e.starts_at)} · {registered}
                    {e.capacity ? ` of ${e.capacity}` : ""} registered{waiting ? `, ${waiting} waiting` : ""}
                  </p>
                </div>
                <Link href={`/admin/events/${e.id}/sheet`} className="text-sm font-semibold text-accent underline">
                  Who&apos;s in the room sheet
                </Link>
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}
