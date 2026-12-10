import type { Metadata } from "next";
import Link from "next/link";
import { Container } from "@/components/ui";
import { HeroLink, PageHero } from "@/components/page-hero";
import { PerkLogo, PerksCarousel } from "@/components/perks";
import { perkGroups, perks } from "@/config/perks";
import { resourceGroups, stageLabels } from "@/config/resources";
import { cfe } from "@/config/site";

export const metadata: Metadata = {
  title: "Funding, tools and resources",
  description: "Free tools and cloud credits for students and startups, plus the grants, competitions and partners open to Tayside founders.",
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
      <PageHero
        tone="accent"
        title="Free tools, credits and funding"
        intro="Big tech gives students and startups a lot for free, and Scotland has grants most founders never claim. Here it is in one place."
        actions={<>
          <HeroLink href="#tools">Free tools</HeroLink>
          <HeroLink href="#funding" variant="secondary">Grants and partners</HeroLink>
        </>}
      />
      <Container wide className="pt-12">
        <PerksCarousel perks={perks.filter((p) => p.featured)} />

        <div id="tools" className="scroll-mt-6">
          {perkGroups.map((g) => (
            <section key={g.id} aria-labelledby={`p-${g.id}`} className="mt-14">
              <h2 id={`p-${g.id}`} className="font-display text-3xl sm:text-4xl">{g.title}</h2>
              <p className="mt-2 text-muted">{g.intro}</p>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {perks.filter((p) => p.for === g.id).map((p) => (
                  <li key={p.id} className="group relative flex flex-col overflow-hidden rounded-lg border-2 border-ink bg-surface">
                    <div className="flex h-24 items-center justify-center text-white" style={{ backgroundColor: p.color }}>
                      <PerkLogo p={p} className="size-11" />
                    </div>
                    <div className="flex flex-1 flex-col p-4">
                      <h3 className="font-wide leading-snug">
                        <a href={p.url} rel="noopener" target="_blank" className="after:absolute after:inset-0 group-hover:underline group-hover:underline-offset-4">
                          {p.name}<span className="sr-only"> (opens in a new tab)</span>
                        </a>
                      </h3>
                      <p className="mt-1 font-semibold text-accent">{p.value}</p>
                      <p className="mt-2 text-[0.95rem] text-muted">{p.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <section id="funding" aria-labelledby="funding-h" className="mt-16 scroll-mt-6 border-t-2 border-ink pt-12">
          <h2 id="funding-h" className="font-display text-4xl">Grants, competitions and partners</h2>
          <nav aria-label="Filter by stage" className="mt-6 flex flex-wrap items-center gap-2">
            <span className="mr-1 font-semibold">Where are you?</span>
            <Link href="/resources#funding" className={chip(!s)} aria-current={!s ? "page" : undefined}>Everything</Link>
            {Object.entries(stageLabels).map(([k, l]) => (
              <Link key={k} href={`/resources?stage=${k}#funding`} className={chip(s === k)} aria-current={s === k ? "page" : undefined}>{l}</Link>
            ))}
          </nav>
          <div className="mt-8 space-y-12">
            {resourceGroups.map((g) => {
              const items = g.items.filter((r) => !s || r.stage.includes(s));
              if (!items.length) return null;
              return (
                <section key={g.id} aria-labelledby={`r-${g.id}`}>
                  <h3 id={`r-${g.id}`} className="font-display text-3xl">{g.title}</h3>
                  <p className="mt-1 text-muted">{g.intro}</p>
                  <div className="mt-4 overflow-x-auto" tabIndex={0} role="region" aria-label={`${g.title} table`}>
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
        </section>

        <section className="mt-14 grid gap-6 rounded-lg border-2 border-ink bg-surface p-6 md:grid-cols-2">
          <div>
            <h2 className="font-wide text-xl">Not sure what applies to you?</h2>
            <p className="mt-2 text-muted">
              The CfE keeps a directory of more than 350 organisations across Scotland, by sector. Email{" "}
              <a className="text-accent underline underline-offset-4" href={`mailto:${cfe.email}`}>{cfe.email}</a>.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 md:justify-end">
            <a href={cfe.contactFormUrl} rel="noopener" className="inline-flex min-h-11 items-center rounded-full bg-accent px-5 font-semibold text-white hover:bg-ink">Contact the CfE<span className="sr-only"> (opens a Microsoft Form)</span></a>
            <Link href="/experts" className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-5 font-semibold hover:bg-ink hover:text-canvas">Ask an expert</Link>
          </div>
        </section>
        <p className="mt-6 text-sm text-muted">Offers change. Each name links to the provider&apos;s own page: check it before applying. Checked December 2026. Logos are trademarks of their owners and are shown only to identify each programme.</p>
      </Container>
    </>
  );
}
