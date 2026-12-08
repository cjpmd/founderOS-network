import type { Metadata } from "next";
import Link from "next/link";
import { Container, PageHeader } from "@/components/ui";
import { resourceGroups, stageLabels } from "@/config/resources";

export const metadata: Metadata = {
  title: "Funding and resources",
  description: "The Resource Map: grants, competitions, free credits and partners available to Tayside founders.",
};

function chip(active: boolean) {
  return `inline-flex min-h-10 items-center rounded-full border-2 px-3.5 text-sm font-semibold ${
    active ? "border-ink bg-ink text-canvas" : "border-line bg-surface hover:border-ink"
  }`;
}

export default async function Resources({ searchParams }: PageProps<"/resources">) {
  const { stage } = await searchParams;
  const s = typeof stage === "string" && stage in stageLabels ? (stage as keyof typeof stageLabels) : null;
  return (
    <Container wide>
      <PageHeader
        title="The Resource Map"
        intro="Most founders leave money on the table because nobody tells them it exists. Here's what Tayside founders can claim, from grants and competitions to free cloud credits."
      />
      <nav aria-label="Filter by stage" className="mb-8 flex flex-wrap items-center gap-2">
        <span className="mr-1 font-semibold">Where are you?</span>
        <Link href="/resources" className={chip(!s)} aria-current={!s ? "page" : undefined}>Everything</Link>
        {Object.entries(stageLabels).map(([k, l]) => (
          <Link key={k} href={`/resources?stage=${k}`} className={chip(s === k)} aria-current={s === k ? "page" : undefined}>{l}</Link>
        ))}
      </nav>
      <div className="space-y-14">
        {resourceGroups.map((g) => {
          const items = g.items.filter((r) => !s || r.stage.includes(s));
          if (!items.length) return null;
          return (
            <section key={g.id} aria-labelledby={`r-${g.id}`}>
              <h2 id={`r-${g.id}`} className="font-display text-3xl">{g.title}</h2>
              <p className="mt-2 text-muted">{g.intro}</p>
              <div className="mt-5 overflow-x-auto" tabIndex={0} role="region" aria-label={`${g.title} table`}>
                <table className="w-full min-w-[40rem] border-collapse text-left">
                  <thead>
                    <tr className="border-b-2 border-ink">
                      <th scope="col" className="w-1/4 py-2 pr-4">Programme</th>
                      <th scope="col" className="w-1/3 py-2 pr-4">What you get</th>
                      <th scope="col" className="py-2">Who it&apos;s for</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items.map((r) => (
                      <tr key={r.name} className="border-b border-line align-top">
                        <th scope="row" className="font-wide py-3 pr-4 text-left">{r.name}</th>
                        <td className="py-3 pr-4 font-semibold">{r.value}</td>
                        <td className="py-3 text-muted">{r.who}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          );
        })}
      </div>
      <section className="mt-14 grid gap-6 rounded-lg border-2 border-ink bg-surface p-6 md:grid-cols-2">
        <div>
          <h2 className="font-wide text-xl">Not sure what applies to you?</h2>
          <p className="mt-2 text-muted">
            Founders in the Centre for Entrepreneurship&apos;s cohort get a Resource Navigator review at every six-weekly
            check-in, so nothing they&apos;re eligible for goes unclaimed. The wider database covers more than 350
            organisations across the ecosystem.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 md:justify-end">
          <Link href="/start" className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-white hover:bg-[#164a54]">Start here</Link>
          <Link href="/experts" className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-5 font-semibold hover:bg-ink hover:text-canvas">How to ask an expert</Link>
        </div>
      </section>
      <p className="mt-6 text-sm text-muted">Amounts and rules change. Always check the programme&apos;s own website before applying.</p>
    </Container>
  );
}
