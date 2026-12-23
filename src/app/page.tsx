import Link from "next/link";
import { DateBlock } from "@/components/events/date-block";
import { EventRow } from "@/components/events/event-row";
import { Photo } from "@/components/photo";
import { Tile } from "@/components/tile";
import { ButtonLink, Container } from "@/components/ui";
import { eventPhoto, photos } from "@/config/photos";
import { cfe, site } from "@/config/site";
import { audienceText, kindLabel, timeRange } from "@/lib/events";
import { pillarLabels } from "@/lib/format";
import { BriefCard, RoleCard } from "@/components/jobs/cards";
import { courses } from "@/config/courses";
import { pods } from "@/config/pods";
import { SeriesSpotlight } from "@/components/events/spotlight";
import { PerksCarousel } from "@/components/perks";
import { perks } from "@/config/perks";
import { requestsSeason, startupRequests } from "@/config/requests";
import { stackLayers } from "@/config/stack";
import { offerKindLabels, type OfferKind } from "@/config/give";
import { giverLine } from "@/lib/offers";
import { placesLeft, publicBriefs, publicCounters, publicOffers, publicRoles, publicSupporters, publishedStories, upcomingEvents } from "@/lib/public-data";

const ways = [
  ["Find a co-founder", "Meet people on other campuses with the skills you lack. Introductions only when both say yes.", "/co-founders"],
  ["Get work done for credit", "Students take on your brief as part of a course. Their module leader approves and marks it.", "/projects"],
  ["Pick a studio pod", "Fixed packages of supervised student work: customer discovery, a financial model, a prototype and more.", "/studio"],
  ["Found a university venture", "Research and staff ventures with the technology ready, looking for a founder to build the company.", "/founder-wanted"],
  ["Build on a university invention", "Search patents from Dundee, Abertay and St Andrews, and find one to start a company around.", "/inventions"],
  ["Ask an expert", "Legal, finance, HR, project and design help, matched to one specific problem.", "/experts"],
  ["Get free help from professionals", "Office hours, mentoring, masterclasses and pro bono work from alumni and firms.", "/offers"],
  ["Meet funders in person", "Founder treks, showcases and Demo Day. Never investment listings.", "/funders"],
  ["Get hands-on support", `The ${cfe.name} connects you to mentoring, competitions and specialists.`, "/start"],
  ["Claim free tools and funding", "GitHub, Microsoft, Google, AWS and more give students and startups tools for free. Plus Scottish grants.", "/resources"],
] as const;

const journey = [
  ["Learn", "Student Enterprise Lab", "Courses for credit, masterclasses and mentoring."],
  ["Compete", "Venture Creation and Acceleration", "VENTURE, GSF, Enactus and Scottish EDGE, with pitching support."],
  ["Accelerate", "Venture Creation and Acceleration", "Intensive support and investor readiness for the strongest ventures."],
  ["Commercialise", "Research, Impact and Innovation", "Innovation Forums, Knowledge Transfer Partnerships and joint bids."],
  ["Spin out", "Spin-out Academy", "Strategy, markets and supply chains for spinouts and staff ventures."],
] as const;

