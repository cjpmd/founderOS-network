import Link from "next/link";
import { DateBlock } from "@/components/events/date-block";
import { EventRow } from "@/components/events/event-row";
import { Photo } from "@/components/photo";
import { ButtonLink, Container } from "@/components/ui";
import { eventPhoto, photos } from "@/config/photos";
import { cfe, site } from "@/config/site";
import { audienceText, kindLabel, timeRange } from "@/lib/events";
import { pillarLabels } from "@/lib/format";
import { placesLeft, publicCounters, publishedStories, upcomingEvents } from "@/lib/public-data";

const ways = [
  ["Find a co-founder", "Meet people on other campuses with the skills you don't have. Introductions happen only when both of you say yes.", "/co-founders"],
  ["Get real work done for credit", "Students on credit-bearing modules take on your brief. Their module leader approves the placement and does the marking.", "/projects"],
  ["Ask an expert", "Legal, finance, HR, project management and design help from the universities and partner firms, matched to one specific problem.", "/experts"],
  ["Meet funders in person", "Founder treks, showcases and Demo Day. Funders meet founders at events, never through listings.", "/funders"],
  ["Get hands-on support", `The ${cfe.name} does the work with you: company set-up, IP, your first hire, grants.`, "/start"],
  ["Find money you're missing", "Grants, competitions and free credits that most founders never claim, mapped in one place.", "/resources"],
] as const;

const journey = [
  ["Spark", "Weeks before", "Monthly open sessions for anyone with an idea. No application."],
  ["Idea Surgery", "Weeks 1–2", "A 90-minute group session. You leave with a needs assessment and a Service Map."],
  ["Foundations", "Months 1–3", "Fix the structural gaps first: legal entity, IP, finances, founder agreements."],
  ["Build and validate", "Months 3–9", "First hire, grant reporting, customer discovery, brand and the next funding application."],
  ["Keep going", "Months 9–18", "First revenue, investor readiness and runway, at the point most unsupported ventures stop."],
] as const;

