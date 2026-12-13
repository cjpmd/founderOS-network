import type { Metadata } from "next";
import Link from "next/link";
import { HeroA, HeroLink, PageHero } from "@/components/page-hero";
import { EventRow } from "@/components/events/event-row";
import { Container } from "@/components/ui";
import { photos } from "@/config/photos";
import { cfe, site } from "@/config/site";
import { placesLeft, upcomingEvents } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Start here",
  description: "Where to start with an idea, a student venture, research or a growing business: the Centre for Entrepreneurship's four pillars and the network.",
};

const ways = [
  {
    who: "I want the skills",
    pillar: "Student Enterprise Lab",
    items: [
      "Eight courses for credit, or audit them for free",
      "Masterclasses and the Business Seminar Series",
      "Mentoring from Professors in Practice and Entrepreneurs in Residence",
      "Projects for credit on real venture briefs",
    ],
    href: "/projects#courses",
    cta: "Courses for credit",
    href2: "/projects#briefs",
    cta2: "Browse briefs",
  },
  {
    who: "I have an idea or a student venture",
    pillar: "Venture Creation and Acceleration",
    items: [
      "Spark open sessions and an Idea Surgery to plan your next steps",
      "Competitions: VENTURE, GSF, Enactus and Scottish EDGE",
      "Co-founders, paid roles and students working for credit",
      "Studio pods: customer discovery, financial models, prototypes and more",
      "Free office hours and mentoring from alumni and firms",
      "Free tools and credits from GitHub, Microsoft, Google and AWS",
    ],
    href: "/co-founders",
    cta: "Find a co-founder or post a role",
    href2: "/competitions",
    cta2: "See competitions",
    href3: "/studio",
    cta3: "See what we build",
  },
  {
    who: "I'm a researcher or staff member",
    pillar: "Research, Impact and Innovation, and the Spin-out Academy",
    items: [
      "Innovation Forums with industry and other disciplines",
      "Routes into KTPs, Innovation Vouchers and Prosperity Partnerships",
      "Spin-out Academy: business models, markets, supply chains",
      "A commercial co-founder or expert from across the network",
    ],
    href: "/programmes",
    cta: "How pillars 3 and 4 work",
    href2: "/experts",
    cta2: "Ask an expert",
    href3: "/founder-wanted",
    cta3: "Find a founder for your research",
  },
  {
    who: "I run a growing business",
    pillar: "Business engagement",
    items: [
      "Students work on your brief for credit",
      "Help to Grow: Management (50+ businesses supported)",
      "Business breakfasts and talks with the IoD, CBI and CMI",
      "Placements, internships and KTPs",
    ],
    href: "/projects",
    cta: "Post a project for credit",
    href2: "/events?type=breakfast",
    cta2: "Business breakfasts",
    href3: "/give",
    cta3: "Give your team's time",
  },
];

const pathway = [
  ["Learn", "Courses, masterclasses and mentoring."],
  ["Compete", "Test the idea in a competition, with industry feedback."],
  ["Accelerate", "Intensive support for the most promising ventures."],
  ["Commercialise", "Research, Impact and Innovation."],
  ["Spin out", "The Spin-out Academy and large funding events."],
];

const entry = [
  {
    name: "Spark",
    who: "You have an idea.",
    items: ["Monthly open sessions, no application", "Idea Clinic: 30 minutes one-to-one", "Problem–solution workshops"],
    next: "Leads into Foundation",
  },
  {
    name: "Foundation",
    who: "You have a formed idea or an early grant.",
    items: ["Idea Surgery, then your cohort place and Service Map", "Help from all five expert areas", "A check-in every six weeks, then Demo Day"],
    next: "Up to 18 months",
  },
  {
    name: "Scale",
    who: "You have a product and first customers.",
    items: ["A 90-day go-to-market plan", "Investor readiness and your first contract", "Hiring your first team"],
    next: "Leads to the Tayside Investment Showcase",
  },
];