export default async function Home() {
  const [events, stories, counters, roles, briefs, offers, supporters] = await Promise.all([
    upcomingEvents(8), publishedStories(3), publicCounters(), publicRoles(), publicBriefs(), publicOffers(), publicSupporters(),
  ]);
  const openOffers = offers.filter((o) => o.places_left > 0);
  const helpOffers = (openOffers.length >= 3 ? openOffers : offers).slice(0, 3);
  const supporterOrgs = supporters.filter((s) => s.kind === "organisation");
  const alumniUnis = new Set(offers.flatMap((o) => (o.alumni_of ? [o.alumni_of] : []))).size;
  const givingLine = [
    supporterOrgs.length ? `${supporterOrgs.length} supporting ${supporterOrgs.length === 1 ? "organisation" : "organisations"}` : null,
    alumniUnis ? `alumni of ${alumniUnis} ${alumniUnis === 1 ? "university" : "universities"}` : null,
  ].filter(Boolean).join(" and ");
  const featured = events.find((e) => e.featured) ?? null;
  const list = events.filter((e) => e.id !== featured?.id).slice(0, 4);
  const left = await placesLeft(list);
  const next = events[0] ?? null;
  const n = (k: string) => counters[k];

  return (
    <>
      {/* Hero: one plain promise, then the front door as tiles. */}
      <section aria-labelledby="hero-h" className="pb-16">
        <Container wide className="py-20 text-center sm:py-28">
          <h1 id="hero-h" className="font-display hero-rise mx-auto max-w-5xl text-[clamp(2.4rem,5.4vw,4.25rem)]">
            We help Tayside&apos;s founders find their people and build what&apos;s next.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted">
            Co-founders, students working for credit, free help from alumni and professionals, and free tools. Run by the University of Dundee&apos;s
            Centre for Entrepreneurship, with Abertay and St Andrews.
          </p>
          <p className="label mt-5 text-ink">{site.promise}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <ButtonLink href="/join">Join {site.name}</ButtonLink>
            <ButtonLink href="/start" variant="secondary">Start here</ButtonLink>
          </div>
        </Container>
        <Container wide>
          <div className="grid gap-x-6 gap-y-8 border-x border-rule px-3 sm:px-5 md:grid-cols-2">
            {next ? (
              <Tile
                href={`/events/${next.id}`}
                label={`Next up: ${kindLabel(next)}`}
                title={next.title}
                byline={`${new Date(next.starts_at).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/London" })}, ${next.venue}`}
                photo={eventPhoto(next.type, next.image_key)}
              />
            ) : (
              <Tile href="/events" label="What's on" title="Masterclasses, competitions and founder breakfasts" photo={photos.audience} />
            )}
            <Tile
              href="/co-founders"
              label="Co-founders and roles"
              title="Ventures are hiring"
              byline={roles.length ? `${roles.length} open roles, from co-founders to paid internships` : "Co-founders, first hires and paid internships"}
              tone="accent"
            />
            <Tile
              href="/projects"
              label="Projects for credit"
              title="Real work for students, real credit for it"
              byline={briefs.length ? `${briefs.length} live briefs from ventures across the network` : "Briefs and placements matched to modules"}
              tone="jute"
            />
            <Tile
              href="/offers"
              label="Free help from professionals"
              title="Office hours, mentoring and pro bono work from alumni and firms"
              byline={offers.length ? `${offers.length} offers this term. Pick one and ask.` : "Lawyers, accountants and founders giving their time"}
              photo={photos.whiteboard}
            />
            <Tile href="/resources" label="Free tools and funding" title="GitHub, Azure, Google Cloud, Figma and Scottish grants" byline="Free for students and startups" tone="ink" />
            <Tile href="/stories" label="Founder stories" title="Behind the scenes with founders from the network" byline="Short films and write-ups" tone="sky" />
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
            {courses.length} courses for credit.{" "}
            {n("expert_hours") ? <>{n("expert_hours")} hours of free help given by professionals. </> : null}
            Four pillars, from first idea to spin-out.{" "}
            <Link href="/programmes" className="text-accent underline underline-offset-4">How they fit together</Link>
          </p>
        </Container>
      </section>

      {/* The full stack: the idea that joins everything else up. */}
      <section aria-labelledby="stack-h" className="py-16">
        <Container wide>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-3xl">
              <p className="label text-accent">The full stack</p>
              <h2 id="stack-h" className="font-display mt-2 text-4xl sm:text-5xl">Most founders get a slice. Here you get the full stack.</h2>
              <p className="mt-3 text-lg text-muted">
                Student ventures, alumni ventures and staff spin-outs all get the same six layers, joined up from first idea to spin-out.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/full-stack">How the stack works</ButtonLink>
              <ButtonLink href="/full-stack#partners" variant="secondary">Partner with us</ButtonLink>
            </div>
          </div>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-lg border-2 border-ink bg-ink sm:grid-cols-2 lg:grid-cols-3">
            {stackLayers.map((l, i) => (
              <li key={l.id} className="bg-surface">
                <Link href={`/full-stack#${l.id}`} className="group flex h-full flex-col p-5 hover:bg-ink hover:text-canvas">
                  <span className="label tabular text-sm text-accent group-hover:text-jute">{String(i + 1).padStart(2, "0")}</span>
                  <span className="font-wide mt-1 text-xl">{l.name}</span>
                  <span className="mt-2 text-[0.95rem] opacity-80">{l.line}</span>
                </Link>
              </li>
            ))}
          </ol>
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
                    <p className="mt-2 text-white/90">{timeRange(featured)}, {featured.venue}. {audienceText(featured.audiences)}.</p>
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

      {/* Free help from professionals, and the invitation to give it. */}
      <section aria-labelledby="help-h" className="bg-ink py-16 text-canvas">
        <Container wide>
          <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
            <div>
              <p className="label text-jute">Free help from professionals</p>
              <h2 id="help-h" className="font-display mt-2 text-4xl sm:text-5xl">Ask someone who&apos;s done it</h2>
              <p className="mt-3 max-w-2xl text-lg text-canvas/80">
                Lawyers, accountants, founders and specialists, many of them alumni, give their time free: office hours,
                mentoring, masterclasses and pro bono work. Pick one and ask.
              </p>
              {helpOffers.length ? (
                <ul className="mt-8 grid gap-4 md:grid-cols-3">
                  {helpOffers.map((o) => (
                    <li key={o.id}>
                      <Link href={`/offers#${o.id}`} className="group flex h-full flex-col rounded-lg border-2 border-canvas/30 p-5 hover:border-jute hover:bg-canvas hover:text-ink">
                        <span className="label text-sm text-jute group-hover:text-accent">{offerKindLabels[o.kind as OfferKind] ?? o.kind}</span>
                        <span className="font-wide mt-2 text-xl leading-snug">{o.title}</span>
                        <span className="mt-2 text-[0.95rem] opacity-80">{giverLine(o)}</span>
                        <span className="mt-auto pt-4 text-sm font-semibold">
                          {o.places_left > 0 ? `${o.places_left} ${o.places_left === 1 ? "place" : "places"} left this term` : "Full this term"}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : null}
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/offers" className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-on-jute hover:bg-canvas">
                  {offers.length ? `See all ${offers.length} offers` : "See what's on offer"}
                </Link>
                <Link href="/experts" className="inline-flex min-h-11 items-center rounded-full border-2 border-canvas px-5 font-semibold hover:bg-canvas hover:text-ink">
                  Need something else? Ask for an expert
                </Link>
              </div>
            </div>

            <aside aria-labelledby="give-h" className="flex flex-col rounded-lg bg-jute p-6 text-on-jute sm:p-8">
              <p className="label">Alumni, professionals and firms</p>
              <h2 id="give-h" className="font-display mt-2 text-4xl">Give back</h2>
              <p className="mt-3 text-lg">
                A few hours a term changes what a founder can do. You choose what you offer and how many places. We do the matching.
              </p>
              {givingLine ? (
                <p className="mt-4 font-semibold">
                  Giving now: {givingLine}{supporterOrgs.length ? `, including ${supporterOrgs.slice(0, 2).map((s) => s.name).join(" and ")}` : ""}.
                </p>
              ) : null}
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <ButtonLink href="/app/give">Make an offer</ButtonLink>
                <Link href="/give" className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-5 font-semibold hover:bg-ink hover:text-canvas">
                  How giving works
                </Link>
              </div>
            </aside>
          </div>
        </Container>
      </section>

      <section aria-labelledby="rfs-h" className="border-t-2 border-ink py-16">
        <Container wide>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="label text-accent">Requests for Startups · {requestsSeason}</p>
              <h2 id="rfs-h" className="font-display mt-2 text-4xl sm:text-5xl">What we&apos;d love you to build</h2>
              <p className="mt-3 text-lg text-muted">Ventures drawn from Tayside&apos;s strengths. Pick one and we&apos;ll help you find the people.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/requests" variant="secondary">All {startupRequests.length} requests</ButtonLink>
              <ButtonLink href="/founder-wanted" variant="secondary">Or found a university venture</ButtonLink>
              <ButtonLink href="/inventions" variant="secondary">Search university inventions</ButtonLink>
            </div>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {startupRequests.slice(0, 4).map((r) => (
              <li key={r.id}>
                <Link href={`/requests#${r.id}`} className="group flex h-full flex-col rounded-lg border-2 border-ink bg-surface p-5 hover:bg-ink hover:text-canvas">
                  <span className="label text-sm text-accent group-hover:text-jute">{r.sector}</span>
                  <span className="font-wide mt-2 text-xl leading-snug">{r.title}</span>
                  <span className="mt-2 text-[0.95rem] opacity-80">{r.pitch}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <SeriesSpotlight compact />

      {/* Recruitment: co-founders and roles, then projects for credit. */}
      <section aria-labelledby="hiring-h" className="border-t-2 border-ink bg-surface py-16">
        <Container wide>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="hiring-h" className="font-display text-4xl sm:text-5xl">Ventures are hiring</h2>
              <p className="mt-3 max-w-2xl text-lg text-muted">Co-founders, first hires and paid internships at University of Dundee ventures and our partners.</p>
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
              Work on a startup&apos;s brief as part of one of {courses.length} courses for credit, open to every student.
            </p>
            <ul className="mt-6 divide-y divide-line border-y-2 border-ink">
              {courses.slice(0, 5).map((m) => (
                <li key={m.code} className="flex items-baseline gap-3 py-2.5 sm:gap-4">
                  <span className="font-wide tabular w-20 shrink-0 text-sm text-accent">{m.code}</span>
                  <a href={m.url} rel="noopener" className="min-w-0 flex-1 break-words hover:underline hover:underline-offset-4">{m.title}<span className="sr-only"> (course page on dundee.ac.uk)</span></a>
                  <span className="tabular shrink-0 text-sm text-muted">{m.credits} credits</span>
                </li>
              ))}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/projects#courses">All {courses.length} courses</ButtonLink>
              <ButtonLink href="/projects#briefs" variant="secondary">Open briefs</ButtonLink>
            </div>
          </div>
          <div className="grid content-start gap-4">
            {briefs.slice(0, 3).map((b) => <BriefCard key={b.id} b={b} />)}
          </div>
        </Container>
      </section>

      <section aria-labelledby="studio-h" className="border-t-2 border-ink bg-surface py-16">
        <Container wide>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="label text-accent">{site.promise}</p>
              <h2 id="studio-h" className="font-display mt-2 text-4xl sm:text-5xl">What we build</h2>
              <p className="mt-3 text-lg text-muted">Fixed packages of supervised student work for ventures, with a known scope, length and team. Free for ventures in the network.</p>
            </div>
            <div className="flex flex-wrap gap-3">
              <ButtonLink href="/studio">All {pods.length} pods</ButtonLink>
              <ButtonLink href="/app/briefs/new" variant="secondary">Request a pod</ButtonLink>
            </div>
          </div>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {pods.slice(0, 4).map((p) => (
              <li key={p.id}>
                <Link href={`/studio#${p.id}`} className="group flex h-full flex-col rounded-lg border-2 border-ink bg-canvas p-5 hover:bg-ink hover:text-canvas">
                  <span className="label text-sm text-accent group-hover:text-jute">{p.weeks} · {p.team}</span>
                  <span className="font-wide mt-2 text-xl leading-snug">{p.name}</span>
                  <span className="mt-2 text-[0.95rem] opacity-80">{p.outcome}</span>
                </Link>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section aria-labelledby="perks-h" className="border-t-2 border-ink py-16">
        <Container wide>
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="perks-h" className="font-display text-4xl sm:text-5xl">Free tools you can claim today</h2>
              <p className="mt-3 max-w-2xl text-lg text-muted">Student and startup programmes from GitHub, Microsoft, Google, AWS and more.</p>
            </div>
            <ButtonLink href="/resources#tools" variant="secondary">See all {perks.length}</ButtonLink>
          </div>
          <PerksCarousel perks={perks.filter((p) => p.featured)} />
        </Container>
      </section>

      {/* The CfE pathway: a real sequence, so it is numbered. */}
      <section aria-labelledby="journey-h" className="bg-accent py-16 text-white">
        <Container wide>
          <div className="space-y-10">
            <div className="flex flex-wrap items-end justify-between gap-6">
              <div>
                <h2 id="journey-h" className="font-display text-4xl sm:text-5xl">From first idea to spin-out</h2>
                <p className="mt-4 max-w-2xl text-lg text-[#d8eaed]">
                  The {cfe.fullName}&apos;s four pillars, with co-fndr connecting you to each step.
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
                  <p className="text-sm text-white/90">{pillar}</p>
                  <p className="mt-2 text-sm text-[#e6f1f3]">{body}</p>
                </li>
              ))}
            </ol>
            <p className="text-sm text-white/90">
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
              Professors in Practice, Entrepreneurs in Residence and partner firms, matched to a specific problem. Five areas:
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {Object.values(pillarLabels).map((l) => (
                <li key={l} className="rounded-full border-2 border-ink px-3 py-1 text-sm font-semibold">{l}</li>
              ))}
            </ul>
            <div className="mt-7 flex flex-wrap gap-3">
              <ButtonLink href="/offers">Free help on offer</ButtonLink>
              <ButtonLink href="/experts" variant="secondary">How expert help works</ButtonLink>
              <ButtonLink href="/give" variant="secondary">Give back</ButtonLink>
            </div>
          </div>
        </Container>
      </section>

      {/* Open to other universities: the infrastructure is shared. */}
      <section aria-labelledby="unis-h" className="py-16">
        <Container wide className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:items-center">
          <div>
            <p className="label text-accent">For universities</p>
            <h2 id="unis-h" className="font-display mt-2 text-4xl sm:text-5xl">Bring your programme. Keep your name on it.</h2>
            <p className="mt-4 text-lg text-muted">
              co-fndr runs on the University of Dundee&apos;s Centre for Entrepreneurship. Universities with their own
              centre, pillars or enterprise team plug in and their students get the whole network.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/universities">How partners plug in</ButtonLink>
              <ButtonLink href="/playbook" variant="secondary">Read the playbooks</ButtonLink>
              <ButtonLink href="/academics" variant="secondary">For module leaders</ButtonLink>
            </div>
          </div>
          <ul className="grid gap-px overflow-hidden rounded-lg border-2 border-ink bg-ink sm:grid-cols-2">
            {[
              ["Your courses for credit", "List your modules and founders link briefs to them."],
              ["Your events in What's on", "Masterclasses and competitions, under your name."],
              ["Your experts, shared", "Hours logged so you see what you give and get."],
              ["Your students, connected", "Co-founders and roles across every campus."],
            ].map(([t, d]) => (
              <li key={t} className="bg-surface p-5">
                <h3 className="font-wide text-lg">{t}</h3>
                <p className="mt-1 text-muted">{d}</p>
              </li>
            ))}
          </ul>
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
                Join {site.name}
              </Link>
              <Link href="/events" className="inline-flex min-h-11 items-center rounded-full border-2 border-white px-5 font-semibold hover:bg-white hover:text-on-jute">
                See what&apos;s on
              </Link>
            </div>
            <p className="mt-6 text-sm text-white/90">{site.name} is a partnership of universities, practitioners and funders.</p>
          </Container>
        </div>
      </section>
    </>
  );
}
