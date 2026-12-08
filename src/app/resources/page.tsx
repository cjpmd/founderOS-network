import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { resourceGroups, stageLabels } from "@/config/resources";
import { cfe } from "@/config/site";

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
    <>
      <PageHero tone="accent"
        title="The Resource Map"
        intro="Most founders leave money on the table because nobody tells them it exists. Here's what Tayside founders can claim, from grants and competitions to free cloud credits."
      />
      <Container wide className="pt-12">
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
                        <th scope="row" className="font-wide py-3 pr-4 text-left">
                          <a href={r.url} rel="noopener" className="underline decoration-line decoration-2 underline-offset-4 hover:decoration-ink">
                            {r.name}<span className="sr-only"> (external site)</span>
                          </a>
                        </th>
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
            The CfE team can point you to the right place: email{" "}
            <a className="text-accent underline underline-offset-4" href={`mailto:${cfe.email}`}>{cfe.email}</a>. The Centre&apos;s legacy resource covers more than 350
            organisations across Scotland&apos;s ecosystem, by sector. A Resource Navigator review at regular
            check-ins is proposed in the operating model.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3 md:justify-end">
          <a href={cfe.contactFormUrl} rel="noopener" className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-white hover:bg-ink">Contact the CfE<span className="sr-only"> (opens a Microsoft Form)</span></a>
          <Link href="/experts" className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-5 font-semibold hover:bg-ink hover:text-canvas">How to ask an expert</Link>
        </div>
      </section>
      <p className="mt-6 text-sm text-muted">Amounts and rules change. Each name links to the programme&apos;s own website: check it before applying. Links checked December 2026.</p>
    </Container>
    </>
  );
}
