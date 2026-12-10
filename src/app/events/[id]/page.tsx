import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { notFound } from "next/navigation";
import { Button, ButtonLink, Container, Notice } from "@/components/ui";
import { eventPhoto } from "@/config/photos";
import { getCurrentUser } from "@/lib/auth";
import { audienceText, calendarLinks, dateParts, hasPassed, kindLabel, timeRange } from "@/lib/events";
import { findEvent, placesLeft } from "@/lib/public-data";
import { createClient } from "@/lib/supabase/server";
import { cancelRegistration, registerForEvent } from "./actions";
import { ShareBar } from "@/components/share";
import { CopyButton } from "@/components/copy-button";
import { postText } from "@/config/social";

export async function generateMetadata({ params }: PageProps<"/events/[id]">): Promise<Metadata> {
  const event = await findEvent((await params).id);
  if (!event) return {};
  const d = dateParts(event.starts_at);
  const description = `${d.weekday} ${d.day} ${d.month}, ${timeRange(event)}. ${event.venue}. ${event.description}`.slice(0, 200);
  return { title: event.title, description, openGraph: { title: event.title, description, type: "website" } };
}

export default async function EventPage({ params }: PageProps<"/events/[id]">) {
  const { id } = await params;
  const event = await findEvent(id);
  if (!event) notFound();

  const past = hasPassed(event.starts_at);
  const closed = hasPassed(event.registration_closes_at);
  const left = (await placesLeft([event]))[event.id] ?? null;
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

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const url = `${origin}/events/${id}`;
  const cal = calendarLinks(event, url);
  const d = dateParts(event.starts_at);
  const closes = event.registration_closes_at ? dateParts(event.registration_closes_at) : null;
  const shareText = `${event.title}, ${d.day} ${d.month}`;

  return (
    <>
      <PageHero
        tone="ink"
        size="md"
        title={event.title}
        photo={eventPhoto(event.type, event.image_key)}
        above={<Link href={`/events?type=${event.type}`} className="label underline-offset-4 hover:underline">{kindLabel(event)}</Link>}
        intro={<>{d.weekday} {d.day} {d.month} {d.year}, {timeRange(event)}{event.venue ? <>, {event.venue}</> : null}</>}
      />
      <Container wide className="grid gap-10 pt-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <dl className="grid max-w-xl grid-cols-[7rem_1fr] gap-y-2 border-t-2 border-ink pt-5">
            <dt className="font-semibold">When</dt>
            <dd>{d.weekday} {d.day} {d.month} {d.year}, {timeRange(event)}</dd>
            <dt className="font-semibold">Where</dt>
            <dd>{event.venue || "To be confirmed"}</dd>
            <dt className="font-semibold">Who</dt>
            <dd>{audienceText(event.audiences)}</dd>
            {left != null && !past ? (
              <>
                <dt className="font-semibold">Places</dt>
                <dd className={left <= 10 ? "font-semibold text-danger" : ""}>{left === 0 ? "Full. Join the waiting list." : `${left} left of ${event.capacity}`}</dd>
              </>
            ) : null}
            {closes && !past ? (
              <>
                <dt className="font-semibold">Book by</dt>
                <dd>{closes.weekday} {closes.day} {closes.month}, {closes.time}</dd>
              </>
            ) : null}
          </dl>
          <div className="prose mt-8 whitespace-pre-line">{event.description}</div>

          {!past ? (
            <section aria-labelledby="cal-h" className="mt-10">
              <h2 id="cal-h" className="font-wide text-lg">Add it to your calendar</h2>
              <ul className="mt-3 flex flex-wrap gap-2">
                <li><a className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 font-semibold hover:bg-ink hover:text-canvas" href={cal.google}>Google Calendar</a></li>
                <li><a className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 font-semibold hover:bg-ink hover:text-canvas" href={cal.outlook}>Outlook</a></li>
                <li><a className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 font-semibold hover:bg-ink hover:text-canvas" href={`/events/${id}/ics`}>Apple and others (.ics)</a></li>
              </ul>
            </section>
          ) : null}

          <ShareBar url={url} title={shareText} kind="event" className="mt-8" />

          {user?.isAdmin ? (
            <section aria-labelledby="kit-h" className="mt-8 rounded-lg border-2 border-dashed border-ink p-5">
              <h2 id="kit-h" className="font-wide text-lg">Post kit for the CfE&apos;s channels</h2>
              <p className="mt-1 text-sm text-muted">Only the network team sees this. Copy the post, attach the image, and send it to the University&apos;s social media team to share too.</p>
              <pre className="mt-3 whitespace-pre-wrap rounded bg-surface p-3 text-sm">{postText("event", `${shareText}, ${timeRange(event)}, ${event.venue}`, url)}{"\n"}@University of Dundee</pre>
              <div className="mt-3 flex flex-wrap gap-3">
                <CopyButton text={`${postText("event", `${shareText}, ${timeRange(event)}, ${event.venue}`, url)}\n@University of Dundee`} label="Copy the post" />
                <a href={`/events/${id}/opengraph-image`} download className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4 text-sm font-semibold hover:bg-ink hover:text-canvas">Download the image</a>
              </div>
            </section>
          ) : null}
        </div>

        <aside className="lg:pt-10" aria-label="Take part">
          <div className="rounded-lg border-2 border-ink bg-surface p-6 shadow-[6px_6px_0_0_var(--color-ink)] lg:sticky lg:top-6">
            {past ? (
              <>
                <p className="font-wide text-lg">This event has happened.</p>
                {event.recording_url && user?.isMember ? (
                  <p className="mt-3"><a className="font-semibold text-accent underline" href={event.recording_url}>Watch the recording</a></p>
                ) : event.recording_url ? (
                  <p className="mt-3 text-muted">Members can watch the recording.</p>
                ) : null}
                <div className="mt-5"><ButtonLink href="/events">See what&apos;s next</ButtonLink></div>
              </>
            ) : event.type === "competition" ? (
              <>
                <p className="font-wide text-lg">Entered on the organiser&apos;s site</p>
                <p className="mt-2 text-muted">Check the rules before you apply. You can ask a network expert to review your application.</p>
                <div className="mt-5 flex flex-col gap-3">
                  {event.external_url ? <ButtonLink href={event.external_url}>Go to the competition</ButtonLink> : null}
                  <ButtonLink href="/resources" variant="secondary">Funding and competitions</ButtonLink>
                </div>
              </>
            ) : !user ? (
              <>
                <p className="font-wide text-lg">Book your place</p>
                <p className="mt-2 text-muted">{audienceText(event.audiences)}. Sign in with your university email to book.</p>
                <div className="mt-5"><ButtonLink href={`/join?next=/events/${id}`}>Sign in to book</ButtonLink></div>
              </>
            ) : !canRegister ? (
              <Notice>
                {event.audiences.includes("funders") && !event.audiences.includes("members")
                  ? "This event is for invited funder partners."
                  : "Booking for this event is for network members."}
              </Notice>
            ) : registration ? (
              <div className="space-y-4">
                <Notice>
                  {registration.status === "waitlist"
                    ? "You're on the waiting list. We'll email you if a place comes up."
                    : "You're booked. See you there."}
                </Notice>
                <form action={cancelRegistration}>
                  <input type="hidden" name="registrationId" value={registration.id} />
                  <input type="hidden" name="eventId" value={id} />
                  <Button type="submit" variant="secondary">Cancel my place</Button>
                </form>
              </div>
            ) : closed ? (
              <Notice>Booking has closed for this event.</Notice>
            ) : (
              <form action={registerForEvent}>
                <input type="hidden" name="eventId" value={id} />
                <p className="font-wide text-lg">{left === 0 ? "It's full, but places come up" : "Book your place"}</p>
                <div className="mt-4"><Button type="submit">{left === 0 ? "Join the waiting list" : "Book a place"}</Button></div>
                {event.type === "matching_night" ? (
                  <p className="mt-3 text-sm text-muted">
                    Make your profile visible before the evening so you&apos;re on the &ldquo;who&apos;s in the room&rdquo; sheet.
                  </p>
                ) : null}
              </form>
            )}
          </div>
        </aside>
      </Container>
    </>
  );
}
