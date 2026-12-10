import type { Metadata } from "next";
import Link from "next/link";
import { HeroA, HeroLink, PageHero } from "@/components/page-hero";
import { DateBlock } from "@/components/events/date-block";
import { EventRow } from "@/components/events/event-row";
import { SeriesSpotlight } from "@/components/events/spotlight";
import { Photo } from "@/components/photo";
import { Container } from "@/components/ui";
import { eventPhoto, photos } from "@/config/photos";
import { audienceText, dateParts, kindLabel, timeRange } from "@/lib/events";
import { eventTypeLabels } from "@/lib/format";
import { placesLeft, upcomingEvents } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "What's on",
  description: "Matching nights, open sessions, Idea Surgeries, masterclasses, founder treks, competitions and Demo Day, led by the University of Dundee with our partners.",
};

const audiences: Record<string, string> = { public: "Open to everyone", members: "For members", funders: "For funders" };

function chip(active: boolean) {
  return `inline-flex min-h-10 items-center rounded-full border-2 px-3.5 text-sm font-semibold ${
    active ? "border-ink bg-ink text-canvas" : "border-line bg-surface text-ink hover:border-ink"
  }`;
}

export default async function EventsPage({ searchParams }: PageProps<"/events">) {
  const sp = await searchParams;
  const type = typeof sp.type === "string" && sp.type in eventTypeLabels ? sp.type : undefined;
  const audience = typeof sp.for === "string" && sp.for in audiences ? sp.for : undefined;
  const filtered = !!(type || audience);
  const events = await upcomingEvents(60, { type, audience });
  const featured = filtered ? null : events.find((e) => e.featured) ?? null;
  const rest = events.filter((e) => e.id !== featured?.id);
  const left = await placesLeft(rest);
  const href = (t?: string, a?: string) => {
    const q = new URLSearchParams();
    if (t) q.set("type", t);
    if (a) q.set("for", a);
    const s = q.toString();
    return s ? `/events?${s}` : "/events";
  };
  // Group by month so the list reads like a calendar.
  const months = new Map<string, typeof rest>();
  for (const e of rest) {
    const p = dateParts(e.starts_at);
    const k = `${p.month} ${p.year}`;
    months.set(k, [...(months.get(k) ?? []), e]);
  }
  const monthName = (k: string) => {
    const [m, y] = k.split(" ");
    return `${new Date(`${m} 1, ${y}`).toLocaleDateString("en-GB", { month: "long" })} ${y}`;
  };

  return (
    <>
    <PageHero
      tone="estuary"
      title="What's on"
      intro="Masterclasses, matching nights, competitions and Demo Day. Most events are free."
      photo={photos.audience}
      actions={<>
        <HeroA href="/events/feed.ics">Add every event to your calendar</HeroA>
        <HeroLink href="/events/past" variant="secondary">Past events and recordings</HeroLink>
      </>}
    />
    {filtered ? null : <SeriesSpotlight />}
    <Container wide className="pt-2">

      {featured ? (
        <Link href={`/events/${featured.id}`} className="group mt-10 grid overflow-hidden rounded-lg bg-estuary text-white md:grid-cols-2">
          <Photo photo={eventPhoto(featured.type, featured.image_key)} priority sizes="(min-width: 768px) 50vw, 100vw" className="aspect-[16/10] md:aspect-auto md:min-h-72" />
          <div className="flex flex-col justify-center gap-5 p-7">
            <p className="text-sm font-semibold text-jute">Featured: {kindLabel(featured)}</p>
            <div className="flex items-start gap-5">
              <DateBlock iso={featured.starts_at} size="lg" />
              <h2 className="font-display text-3xl sm:text-4xl group-hover:underline group-hover:underline-offset-4">{featured.title}</h2>
            </div>
            <p className="text-white/90">{timeRange(featured)}, {featured.venue}. {audienceText(featured.audiences)}.</p>
          </div>
        </Link>
      ) : null}

      <nav aria-label="Filter events" className="mt-10 space-y-3">
        <ul className="flex flex-wrap gap-2">
          <li><Link href={href(undefined, audience)} className={chip(!type)} aria-current={!type ? "page" : undefined}>Everything</Link></li>
          {Object.entries(eventTypeLabels).map(([k, l]) => (
            <li key={k}><Link href={href(k, audience)} className={chip(type === k)} aria-current={type === k ? "page" : undefined}>{l}</Link></li>
          ))}
        </ul>
        <ul className="flex flex-wrap gap-2">
          {Object.entries(audiences).map(([k, l]) => (
            <li key={k}><Link href={href(type, audience === k ? undefined : k)} className={chip(audience === k)} aria-current={audience === k ? "page" : undefined}>{l}</Link></li>
          ))}
        </ul>
      </nav>

      <div className="mt-6">
        {rest.length === 0 ? (
          <p className="py-10 text-lg text-muted">
            {filtered ? "Nothing coming up of that kind yet. " : "No upcoming events yet. "}
            <a className="text-accent underline" href="/events/feed.ics">Subscribe to the calendar</a> and new events
            appear in yours automatically.
          </p>
        ) : (
          [...months].map(([k, list]) => (
            <section key={k} aria-labelledby={`m-${k.replace(" ", "-")}`} className="mt-8">
              <h2 id={`m-${k.replace(" ", "-")}`} className="font-wide border-b-2 border-ink pb-2 text-2xl">{monthName(k)}</h2>
              <div className="grid gap-x-10 lg:grid-cols-2">
                {list.map((e) => <EventRow key={e.id} e={e} placesLeft={left[e.id]} />)}
              </div>
            </section>
          ))
        )}
      </div>
    </Container>
    </>
  );
}
