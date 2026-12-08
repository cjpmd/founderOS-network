import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button, ButtonLink, Container, Notice, PageHeader } from "@/components/ui";
import { getCurrentUser } from "@/lib/auth";
import { eventTypeLabels, formatDateTime } from "@/lib/format";
import { previewEvents, previewMode } from "@/lib/preview-data";
import { createPublicClient } from "@/lib/supabase/public";
import { createClient } from "@/lib/supabase/server";
import { cancelRegistration, registerForEvent } from "./actions";

type EventRow = {
  id: string; type: string; title: string; description: string; starts_at: string;
  venue: string; capacity: number | null; audiences: string[];
};

async function loadEvent(id: string): Promise<EventRow | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const supabase = await createPublicClient();
  if (!supabase) return previewMode() ? previewEvents.find((e) => e.id === id) ?? null : null;
  const { data } = await supabase
    .from("events")
    .select("id, type, title, description, starts_at, venue, capacity, audiences")
    .eq("id", id)
    .maybeSingle<EventRow>();
  return data;
}

export async function generateMetadata({ params }: PageProps<"/events/[id]">): Promise<Metadata> {
  const event = await loadEvent((await params).id);
  return event ? { title: event.title } : {};
}

export default async function EventPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const event = await loadEvent(id);
  if (!event) notFound();

  const user = await getCurrentUser();
  let registration: { id: string; status: string } | null = null;
  if (user) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("event_registrations")
      .select("id, status")
      .eq("event_id", id)
      .eq("user_id", user.id)
      .neq("status", "cancelled")
      .maybeSingle();
    registration = data;
  }
  const canRegister =
    !!user &&
    (event.audiences.includes("public") ||
      (event.audiences.includes("members") && user.isMember) ||
      (event.audiences.includes("funders") && user.has("funder_partner")) ||
      user.isAdmin);

  return (
    <Container>
      <p className="text-sm font-semibold text-accent">{eventTypeLabels[event.type] ?? event.type}</p>
      <PageHeader title={event.title} intro={event.description} />
      <dl className="grid max-w-xl grid-cols-[8rem_1fr] gap-y-2 text-base">
        <dt className="font-semibold">When</dt>
        <dd>{formatDateTime(event.starts_at)}</dd>
        <dt className="font-semibold">Where</dt>
        <dd>{event.venue || "To be confirmed"}</dd>
        <dt className="font-semibold">Who</dt>
        <dd>
          {event.audiences.includes("public")
            ? "Open to everyone"
            : event.audiences.includes("members")
              ? event.audiences.includes("funders") ? "Network members and invited funder partners" : "Network members"
              : "Invited funder partners"}
        </dd>
      </dl>

      <p className="mt-4">
        <a href={`/events/${id}/ics`} className="text-sm font-semibold text-accent underline">Add to your calendar</a>
      </p>

      <div className="mt-8 max-w-xl">
        {!user ? (
          <ButtonLink href={`/join?next=/events/${id}`}>Sign in to register</ButtonLink>
        ) : !canRegister ? (
          <Notice>
            {event.audiences.includes("funders") && !event.audiences.includes("members")
              ? "This event is for invited funder partners."
              : "Registration for this event is for network members."}
          </Notice>
        ) : registration ? (
          <div className="space-y-4">
            <Notice>
              {registration.status === "waitlist"
                ? "You're on the waiting list. We'll email you if a place comes up."
                : "You're registered. See you there."}
            </Notice>
            <form action={cancelRegistration}>
              <input type="hidden" name="registrationId" value={registration.id} />
              <input type="hidden" name="eventId" value={id} />
              <Button type="submit" variant="secondary">Cancel my place</Button>
            </form>
          </div>
        ) : (
          <form action={registerForEvent}>
            <input type="hidden" name="eventId" value={id} />
            <Button type="submit">Register</Button>
            {event.type === "matching_night" ? (
              <p className="mt-3 text-sm text-muted">
                Make your profile visible before the evening so the organisers can include you on the &ldquo;who&apos;s in
                the room&rdquo; sheet.
              </p>
            ) : null}
          </form>
        )}
      </div>
    </Container>
  );
}
