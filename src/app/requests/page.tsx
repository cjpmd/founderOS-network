import type { Metadata } from "next";
import Link from "next/link";
import { HeroLink, PageHero } from "@/components/page-hero";
import { ShareBar } from "@/components/share";
import { ButtonLink, Container } from "@/components/ui";
import { requestsSeason, startupRequests } from "@/config/requests";
import { cfe } from "@/config/site";
import { skillAreaLabels } from "@/lib/matching";

export const metadata: Metadata = {
  title: "Requests for Startups",
  description: `Tayside Requests for Startups, ${requestsSeason}: the ventures we'd love founders to build, based on what the region is already strong in.`,
};

export default function Requests() {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  return (
    <>
      <PageHero
        tone="ink"
        title="Requests for Startups"
        intro={`${requestsSeason}. Ventures we'd love to see built in Tayside, drawn from what the region already does best. Pick one, find a co-founder and start.`}
        actions={<>
          <HeroLink href="#list">See the requests</HeroLink>
          <HeroLink href="/app/profile#matching" variant="secondary">Find people for one</HeroLink>
          <HeroLink href="/founder-wanted" variant="secondary">Found a university venture</HeroLink>
        </>}
      />
      <Container wide className="py-12">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            ["Ideas, not limits", "Any good idea is welcome. These are starting points for people who want to build but haven't found the problem yet."],
            ["Built on local strengths", "Each request draws on research, industry or people already here, so you won't start from scratch."],
            ["Refreshed every term", `Written with researchers, clinicians and partner firms. Have a problem worth solving? Email ${cfe.email}.`],
          ].map(([t, d]) => (
            <div key={t} className="border-t-2 border-ink pt-3">
              <h2 className="font-wide text-xl">{t}</h2>
              <p className="mt-1 text-muted">{d}</p>
            </div>
          ))}
        </div>

        <ol id="list" className="mt-12 scroll-mt-6 space-y-6">
          {startupRequests.map((r, i) => (
            <li key={r.id} id={r.id} className="scroll-mt-6 rounded-lg border-2 border-ink bg-surface">
              <article className="grid gap-6 p-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                <div>
                  <p className="label text-accent">
                    <span className="tabular">{String(i + 1).padStart(2, "0")}</span> · {r.sector}
                  </p>
                  <h2 className="font-display mt-1 text-3xl sm:text-4xl">{r.title}</h2>
                  <p className="mt-3 text-lg">{r.pitch}</p>
                  <p className="mt-3 text-muted"><strong className="text-ink">Why Tayside:</strong> {r.whyHere}</p>
                </div>
                <div className="flex flex-col">
                  <h3 className="font-wide">What we&apos;d like to see</h3>
                  <ul className="mt-2 space-y-1.5">
                    {r.ideas.map((x) => <li key={x} className="border-t border-line pt-1.5">{x}</li>)}
                  </ul>
                  <p className="mt-4 text-sm text-muted">Teams usually need: {r.needs.map((n) => skillAreaLabels[n]).join(", ")}</p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <ButtonLink href={`/app/people?request=${r.id}`}>Find people for this</ButtonLink>
                    <ButtonLink href={cfe.contactFormUrl} variant="secondary">Tell the CfE you&apos;re on it</ButtonLink>
                  </div>
                  <ShareBar url={`${site}/requests#${r.id}`} title={`Tayside Request for Startups: ${r.title}`} kind="story" hint={false} className="mt-auto pt-5" />
                </div>
              </article>
            </li>
          ))}
        </ol>

        <section className="mt-14 grid gap-6 rounded-lg bg-estuary p-6 text-white md:grid-cols-[2fr_1fr] md:items-center">
          <div>
            <h2 className="font-display text-3xl">Got a problem worth a startup?</h2>
            <p className="mt-2 text-lg text-[#d8eaed]">
              Researchers, clinicians, businesses and public bodies can suggest a request for next term. Tell us the
              problem, who has it and why it matters here.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <a href={`mailto:${cfe.email}?subject=${encodeURIComponent("Request for Startups suggestion")}`} className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-on-jute hover:bg-white">Suggest a request</a>
          </div>
        </section>
        <p className="mt-6 text-sm text-muted">
          Inspired by Y Combinator&apos;s Requests for Startups. Already building something else? <Link href="/start" className="underline">Start here</Link>.
        </p>
      </Container>
    </>
  );
}