export default async function Start() {
  const events = (await upcomingEvents(30)).filter((e) => ["masterclass", "competition", "open_session", "breakfast"].includes(e.type)).slice(0, 4);
  const left = await placesLeft(events);
  return (
    <>
      <PageHero
        tone="estuary"
        title="Start here"
        intro={<>Skills, an idea, research or a growing business: the {cfe.fullName} has a way in. {site.name} connects you to it.</>}
        photo={photos.team}
        actions={<>
          <HeroLink href="#ways">Find your way in</HeroLink>
          <HeroA href={cfe.contactFormUrl} rel="noopener" variant="secondary">
            Contact the CfE<span className="sr-only"> (opens a Microsoft Form)</span>
          </HeroA>
        </>}
      />

      <section id="ways" aria-labelledby="ways-h" className="scroll-mt-6 py-14">
        <Container wide>
          <h2 id="ways-h" className="font-display text-4xl">Four ways in</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">Pick the one that sounds most like you. You can move between them.</p>
          <div className="mt-8 grid auto-rows-fr gap-6 md:grid-cols-2">
            {ways.map((w, i) => (
              <section key={w.who} className={`flex flex-col rounded-lg border-2 border-ink p-6 ${i === 1 ? "bg-accent text-white" : "bg-surface"}`}>
                <h3 className="font-display text-3xl">{w.who}</h3>
                <p className={`mt-1 font-semibold ${i === 1 ? "text-white" : "text-accent"}`}>{w.pillar}</p>
                <ul className="mt-4 flex-1 space-y-2">
                  {w.items.map((t) => <li key={t} className={`border-t pt-2 ${i === 1 ? "border-white/25" : "border-line"}`}>{t}</li>)}
                </ul>
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link href={w.href} className={`inline-flex min-h-11 items-center rounded-full px-5 font-semibold ${i === 1 ? "bg-jute text-on-jute hover:bg-white" : "bg-ink text-canvas hover:bg-accent"}`}>
                    {w.cta}
                  </Link>
                  <Link href={w.href2} className={`inline-flex min-h-11 items-center rounded-full border-2 px-5 font-semibold ${i === 1 ? "border-white hover:bg-white hover:text-on-jute" : "border-ink hover:bg-ink hover:text-canvas"}`}>
                    {w.cta2}
                  </Link>
                  {"href3" in w && w.href3 ? (
                    <Link href={w.href3} className={`inline-flex min-h-11 items-center rounded-full border-2 px-5 font-semibold ${i === 1 ? "border-white hover:bg-white hover:text-on-jute" : "border-ink hover:bg-ink hover:text-canvas"}`}>
                      {w.cta3}
                    </Link>
                  ) : null}
                </div>
              </section>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="path-h" className="border-y-2 border-ink bg-surface py-14">
        <Container wide>
          <h2 id="path-h" className="font-display text-4xl">From start-up to scale-up</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">Everyone can take the first two steps.</p>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-lg border-2 border-ink bg-ink md:grid-cols-5">
            {pathway.map(([t, d], i) => (
              <li key={t} className="bg-surface p-5">
                <p className="font-display text-3xl text-accent">{i + 1}</p>
                <h3 className="font-wide mt-2 text-xl">{t}</h3>
                <p className="mt-2 text-[0.95rem]">{d}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="entry-h" className="py-14">
        <Container wide>
          <h2 id="entry-h" className="font-display text-4xl">The founder programme</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Practical help over up to 18 months, built to get ventures past the point where grant money runs out.
            Three ways in.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {entry.map((e, i) => (
              <section key={e.name} className={`rounded-lg border-2 border-ink p-6 ${i === 1 ? "bg-accent text-white" : "bg-surface"}`}>
                <h3 className="font-display text-3xl">{e.name}</h3>
                <p className={`mt-2 font-semibold ${i === 1 ? "text-white" : "text-accent"}`}>{e.who}</p>
                <ul className="mt-4 space-y-2">
                  {e.items.map((t) => (
                    <li key={t} className={`border-t pt-2 ${i === 1 ? "border-white/25" : "border-line"}`}>{t}</li>
                  ))}
                </ul>
                <p className={`mt-4 text-sm ${i === 1 ? "text-[#d8eaed]" : "text-muted"}`}>{e.next}</p>
              </section>
            ))}
          </div>
          <div className="mt-10 grid gap-6 rounded-lg bg-estuary p-6 text-white md:grid-cols-[2fr_1fr] md:items-center">
            <p className="text-lg">
              The CfE Lead is your first point of contact. Staff ventures with university IP start with Research and
              Innovation Services.
            </p>
            <div className="flex flex-wrap gap-3 md:justify-end">
              <a href={cfe.contactFormUrl} rel="noopener" className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-on-jute hover:bg-white">Tell us about your idea<span className="sr-only"> (opens a Microsoft Form)</span></a>
              <a href={`mailto:${cfe.email}`} className="inline-flex min-h-11 items-center rounded-full border-2 border-white px-5 font-semibold hover:bg-white hover:text-on-jute">Email the CfE</a>
            </div>
          </div>
        </Container>
      </section>

      <section aria-labelledby="next-h" className="py-14">
        <Container wide>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="next-h" className="font-display text-4xl">Your first step</h2>
            <Link href="/events" className="font-semibold text-accent underline underline-offset-4">Everything that&apos;s on</Link>
          </div>
          {events.length ? (
            <div className="mt-6 grid gap-x-10 lg:grid-cols-2">{events.map((e) => <EventRow key={e.id} e={e} placesLeft={left[e.id]} />)}</div>
          ) : (
            <p className="mt-4 text-muted">
              Masterclasses, competitions and breakfasts are added through the year.{" "}
              email <a className="text-accent underline" href={`mailto:${cfe.email}`}>{cfe.email}</a> to ask about the next one.
            </p>
          )}
        </Container>
      </section>
    </>
  );
}
