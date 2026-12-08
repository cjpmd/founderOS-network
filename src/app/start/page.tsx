import type { Metadata } from "next";
import Link from "next/link";
import { HeroA, HeroLink, PageHero } from "@/components/page-hero";
import { EventRow } from "@/components/events/event-row";
import { Container } from "@/components/ui";
import { photos } from "@/config/photos";
import { cfe, site } from "@/config/site";
import { Proposed, ProposedNote } from "@/components/proposed";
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
      "Eight Enterprise Development Programme modules, for credit or without credit through the audit route",
      "Early-evening masterclasses (5.00 to 6.30pm) and guest speakers",
      "Mentoring from Professors in Practice, Entrepreneurs in Residence and Industry Advisory Board members",
      "A certificated Enterprise Development Programme, linked to the Graduate Attributes",
      "Projects for credit: take on a real venture's brief as part of your course",
    ],
    href: "/projects#modules",
    cta: "See the modules",
    href2: "/projects#briefs",
    cta2: "Browse briefs",
  },
  {
    who: "I have an idea or a student venture",
    pillar: "Venture Creation and Acceleration",
    items: [
      "Competitions: VENTURE, the GSF Enterprise Challenge, Enactus and Scottish EDGE",
      "Find a co-founder, or post a paid role, an internship or a short task for students to pick up",
      "Mentoring, business planning, pitching and validation support",
      "Each year, a few high-potential ventures get more intensive support and investor readiness",
      "Signposting to Business Gateway Dundee, Techscaler, Innovate UK and Entrepreneurial Scotland",
    ],
    href: "/co-founders",
    cta: "Find a co-founder or post a role",
    href2: "/competitions",
    cta2: "See competitions",
  },
  {
    who: "I'm a researcher or staff member",
    pillar: "Research, Impact and Innovation, and the Spin-out Academy",
    items: [
      "Innovation Forums with industry and other disciplines, aiming at TRL 5 and above",
      "Routes into Knowledge Transfer Partnerships, Innovation Vouchers and Prosperity Partnerships",
      "Strategic support for spinouts: business models, new markets, supply chains",
      "Research and Innovation Services looks after university IP first",
      "Find a commercial co-founder or an expert from the University of Dundee and our partners",
    ],
    href: "/programmes",
    cta: "How pillars 3 and 4 work",
    href2: "/experts",
    cta2: "Ask an expert",
  },
  {
    who: "I run a growing business",
    pillar: "Business engagement",
    items: [
      "Projects for credit: students take on your brief as part of their course, earning credits and real experience for their CV while you get work done",
      "Help to Grow: Management, which has supported more than 50 Dundee and regional businesses",
      "Business breakfasts on innovation, leadership, sustainability and AI",
      "Talks and events with the IoD, CBI and CMI",
      "Placements, internships and Knowledge Transfer Partnerships",
    ],
    href: "/projects",
    cta: "Post a project for credit",
    href2: "/events?type=breakfast",
    cta2: "Business breakfasts",
  },
];

const pathway = [
  ["Learn", "Modules, masterclasses and mentoring in the Student Enterprise Lab."],
  ["Compete", "Test and refine the idea in a competition, with mentoring and feedback from industry."],
  ["Accelerate", "A small number of high-potential ventures each year get intensive business development, mentoring and investor readiness support."],
  ["Commercialise", "Ventures with significant potential move into Research, Impact and Innovation."],
  ["Spin out", "The Spin-out Academy helps them reach the next stage and prepare for large funding events."],
];

const entry = [
  {
    name: "Spark",
    who: "You have an idea, not yet a venture.",
    items: ["Monthly open sessions, no application needed", "Problem–solution fit workshops (Double Diamond: discover and define)", "Idea Clinic: 30 minutes one-to-one, bookable twice a term", "The Spark Kit: a self-guided resource pack"],
    next: "Leads into Foundation",
  },
  {
    name: "Foundation",
    who: "You have a formed idea or an early grant.",
    items: ["Idea Surgery, then a place in the cohort and your Service Map", "Help from all five expert areas, based on what you need", "A check-in with the coordinator every six weeks", "Resource Navigator: grants, credits and competitions", "Demo Day at the end of the programme"],
    next: "Months 0 to 18",
  },
  {
    name: "Scale",
    who: "You have a working product and first customers.",
    items: ["A written 90-day go-to-market plan", "Investor readiness: deck, cap table and pitch practice", "Support with your first commercial contract", "Hiring: job spec, process and employment contract", "A scale cohort of three or four ventures"],
    next: "Leads to the Tayside Investment Showcase",
  },
];

const stages = [
  ["Idea Surgery", "Weeks 1–2", "A 90-minute group session that produces a written needs assessment, a Service Map and your cohort place. It decides the right level and kind of support."],
  ["Foundations", "Months 1–3", "The most urgent structural gaps first: legal entity, IP protection, financial infrastructure, shareholder agreements and your first grant milestone plan."],
  ["Build and validate", "Months 3–9", "The most intensive period: first hire, grant reporting, customer discovery, financial model, the next funding application, brand and website."],
  ["Keep going", "Months 9–18", "Where unsupported ventures fail. Investor readiness, first commercial revenue, team consolidation and securing the next round before runway runs out."],
  ["Transition", "Month 18 and after", "Graduate and join the alumni network, extend for six months with milestones, or move on to Scottish Enterprise, Techscaler or EIE."],
];

