import Link from "next/link";
import { DateBlock } from "@/components/events/date-block";
import { EventRow } from "@/components/events/event-row";
import { Photo } from "@/components/photo";
import { ButtonLink, Container } from "@/components/ui";
import { eventPhoto, photos } from "@/config/photos";
import { cfe, site } from "@/config/site";
import { audienceText, kindLabel, timeRange } from "@/lib/events";
import { pillarLabels } from "@/lib/format";
import { BriefCard, RoleCard } from "@/components/jobs/cards";
import { edpModules } from "@/config/edp-modules";
import { placesLeft, publicBriefs, publicCounters, publicRoles, publishedStories, upcomingEvents } from "@/lib/public-data";

const ways = [
  ["Find a co-founder", "Meet people on other campuses with the skills you don't have. Introductions happen only when both of you say yes.", "/co-founders"],
  ["Get real work done for credit", "Students on credit-bearing modules take on your brief. Their module leader approves the placement and does the marking.", "/projects"],
  ["Ask an expert", "Legal, finance, HR, project management and design help from the universities and partner firms, matched to one specific problem.", "/experts"],
  ["Meet funders in person", "Founder treks, showcases and Demo Day. Funders meet founders at events, never through listings.", "/funders"],
  ["Get hands-on support", `The ${cfe.name} connects you to mentoring, competitions and the right specialist support.`, "/start"],
  ["Find money you're missing", "Grants, competitions and free credits that most founders never claim, mapped in one place.", "/resources"],
] as const;

const journey = [
  ["Learn", "Student Enterprise Lab", "Enterprise Development Programme modules, early-evening masterclasses, and mentoring from Professors in Practice and Entrepreneurs in Residence."],
  ["Compete", "Venture Creation and Acceleration", "VENTURE, the GSF Enterprise Challenge, Enactus and Scottish EDGE, with mentoring and pitching support."],
  ["Accelerate", "Venture Creation and Acceleration", "Each year a few high-potential ventures get more intensive business development, mentoring and investor readiness support."],
  ["Commercialise", "Research, Impact and Innovation", "Innovation Forums turn research and industry conversations into Knowledge Transfer Partnerships and joint bids."],
  ["Spin out", "Spin-out Academy", "Strategy, new markets and supply chains for spinouts and staff ventures, with Entrepreneurs in Residence and advisory boards."],
] as const;

export default async function Home() {
  const [events, stories, counters, roles, briefs] = await Promise.all([
    upcomingEvents(8), publishedStories(3), publicCounters(), publicRoles(), publicBriefs(),
  ]);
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
            Four pillars, from first idea to spin-out.{" "}
            <Link href="/programmes" className="text-accent underline underline-offset-4">How they fit together</Link>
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

      {/* Recruitment: co-founders and roles, then projects for credit. */}
      <section aria-labelledby="hiring-h" className="border-t-2 border-ink bg-surface py-16">
        <Container wide>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="hiring-h" className="font-display text-4xl sm:text-5xl">Ventures are hiring</h2>
              <p className="mt-3 max-w-2xl text-lg text-muted">Co-founders, first hires and paid internships at startups from all three universities.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/co-founders#roles">See all {roles.length || ""} roles</ButtonLink>
              <ButtonLink href="/app/roles/new" variant="secondary">Post a role</ButtonLink>
            </div>
          </div>
          {roles.length ? (
            <div className="mt-8 grid gap-4 lg:grid-cols-2">{roles.slice(0, 4).map((r) => <RoleCard key={r.id} r={r} />)}</div>
          ) : (
            <p className="mt-6 text-muted">New roles are posted every week. <Link href="/co-founders" className="text-accent underline">How co-founder matching works</Link></p>
          )}
        </Container>
      </section>

      <section aria-labelledby="credit-h" className="py-16">
        <Container wide className="grid gap-12 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 id="credit-h" className="font-display text-4xl sm:text-5xl">Students: real work, real credit</h2>
            <p className="mt-4 text-lg text-muted">
              Take on a startup&apos;s brief as part of your course, or join one of eight Enterprise Development
              Programme modules open to every student.
            </p>
            <ul className="mt-6 divide-y divide-line border-y-2 border-ink">
              {edpModules.slice(0, 5).map((m) => (
                <li key={m.code} className="flex gap-4 py-2.5">
                  <span className="font-wide tabular w-20 shrink-0 text-sm text-accent">{m.code}</span>
                  <span>{m.title}</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/projects#modules">All eight modules</ButtonLink>
              <ButtonLink href="/projects#briefs" variant="secondary">Open briefs</ButtonLink>
            </div>
          </div>
          <div className="grid content-start gap-4">
            {briefs.slice(0, 3).map((b) => <BriefCard key={b.id} b={b} />)}
          </div>
        </Container>
      </section>

      {/* The CfE pathway from the relaunch proposal: a real sequence, so it's numbered. */}
      <section aria-labelledby="journey-h" className="bg-accent py-16 text-white">
        <Container wide>
          <div className="space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 id="journey-h" className="font-display text-4xl sm:text-5xl">From first idea to spin-out</h2>
                <p className="mt-4 max-w-2xl text-lg text-[#d8eaed]">
                  The {cfe.fullName} brings the University&apos;s enterprise teaching, competitions, mentoring and
                  commercialisation support together in four pillars. The network connects you to each step.
                </p>
              </div>
              <Link href="/start" className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-on-jute hover:bg-white">
                Start here
              </Link>
            </div>
            <ol className="grid gap-px overflow-hidden rounded-lg bg-white/20 sm:grid-cols-2 lg:grid-cols-5">
              {journey.map(([title, pillar, body], i) => (
                <li key={title} className="bg-accent p-5">
                  <p className="font-display text-3xl text-jute">{i + 1}</p>
                  <h3 className="font-wide mt-2 text-xl">{title}</h3>
                  <p className="text-sm text-[#cfe3e7]">{pillar}</p>
                  <p className="mt-2 text-sm text-[#e6f1f3]">{body}</p>
                </li>
              ))}
            </ol>
            <p className="text-sm text-[#cfe3e7]">
              Pillars 3 and 4 are still being shaped with the Portfolio of Innovation.{" "}
              <Link href="/programmes" className="font-semibold text-white underline underline-offset-4">The four pillars in detail</Link>
            </p>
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
              Professors in Practice, Entrepreneurs in Residence, Industry Advisory Board members and practitioners from
              all three universities and partner firms, matched to a specific problem. Five areas:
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
              <Link href="/join" className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-on-jute hover:bg-white">
                Join the network
              </Link>
              <Link href="/events" className="inline-flex min-h-11 items-center rounded-full border-2 border-white px-5 font-semibold hover:bg-white hover:text-on-jute">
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
