import type { Metadata } from "next";
import Link from "next/link";
import { HeroLink, PageHero } from "@/components/page-hero";
import { ButtonLink, Container } from "@/components/ui";
import { founderWanted } from "@/config/founder-wanted";
import { requestById } from "@/config/requests";
import { cfe } from "@/config/site";
import { inventionForListing } from "@/lib/inventions";
import { skillAreaLabels } from "@/lib/matching";

export const metadata: Metadata = {
  title: "Founder wanted",
  description: "University research and staff ventures that have the technology and need a founder to build the company.",
};

const steps: [string, string][] = [
  ["Apply", "Tell us which venture and why you. Students, graduates and staff from any university in the network can apply."],
  ["Meet the team", "Shortlisted people sign a confidentiality agreement, see the full picture and meet the researchers."],
  ["Try it for a month", "Work together on a two-to-four-week trial sprint before anyone commits."],
  ["Decide together", "Carry on and set up the company with Research and Innovation Services, or stop with no hard feelings."],
];

export default function FounderWantedPage() {
  const anyExample = founderWanted.some((f) => f.example);
  return (
    <>
      <PageHero
        tone="sky"
        title="Founder wanted"
        intro="Some of the best ideas in Tayside already exist: in labs, studios and departments. They need someone to build the company. That could be you."
        actions={<>
          <HeroLink href="#list">See the ventures</HeroLink>
          <HeroLink href="/app/profile#matching" variant="secondary">Set up your founder profile</HeroLink>
          <HeroLink href="/inventions" variant="secondary">Search university inventions</HeroLink>
        </>}
      />
      <Container wide className="py-12">
        <ol className="grid gap-8 md:grid-cols-4">
          {steps.map(([t, d], i) => (
            <li key={t} className="border-t-2 border-ink pt-3">
              <p className="label text-accent tabular">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="font-wide text-xl">{t}</h2>
              <p className="mt-1 text-muted">{d}</p>
            </li>
          ))}
        </ol>

        {anyExample ? (
          <p className="mt-12 rounded-lg border-2 border-ink bg-jute p-4 font-semibold text-on-jute">
            Example listings: these ventures are fictional and show how the page will work. Real listings appear once
            Research and Innovation Services has approved them.
          </p>
        ) : null}

        <ul id="list" className="mt-6 scroll-mt-6 space-y-6">
          {founderWanted.map((f) => {
            const request = f.requestId ? requestById(f.requestId) : undefined;
            const invention = inventionForListing(f.id);
            return (
              <li key={f.id} id={f.id} className="scroll-mt-6 rounded-lg border-2 border-ink bg-surface">
                <article className="grid gap-6 p-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
                  <div>
                    <p className="label text-accent">{f.field} · {f.university}{f.example ? " · Example" : ""}</p>
                    <h2 className="font-display mt-1 text-3xl sm:text-4xl">{f.title}</h2>
                    <p className="mt-3 text-lg">{f.pitch}</p>
                    <dl className="mt-4 grid gap-x-4 gap-y-1 sm:grid-cols-[auto_1fr]">
                      <dt className="font-semibold">Role</dt><dd className="text-muted">{f.role}</dd>
                      <dt className="font-semibold">Where it is</dt><dd className="text-muted">{f.stage}</dd>
                      <dt className="font-semibold">IP</dt><dd className="text-muted">{f.ip}</dd>
                      <dt className="font-semibold">You bring</dt><dd className="text-muted">{f.needs.map((n) => skillAreaLabels[n]).join(", ")}</dd>
                    </dl>
                  </div>
                  <div className="flex flex-col">
                    <h3 className="font-wide">What you&apos;d do</h3>
                    <ul className="mt-2 space-y-1.5">
                      {f.whatYoudDo.map((x) => <li key={x} className="border-t border-line pt-1.5">{x}</li>)}
                    </ul>
                    <h3 className="font-wide mt-4">What you get</h3>
                    <ul className="mt-2 space-y-1.5">
                      {f.whatYouGet.map((x) => <li key={x} className="border-t border-line pt-1.5">{x}</li>)}
                    </ul>
                    {request ? (
                      <p className="mt-4 text-sm text-muted">
                        Part of the request <Link href={`/requests#${request.id}`} className="underline">{request.title}</Link>.
                      </p>
                    ) : null}
                    <div className="mt-auto flex flex-wrap gap-3 pt-5">
                      <ButtonLink href={cfe.contactFormUrl}>Apply to found this</ButtonLink>
                      {invention ? <ButtonLink href={`/inventions/${invention.id}`} variant="secondary">See the patent</ButtonLink> : null}
                    </div>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>

        <section className="mt-14 grid gap-8 md:grid-cols-2">
          <div className="border-t-2 border-ink pt-3">
            <h2 className="font-wide text-xl">Researchers and staff: list your venture</h2>
            <p className="mt-1 text-muted">
              Got technology that needs a founder? Talk to Research and Innovation Services and the {cfe.name}. We
              agree a short public summary with you, and nothing confidential goes on the site.
            </p>
            <a href={`mailto:${cfe.email}?subject=${encodeURIComponent("Founder wanted listing")}`} className="mt-3 inline-block font-semibold text-accent underline underline-offset-4">Ask about a listing</a>
          </div>
          <div className="border-t-2 border-ink pt-3">
            <h2 className="font-wide text-xl">Equity and terms</h2>
            <p className="mt-1 text-muted">
              Founder equity and the licence are agreed between the founder, the research team and the University,
              with independent advice. {cfe.name} staff can explain the process but don&apos;t advise either side.
              See <Link href="/co-founder-agreements" className="underline">co-founder agreements</Link>.
            </p>
          </div>
        </section>
      </Container>
    </>
  );
}
