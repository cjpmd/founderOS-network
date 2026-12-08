import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { Proposed, ProposedNote } from "@/components/proposed";
import { publicCounters } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "What we measure",
  description: "One measure that matters: ventures still trading at 18 months. Our targets, live figures and the road to a Tayside accelerator.",
};

const targets = [
  ["70%", "of ventures still trading at 18 months", "The national average is around 45%."],
  ["6–8", "ventures in the cohort at any time in year one", "Moving through the programme together."],
  ["15–25", "active experts across all five areas", "From the universities, firms, alumni and Entrepreneurs in Residence."],
  ["40+", "founder Net Promoter Score", "Measured across expert sessions."],
];

const counterLabels: [string, string][] = [
  ["universities", "member universities"],
  ["members", "members"],
  ["ventures", "ventures"],
  ["experts", "approved experts"],
  ["expert_hours", "expert hours given"],
  ["placements_completed", "placements for credit completed"],
  ["upcoming_events", "events coming up"],
];

const phases = [
  ["Prove the model", "Year 1", "A university-embedded programme with no new budget. The first cohort of 6–8 ventures and an expert pool of 15–25. Demo Day. The evidence base for everything after."],
  ["Build the partnership", "Years 1–2", "A formal partnership between Dundee, Abertay and St Andrews, with a shared expert pool, cross-referral and a joint Demo Day. Matched funding from Scottish Enterprise and the Tay Cities Deal, and a funded coordinator."],
  ["A physical home", "Years 2–3", "A permanent space with co-working, meeting rooms and residency for Scale-stage ventures, through UKRI or Scottish Government capital."],
  ["Equity participation", "Years 3–4", "A small stake (3–5%) in Scale-stage ventures in return for the intensive support package, so the programme does well when founders do. This would need a fund vehicle and FCA registration first."],
  ["An independent hub", "Years 4–5 and after", "A Tayside accelerator with its own brand, team, fund and space. Two batches a year across 20–30 ventures, and an alumni network of 200 or more founders."],
];

const quarters = [
  ["Setup", "Secure the mandate. Identify a coordinator. Recruit the first 12 experts. Develop the Idea Surgery format, Service Map template and Resource Map. Draft the Legal Collaborative proposal for two local law firms."],
  ["Launch", "Idea Surgeries with VENTURE finalists. A first cohort of four to six ventures. First expert sessions, the Resource Navigator and six-weekly check-ins."],
  ["Build", "Grow the expert pool past 20 and the cohort to six to eight. Open referral routes through module leaders and Research and Innovation Services. Formalise the Legal Collaborative and the Bell Street Ventures cross-referral. The first Spark sessions."],
  ["Review", "The first advisory review and Demo Day. A pilot report on survival, funding secured and the value of resource navigation, as the case for year two."],
];

export default async function Impact() {
  const counters = await publicCounters();
  const shown = counterLabels.filter(([k]) => k in counters);
  return (
    <>
      <PageHero tone="ink"
        title="What we measure"
        intro="What the network counts today, and the targets proposed for the Centre for Entrepreneurship's founder programme."
      />
      <Container wide className="pt-12">
      <ProposedNote className="-mt-4 mb-8 text-muted" />

      {shown.length ? (
        <section aria-labelledby="live-h" className="mb-14">
          <h2 id="live-h" className="font-display text-3xl">The network today</h2>
          <p className="mt-2 text-muted">Live from the network. Numbers from 1 to 4 show as &ldquo;fewer than 5&rdquo; so no one can be identified.</p>
          <dl className="mt-6 grid gap-6 sm:grid-cols-3 lg:grid-cols-7">
            {shown.map(([k, l]) => (
              <div key={k} className="flex flex-col border-t-2 border-ink pt-3">
                <dt className="order-2 mt-1 text-sm text-muted">{l}</dt>
                <dd className="font-display tabular order-1 text-4xl">
                  {counters[k] == null ? <><span aria-hidden="true">&lt;5</span><span className="sr-only">fewer than 5</span></> : counters[k]}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <section aria-labelledby="targets-h">
        <h2 id="targets-h" className="font-display mb-2 text-3xl">Proposed targets <Proposed /></h2>
        <p className="mb-6 max-w-3xl text-muted">
          The CfE operating model proposes one primary measure, set before any cohort starts: the share of ventures
          still trading at 18 months.
        </p>
        <dl className="grid gap-px overflow-hidden rounded-lg border-2 border-ink bg-ink sm:grid-cols-2 lg:grid-cols-4">
          {targets.map(([n, l, d], i) => (
            <div key={l} className={i === 0 ? "bg-jute p-6 text-on-jute" : "bg-surface p-6"}>
              <dt className="font-wide text-lg leading-snug">{l}</dt>
              <dd className="font-display tabular mt-2 text-6xl">{n}</dd>
              <dd className={`mt-2 text-sm ${i === 0 ? "" : "text-muted"}`}>{d}</dd>
            </div>
          ))}
        </dl>
      </section>


      <section aria-labelledby="year-h" className="mt-16">
        <h2 id="year-h" className="font-display text-3xl">A year-one pilot, quarter by quarter <Proposed /></h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-4">
          {quarters.map(([t, d], i) => (
            <li key={t} className="border-t-2 border-ink pt-3">
              <p className="text-sm font-semibold text-accent">Quarter {i + 1}</p>
              <h3 className="font-wide text-xl">{t}</h3>
              <p className="mt-2 text-[0.95rem] text-muted">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 max-w-3xl">
          A 70% survival rate, with the investment secured and jobs created in Tayside, is the case to Scottish
          Enterprise, the Tay Cities Deal and UKRI for a funded Tayside Innovation Hub.
        </p>
      </section>

      <section aria-labelledby="road-h" className="mt-16 rounded-lg bg-estuary p-6 text-white sm:p-10">
        <h2 id="road-h" className="font-display text-3xl sm:text-4xl">Building Tayside&apos;s Y Combinator <Proposed /></h2>
        <p className="mt-3 max-w-3xl text-white/90">
          Y Combinator started in 2005 with eight companies in one batch, funded by its founders. Within five years it
          had produced Dropbox, Airbnb and Stripe. The question isn&apos;t whether Tayside can build something like it,
          but what it takes to get there.
        </p>
        <ol className="mt-8 grid gap-px overflow-hidden rounded-lg bg-white/15 md:grid-cols-5">
          {phases.map(([t, when, d], i) => (
            <li key={t} className="bg-estuary p-5">
              <p className="font-display text-3xl text-jute">{i + 1}</p>
              <h3 className="font-wide mt-2 text-lg">{t}</h3>
              <p className="text-sm text-[#9fb4ba]">{when}</p>
              <p className="mt-2 text-sm text-[#dbe5e8]">{d}</p>
            </li>
          ))}
        </ol>
        <p className="mt-8 text-white/90">
          Success at phase 5: 200 or more ventures supported, 500 or more jobs in Tayside, the University of Dundee and its partners under one
          brand, and &ldquo;Tay-backed&rdquo; as a signal people recognise.
        </p>
      </section>

      <p className="mt-10">
        <Link href="/start" className="font-semibold text-accent underline underline-offset-4">Start here</Link>{" "}
        or read <Link href="/about" className="font-semibold text-accent underline underline-offset-4">about and governance</Link>.
      </p>
    </Container>
    </>
  );
}
