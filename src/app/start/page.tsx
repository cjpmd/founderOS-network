import type { Metadata } from "next";
import Link from "next/link";
import { EventRow } from "@/components/events/event-row";
import { Photo } from "@/components/photo";
import { ButtonLink, Container } from "@/components/ui";
import { photos } from "@/config/photos";
import { cfe } from "@/config/site";
import { placesLeft, upcomingEvents } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Start here",
  description: "From an idea to a company that's still trading at 18 months: Spark, Idea Surgery and the Centre for Entrepreneurship's cohort.",
};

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
  const events = (await upcomingEvents(30)).filter((e) => e.type === "open_session" || e.type === "idea_surgery").slice(0, 4);
  const left = await placesLeft(events);
  return (
    <>
      <section className="-mt-10 border-b-2 border-ink">
        <Container wide className="grid gap-10 py-12 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h1 className="font-display text-[clamp(2.5rem,6vw,4.5rem)]">Start here</h1>
            <p className="mt-5 max-w-xl text-xl text-ink/85">
              The {cfe.fullName} runs an 18-month programme of practical help: the legal, financial and operational
              work that keeps a new venture alive after the grant money runs out. The network is how you find it, and
              the people around it.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/events?type=open_session">Come to a Spark session</ButtonLink>
              <a href={`mailto:${cfe.email}?subject=${encodeURIComponent("Booking an Idea Surgery")}`} className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-5 font-semibold hover:bg-ink hover:text-canvas">
                Ask about an Idea Surgery
              </a>
            </div>
          </div>
          <Photo photo={photos.stickies} priority sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] rounded-lg" />
        </Container>
      </section>

      <section aria-labelledby="entry-h" className="py-14">
        <Container wide>
          <h2 id="entry-h" className="font-display text-4xl">Three ways in</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">Wherever you are, there&apos;s a place to start. Higher-value help is earned by showing you&apos;re ready.</p>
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
        </Container>
      </section>

      <section aria-labelledby="journey-h" className="border-y-2 border-ink bg-surface py-14">
        <Container wide>
          <h2 id="journey-h" className="font-display text-4xl">The founder journey</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">
            Every six weeks there&apos;s a check-in: your Service Map is updated and the Resource Navigator is reviewed.
            Design thinking runs through the build-and-validate stage.
          </p>
          <ol className="mt-8 grid gap-px overflow-hidden rounded-lg border-2 border-ink bg-ink md:grid-cols-5">
            {stages.map(([t, when, body], i) => (
              <li key={t} className="bg-surface p-5">
                <p className="font-display text-3xl text-accent">{i}</p>
                <h3 className="font-wide mt-2 text-lg">{t}</h3>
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
            <h2 id="cliff-h" className="font-display text-4xl">Why 18 months</h2>
            <p className="mt-4 text-lg">
              Most startup grant recipients fail within 12 months. Not because the idea was wrong, but because they
              weren&apos;t equipped to run a company. When the grant ends, the problems arrive together. The
              programme is designed to stop each one.
            </p>
            <p className="mt-4 text-muted">
              The target is 70% of ventures still trading at 18 months, against a national average of around 45%.{" "}
              <Link href="/impact" className="text-accent underline underline-offset-4">What we measure</Link>
            </p>
          </div>
          <div className="rounded-lg bg-estuary p-6 text-white">
            <h3 className="font-wide text-lg text-jute">Six ways ventures fail at 12 months</h3>
            <ul className="mt-4 divide-y divide-white/15">
              {failures.map((f) => <li key={f} className="py-2.5">{f}</li>)}
            </ul>
          </div>
        </Container>
      </section>

      <section aria-labelledby="not-h" className="bg-surface py-14">
        <Container wide className="grid gap-10 lg:grid-cols-2">
          <div>
            <h2 id="not-h" className="font-display text-4xl">What it isn&apos;t</h2>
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
            <h2 className="font-display text-4xl">Who it&apos;s for</h2>
            <p className="mt-4 text-lg">
              Founders coming through the universities&apos; entrepreneurship activity: VENTURE finalists, students on
              module projects, staff ventures and research commercialisation. Staff ventures with university IP start
              with Research and Innovation Services.
            </p>
            <p className="mt-4 text-muted">
              The programme is run by the {cfe.name}. Contact them at{" "}
              <a className="text-accent underline underline-offset-4" href={`mailto:${cfe.email}`}>{cfe.email}</a>.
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
              Spark sessions and Idea Surgeries are added each month. Email{" "}
              <a className="text-accent underline" href={`mailto:${cfe.email}`}>{cfe.email}</a> to ask about the next one.
            </p>
          )}
        </Container>
      </section>
    </>
  );
}
