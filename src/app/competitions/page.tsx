import type { Metadata } from "next";
import Link from "next/link";
import { HeroLink, PageHero } from "@/components/page-hero";
import { Tag } from "@/components/jobs/cards";
import { Container } from "@/components/ui";
import { checks, competitions, type Competition } from "@/config/competitions";
import { photos } from "@/config/photos";
import { cfe } from "@/config/site";

export const metadata: Metadata = {
  title: "Competitions",
  description: "Pitch competitions and challenges checked by the University of Dundee Centre for Entrepreneurship.",
};

function CompetitionCard({ c }: { c: Competition }) {
  return (
    <article aria-labelledby={`c-${c.name}`} className="rounded-lg border-2 border-line bg-surface">
      {c.example ? (
        <p role="note" className="border-b-2 border-line bg-jute-soft px-5 py-3 text-[0.95rem]">
          <strong>Example listing.</strong> This shows how competitions will appear here. It isn&apos;t a recommendation,
          and the CfE hasn&apos;t endorsed it.
        </p>
      ) : null}
      <div className="grid gap-8 p-5 sm:p-7 lg:grid-cols-[1.3fr_1fr]">
        <div>
          <div className="flex flex-wrap gap-1.5">
            {c.example ? <Tag strong>Example</Tag> : null}
            <Tag>{c.cost}</Tag>
          </div>
          <h3 id={`c-${c.name}`} className="font-display mt-3 text-3xl">{c.name}</h3>
          <p className="mt-1 text-muted">Run by {c.organiser}</p>
          <p className="mt-4 text-lg">{c.summary}</p>

          <h4 className="font-wide mt-6 text-lg">Who can enter</h4>
          <p className="mt-1">{c.whoCanEnter}</p>

          <h4 className="font-wide mt-6 text-lg">What you submit</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5">{c.whatYouSubmit.map((w) => <li key={w}>{w}</li>)}</ul>

          <h4 className="font-wide mt-6 text-lg">Prizes</h4>
          <p className="mt-1">{c.prizes}</p>

          <h4 className="font-wide mt-6 text-lg">Before you enter</h4>
          <ul className="mt-1 list-disc space-y-1 pl-5">{c.beforeYouEnter.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
        <div>
          <h4 className="font-wide text-lg">Key dates</h4>
          <ol className="mt-3 border-t border-line">
            {c.dates.map(([when, what]) => (
              <li key={when} className="grid grid-cols-[9rem_1fr] gap-3 border-b border-line py-2.5">
                <span className="tabular font-semibold">{when}</span>
                <span>{what}</span>
              </li>
            ))}
          </ol>
          <a href={c.url} rel="noopener" className="mt-6 inline-flex min-h-11 items-center rounded-full bg-ink px-5 font-semibold text-canvas hover:bg-accent">
            Read the rules and enter<span className="sr-only"> on the organiser&apos;s website: {c.name}</span>
          </a>
          <p className="mt-3 text-sm text-muted">Details from the organiser&apos;s page, checked {c.checked}. Follow the link for the latest.</p>
        </div>
      </div>
    </article>
  );
}

export default function Competitions() {
  return (
    <>
      <PageHero
        tone="sky"
        title="Competitions worth entering."
        intro="Pitch your idea for prizes, mentoring and a stage. We only list competitions we've checked: free to enter, you keep your idea, and clear about what happens to your data."
        photo={photos.podium}
        actions={<>
          <HeroLink href="#open">See what&apos;s open</HeroLink>
          <HeroLink href="/events?type=competition" variant="secondary">Our own competitions</HeroLink>
        </>}
      />
      <Container wide className="pt-12">
        <section id="open" aria-labelledby="open-h" className="scroll-mt-6">
          <h2 id="open-h" className="font-display text-4xl">Open now</h2>
          <div className="mt-6 space-y-8">{competitions.map((c) => <CompetitionCard key={c.name} c={c} />)}</div>
        </section>

        <section aria-labelledby="checks-h" className="mt-16 grid gap-8 border-t-2 border-ink pt-10 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <h2 id="checks-h" className="font-display text-4xl">How we choose</h2>
            <p className="mt-3 text-lg text-muted">
              Lots of competitions target students. We&apos;re careful about which ones we put in front of you. Before a
              competition appears here, the {cfe.name} checks that it&apos;s:
            </p>
          </div>
          <ul className="grid gap-3 sm:grid-cols-2">
            {checks.map((c) => (
              <li key={c} className="border-t border-line pt-3">{c}</li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="own-h" className="mt-16 rounded-lg bg-mist p-6 sm:p-8">
          <h2 id="own-h" className="font-display text-3xl">Our own competitions, and Scotland&apos;s</h2>
          <p className="mt-3 max-w-3xl">
            The CfE&apos;s competitions, such as VENTURE and the GSF Enterprise Challenge, are in{" "}
            <Link href="/events?type=competition" className="text-accent underline underline-offset-4">What&apos;s on</Link>.
            National competitions like Scottish EDGE and Converge are in the{" "}
            <Link href="/resources" className="text-accent underline underline-offset-4">Resource Map</Link>.
          </p>
          <p className="mt-3 max-w-3xl">
            Know a competition we should look at, or have a question about one? Email{" "}
            <a href={`mailto:${cfe.email}`} className="text-accent underline underline-offset-4">{cfe.email}</a>.
          </p>
        </section>
      </Container>
    </>
  );
}
