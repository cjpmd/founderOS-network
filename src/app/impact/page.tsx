import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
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
  ["Prove it", "Year 1", "The first cohorts, the expert pool and Demo Day."],
  ["Partnership", "Years 1–2", "Dundee, Abertay and St Andrews share experts, referrals and a joint Demo Day."],
  ["A home", "Years 2–3", "A permanent space with co-working and residency for Scale ventures."],
  ["An independent hub", "Year 4 onwards", "A Tayside accelerator with its own brand, team and space: two batches a year."],
];

export default async function Impact() {
  const counters = await publicCounters();
  const shown = counterLabels.filter(([k]) => k in counters);
  return (
    <>
      <PageHero tone="ink"
        title="What we measure"
        intro="One measure matters most: ventures still trading 18 months on."
      />
      <Container wide className="pt-12">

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
        <h2 id="targets-h" className="font-display mb-6 text-3xl">Our targets</h2>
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


      <section aria-labelledby="road-h" className="mt-16 rounded-lg bg-estuary p-6 text-white sm:p-10">
        <h2 id="road-h" className="font-display text-3xl sm:text-4xl">Where we&apos;re heading</h2>
        <p className="mt-3 max-w-3xl text-white/90">Y Combinator started with eight companies. We&apos;re building Tayside&apos;s version.</p>
        <ol className="mt-8 grid gap-px overflow-hidden rounded-lg bg-white/15 md:grid-cols-4">
          {phases.map(([t, when, d], i) => (
            <li key={t} className="bg-estuary p-5">
              <p className="font-display text-3xl text-jute">{i + 1}</p>
              <h3 className="font-wide mt-2 text-lg">{t}</h3>
              <p className="text-sm text-[#9fb4ba]">{when}</p>
              <p className="mt-2 text-sm text-[#dbe5e8]">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <p className="mt-10">
        <Link href="/start" className="font-semibold text-accent underline underline-offset-4">Start here</Link>{" "}
        or read <Link href="/about" className="font-semibold text-accent underline underline-offset-4">about and governance</Link>.
      </p>
    </Container>
    </>
  );
}