const failures = [
  "No properly structured legal entity",
  "Intellectual property left unprotected",
  "Finances managed on a spreadsheet",
  "A first hire done on a handshake",
  "A grant renewal missed, with no milestone tracking",
  "No route from product to market",
];

export default async function Start() {
  const events = (await upcomingEvents(30)).filter((e) => ["masterclass", "competition", "open_session", "breakfast"].includes(e.type)).slice(0, 4);
  const left = await placesLeft(events);
  return (
    <>
      <PageHero
        tone="estuary"
        title="Start here"
        intro={<>Whether you want the skills, have an idea, hold research with commercial potential or run a growing business, the {cfe.fullName} has a place for you. {site.name} connects you to it, and to our partners at Abertay and St Andrews.</>}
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
                </div>
              </section>
            ))}
          </div>
        </Container>
      </section>

      <section aria-labelledby="path-h" className="border-y-2 border-ink bg-surface py-14">
        <Container wide>
          <h2 id="path-h" className="font-display text-4xl">From start-up to scale-up</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Everyone can take part in the first two steps. Support then becomes more intensive for the ventures with
            the most potential.
          </p>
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

      <section aria-labelledby="proposed-h" className="py-14">
        <Container wide>
          <h2 id="proposed-h" className="font-display text-4xl">A founder programme <Proposed /></h2>
          <p className="mt-3 max-w-3xl text-lg text-muted">
            The CfE operating model proposes a structured way to deliver the intensive support in step 3: practical
            professional services for founders over 18 months, built to get ventures past the point where grant money
            runs out.
          </p>
          <ProposedNote className="mt-2 text-muted" />
        </Container>
      </section>

      <section aria-labelledby="entry-h" className="pb-14">
        <Container wide>
          <h3 id="entry-h" className="font-display text-3xl">Three entry points <Proposed /></h3>
          <p className="mt-3 max-w-2xl text-lg text-muted">Higher-value help would be earned by showing you&apos;re ready.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {entry.map((e, i) => (
              <section key={e.name} className={`rounded-lg border-2 border-ink p-6 ${i === 1 ? "bg-accent text-white" : "bg-surface"}`}>
                <h4 className="font-display text-3xl">{e.name}</h4>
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
        </Container>
      </section>

      <section aria-labelledby="journey-h" className="border-y-2 border-ink bg-surface py-14">
        <Container wide>
          <h3 id="journey-h" className="font-display text-3xl">The 18-month founder journey <Proposed /></h3>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            With a check-in every six weeks to update your Service Map and review the Resource Navigator.
          </p>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-lg border-2 border-ink bg-ink md:grid-cols-5">
            {stages.map(([t, when, body], i) => (
              <li key={t} className="bg-surface p-5">
                <p className="font-display text-3xl text-accent">{i}</p>
                <h4 className="font-wide mt-2 text-lg">{t}</h4>
                <p className="text-sm font-semibold text-muted">{when}</p>
                <p className="mt-2 text-[0.95rem]">{body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </section>

      <section aria-labelledby="cliff-h" className="py-14">
        <Container wide className="grid gap-10 lg:grid-cols-2">
          <div>
            <h3 id="cliff-h" className="font-display text-3xl">Why 18 months <Proposed /></h3>
            <p className="mt-4 text-lg">
              Most startup grant recipients fail within 12 months. Not because the idea was wrong, but because they
              weren&apos;t equipped to run a company. When the grant ends, the problems arrive together. The
              programme is designed to stop each one.
            </p>
            <p className="mt-4 text-muted">
              The proposed target is 70% of ventures still trading at 18 months, against a national average of around 45%.{" "}
              <Link href="/impact" className="text-accent underline underline-offset-4">What we measure</Link>
            </p>
          </div>
          <div className="rounded-lg bg-estuary p-6 text-white">
            <h4 className="font-wide text-lg text-jute">Six ways ventures fail at 12 months</h4>
            <ul className="mt-4 divide-y divide-white/15">
              {failures.map((f) => <li key={f} className="py-2.5">{f}</li>)}
            </ul>
          </div>
        </Container>
      </section>

      <section aria-labelledby="not-h" className="bg-surface py-14">
        <Container wide className="grid gap-10 lg:grid-cols-2">
          <div>
            <h3 id="not-h" className="font-display text-3xl">What it wouldn&apos;t be <Proposed /></h3>
            <dl className="mt-6 divide-y divide-line border-y-2 border-ink">
              {[
                ["Not an incubator", "No residency or office space needed to start."],
                ["Not general mentoring", "Experts are matched to specific tasks."],
                ["Not a pitching course", "Pitch coaching comes from the School of Business."],
                ["Not competing with anyone", "Bell Street Ventures is a cross-referral partner from the start."],
              ].map(([t, d]) => (
                <div key={t} className="grid gap-1 py-3 sm:grid-cols-[12rem_1fr]">
                  <dt className="font-semibold">{t}</dt>
                  <dd className="text-muted">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div>
            <h2 className="font-display text-4xl">Who to talk to</h2>
            <p className="mt-4 text-lg">
              The CfE Lead is the central point of contact for students, staff, entrepreneurs and partners, and
              coordinates events across all four pillars. Staff ventures with university IP start with Research and
              Innovation Services.
            </p>
            <p className="mt-4 text-muted">
              Tell us about yourself and your idea on the{" "}
              <a className="text-accent underline underline-offset-4" href={cfe.contactFormUrl} rel="noopener">CfE contact form</a>, or
              email <a className="text-accent underline underline-offset-4" href={`mailto:${cfe.email}`}>{cfe.email}</a>.
            </p>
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