export default async function Home() {
  const [events, stories, counters] = await Promise.all([upcomingEvents(8), publishedStories(3), publicCounters()]);
  const featured = events.find((e) => e.featured) ?? null;
  const list = events.filter((e) => e.id !== featured?.id).slice(0, 4);
  const left = await placesLeft(list);
  const next = events[0] ?? null;
  const n = (k: string) => counters[k];

  return (
    <>
      {/* Hero: the promise on the left, the next thing to come to on the right. */}
      <section className="-mt-10 border-b-2 border-ink">
        <Container wide className="grid gap-10 py-12 lg:grid-cols-[1.15fr_1fr] lg:items-end lg:py-16">
          <div className="hero-rise">
            <h1 className="font-display text-[clamp(2.75rem,7vw,5.25rem)]">Start something in Tayside.</h1>
            <p className="mt-6 max-w-xl text-xl leading-relaxed text-ink/85">
              Find a co-founder, get real work done by students for credit, and reach the expert you need, across the
              University of Dundee, Abertay University and the University of St Andrews.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/join">Join the network</ButtonLink>
              <ButtonLink href="/events" variant="secondary">See what&apos;s on</ButtonLink>
            </div>
          </div>
          <div className="relative mb-8 lg:mb-0">
            <Photo photo={photos.discovery} priority sizes="(min-width: 1024px) 45vw, 100vw" className="aspect-[4/3] rounded-lg" />
            {next ? (
              <Link
                href={`/events/${next.id}`}
                className="absolute -bottom-6 left-4 right-4 flex items-center gap-4 rounded-lg border-2 border-ink bg-canvas p-3 shadow-[6px_6px_0_0_var(--color-ink)] hover:bg-surface sm:left-6 sm:right-auto sm:max-w-sm"
              >
                <DateBlock iso={next.starts_at} size="sm" />
                <span>
                  <span className="block text-sm font-semibold text-accent">Next up: {kindLabel(next)}</span>
                  <span className="font-wide block leading-snug">{next.title}</span>
                </span>
              </Link>
            ) : null}
          </div>
        </Container>
      </section>

      {/* Proof, said plainly. */}
      <section aria-label="The network in numbers" className="border-b border-line bg-surface">
        <Container wide className="py-8 lg:pt-10">
          <p className="font-wide max-w-4xl text-xl leading-snug sm:text-2xl">
            Three universities.{" "}
            {n("members") ? <>{n("members")} members. </> : null}
            {n("experts") ? <>{n("experts")} experts across five areas. </> : <>Experts across five areas. </>}
            One measure that matters: ventures still trading at 18 months.{" "}
            <Link href="/impact" className="text-accent underline underline-offset-4">How we measure it</Link>
          </p>
        </Container>
      </section>

      {/* What's on: the featured event, then the next few, date first. */}
      <section aria-labelledby="whatson-h" className="py-14">
        <Container wide>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="whatson-h" className="font-display text-4xl sm:text-5xl">What&apos;s on</h2>
            <div className="flex flex-wrap gap-x-5 gap-y-2 text-[0.95rem] font-semibold">
              <Link href="/events" className="text-accent underline underline-offset-4">All events</Link>
              <a href="/events/feed.ics" className="text-accent underline underline-offset-4">Add every event to your calendar</a>
            </div>
          </div>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
            {featured ? (
              <Link href={`/events/${featured.id}`} className="group block overflow-hidden rounded-lg bg-estuary text-white">
                <Photo photo={eventPhoto(featured.type, featured.image_key)} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[16/9]" />
                <div className="flex gap-5 p-6">
                  <DateBlock iso={featured.starts_at} size="lg" />
                  <div>
                    <p className="text-sm font-semibold text-jute">{kindLabel(featured)}</p>
                    <h3 className="font-display mt-1 text-3xl group-hover:underline group-hover:underline-offset-4">{featured.title}</h3>
                    <p className="mt-2 text-[#cfdade]">{timeRange(featured)}, {featured.venue}. {audienceText(featured.audiences)}.</p>
                  </div>
                </div>
              </Link>
            ) : null}
            <div className={featured ? "" : "lg:col-span-2"}>
              {list.length ? list.map((e) => <EventRow key={e.id} e={e} placesLeft={left[e.id]} />) : (
                <p className="text-muted">New events are added every month. <a href="/events/feed.ics" className="text-accent underline">Subscribe to the calendar</a> to hear first.</p>
              )}
            </div>
          </div>
        </Container>
      </section>

      {/* The CfE founder journey: a real sequence, so it's numbered. */}
      <section aria-labelledby="journey-h" className="bg-accent py-16 text-white">
        <Container wide>
          <div className="space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
              <h2 id="journey-h" className="font-display text-4xl sm:text-5xl">From idea to still trading</h2>
              <p className="mt-4 max-w-xl text-lg text-[#d8eaed]">
                The {cfe.fullName} runs an 18-month programme of practical help, built to get ventures past the point
                where grant money runs out.
              </p>
              </div>
              <Link href="/start" className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-estuary hover:bg-white">
                Start here
              </Link>
            </div>
            <ol className="grid gap-px overflow-hidden rounded-lg bg-white/20 sm:grid-cols-2 lg:grid-cols-5">
              {journey.map(([title, when, body], i) => (
                <li key={title} className="bg-accent p-5">
                  <p className="font-display text-3xl text-jute">{i + 1}</p>
                  <h3 className="font-wide mt-2 text-lg">{title}</h3>
                  <p className="text-sm text-[#cfe3e7]">{when}</p>
                  <p className="mt-2 text-sm text-[#e6f1f3]">{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </Container>
      </section>

      {/* What the network does. */}
      <section aria-labelledby="ways-h" className="py-16">
        <Container wide>
          <h2 id="ways-h" className="font-display text-4xl sm:text-5xl">What you can do here</h2>
          <ul className="mt-8 grid border-t-2 border-ink sm:grid-cols-2 lg:grid-cols-3">
            {ways.map(([title, body, href]) => (
              <li key={title} className="border-b border-line py-6 sm:pr-8">
                <h3 className="font-wide text-xl">
                  <Link href={href} className="hover:text-accent hover:underline hover:underline-offset-4">{title}</Link>
                </h3>
                <p className="mt-2 text-muted">{body}</p>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Experts are practitioners. */}
      <section aria-labelledby="experts-h" className="border-y-2 border-ink bg-surface py-16">
        <Container wide className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <Photo photo={photos.whiteboard} sizes="(min-width: 1024px) 50vw, 100vw" className="aspect-[3/2] rounded-lg" />
          <div>
            <h2 id="experts-h" className="font-display text-4xl">Help from people who&apos;ve done it</h2>
            <p className="mt-4 text-lg text-muted">
              Not general mentoring. A founder who needs an IP audit gets an IP specialist; a founder who needs a
              financial model gets someone who has built one. Five areas:
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {Object.values(pillarLabels).map((l) => (
                <li key={l} className="rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold">{l}</li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/experts">How expert help works</ButtonLink>
              <ButtonLink href="/app/expert" variant="secondary">Offer your expertise</ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* Stories. */}
      {stories.length ? (
        <section aria-labelledby="stories-h" className="py-16">
          <Container wide>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <h2 id="stories-h" className="font-display text-4xl sm:text-5xl">Founder stories</h2>
              <Link href="/stories" className="font-semibold text-accent underline underline-offset-4">All stories</Link>
            </div>
            <ul className="mt-8 grid gap-8 md:grid-cols-3">
              {stories.map((s, i) => (
                <li key={s.slug}>
                  <Photo photo={[photos.waterfront, photos["va-dundee"], photos["bridge-dusk"]][i % 3]} credit={false} width={900} sizes="(min-width: 768px) 33vw, 100vw" className="aspect-[3/2] rounded-lg" />
                  <h3 className="font-wide mt-4 text-xl leading-snug">
                    <Link href={`/stories/${s.slug}`} className="hover:underline hover:underline-offset-4">{s.title}</Link>
                  </h3>
                  <p className="mt-2 text-muted">{s.summary}</p>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      ) : null}

      {/* Close. */}
      <section className="relative -mb-16 overflow-hidden">
        <Photo photo={photos["tay-bridge"]} sizes="100vw" className="absolute inset-0 h-full w-full" />
        <div className="relative bg-estuary/80">
          <Container wide className="py-20 text-white">
            <p className="font-display max-w-3xl text-4xl sm:text-5xl">Dundee is a city of ideas. Let&apos;s turn them into lasting businesses.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/join" className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-estuary hover:bg-white">
                Join the network
              </Link>
              <Link href="/events" className="inline-flex min-h-11 items-center rounded-full border-2 border-white px-5 font-semibold hover:bg-white hover:text-estuary">
                See what&apos;s on
              </Link>
            </div>
            <p className="mt-6 text-sm text-[#cfdade]">{site.name} is a partnership of universities, practitioners and funders.</p>
          </Container>
        </div>
      </section>
    </>
  );
}
