import type { Metadata } from "next";
import Link from "next/link";
import { HeroLink, PageHero } from "@/components/page-hero";
import { ButtonLink, Container } from "@/components/ui";
import { cfe, site } from "@/config/site";
import { partnerGets, partnerGives, stackDoors, stackLayers } from "@/config/stack";

export const metadata: Metadata = {
  title: "The full stack",
  description: `Most founders get one slice of support. ${site.name} joins up talent, expertise, customers, infrastructure, capital and network, from first idea to spin-out.`,
};

export default function FullStack() {
  return (
    <>
      <PageHero
        tone="ink"
        title="Most founders get a slice. Here you get the full stack."
        intro={`Talent, expertise, customers, infrastructure, capital and network, joined up from first idea to spin-out. ${site.promise}`}
        actions={<>
          <HeroLink href="#layers">See the stack</HeroLink>
          <HeroLink href="#partners" variant="secondary">Partner with us</HeroLink>
        </>}
      />
      <Container wide className="py-12">
        <section aria-labelledby="why-h" className="grid gap-8 lg:grid-cols-[1fr_1.4fr]">
          <h2 id="why-h" className="font-display text-4xl">Why the full stack</h2>
          <div className="space-y-4 text-lg text-muted">
            <p>
              Money is rarely the hardest thing for a new venture to find. What&apos;s harder is everything around it: a
              co-founder with the skills you lack, a lawyer for one afternoon, a first customer willing to try what
              you&apos;ve built, and the right funding at the right stage.
            </p>
            <p>
              {site.name} brings those layers together in one place. The {cfe.fullName} runs the programme through its
              four pillars. {site.name} connects you to everything else: people on other campuses, professionals giving
              their time, partners with real problems, and funders who come to meet you.
            </p>
          </div>
        </section>

        <section id="layers" aria-labelledby="layers-h" className="mt-16 scroll-mt-6">
          <h2 id="layers-h" className="font-display text-4xl sm:text-5xl">Six layers, one network</h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {stackLayers.map((l, i) => (
              <li key={l.id} id={l.id} className="flex scroll-mt-6 flex-col rounded-lg border-2 border-ink bg-surface p-6">
                <p className="label text-accent tabular">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="font-display mt-1 text-3xl">{l.name}</h3>
                <p className="mt-2 text-lg">{l.line}</p>
                <ul className="mt-4 space-y-1.5">
                  {l.items.map((it) => <li key={it} className="border-t border-line pt-1.5 text-[0.95rem] text-muted">{it}</li>)}
                </ul>
                <p className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-5 text-[0.95rem] font-semibold">
                  {l.links.map(([href, label]) => (
                    <Link key={href} href={href} className="text-accent underline underline-offset-4">{label}</Link>
                  ))}
                </p>
              </li>
            ))}
          </ol>
        </section>

        <section aria-labelledby="doors-h" className="mt-16">
          <h2 id="doors-h" className="font-display text-4xl sm:text-5xl">Three ways in</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">Wherever a venture starts, it gets the same stack.</p>
          <ul className="mt-8 grid gap-6 md:grid-cols-3">
            {stackDoors.map((d) => (
              <li key={d.id} className="flex flex-col border-t-2 border-ink pt-4">
                <h3 className="font-wide text-2xl">{d.title}</h3>
                <p className="mt-2">{d.who}</p>
                <p className="mt-2 text-muted">{d.route}</p>
                <div className="mt-auto pt-5">
                  <ButtonLink href={d.href} variant="secondary">{d.cta}</ButtonLink>
                </div>
              </li>
            ))}
          </ul>
        </section>

        <section id="partners" aria-labelledby="partners-h" className="mt-16 scroll-mt-6 rounded-lg bg-estuary p-6 text-white sm:p-10">
          <p className="label text-jute">For organisations</p>
          <h2 id="partners-h" className="font-display mt-2 text-4xl sm:text-5xl">Become part of the stack</h2>
          <p className="mt-3 max-w-2xl text-lg text-[#d8eaed]">
            Companies, health and public-sector bodies, firms and alumni-led organisations make the stack work. Choose
            how you take part.
          </p>
          <div className="mt-8 grid gap-10 lg:grid-cols-[1.6fr_1fr]">
            <ul className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
              {partnerGives.map(([t, d]) => (
                <li key={t} className="border-t border-white/30 pt-3">
                  <h3 className="font-wide text-xl">{t}</h3>
                  <p className="mt-1 text-[#d8eaed]">{d}</p>
                </li>
              ))}
            </ul>
            <div className="rounded-lg bg-jute p-6 text-on-jute">
              <h3 className="font-display text-3xl">What you get</h3>
              <ul className="mt-3 space-y-2">
                {partnerGets.map((g) => <li key={g} className="border-t border-ink/20 pt-2">{g}</li>)}
              </ul>
              <div className="mt-6 flex flex-wrap gap-3">
                <a href={cfe.contactFormUrl} rel="noopener" className="inline-flex min-h-11 items-center rounded-full bg-ink px-5 font-semibold text-canvas hover:bg-white hover:text-ink">
                  Talk to the {cfe.name}
                </a>
                <Link href="/give" className="inline-flex min-h-11 items-center rounded-full border-2 border-ink px-5 font-semibold hover:bg-ink hover:text-canvas">
                  Give your time
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section aria-labelledby="unis-h" className="mt-16 grid gap-6 md:grid-cols-[2fr_1fr] md:items-center">
          <div>
            <h2 id="unis-h" className="font-display text-3xl">Another university? Plug in your programme.</h2>
            <p className="mt-2 text-lg text-muted">
              Keep your own centre, pillars and name. Your founders get the full stack, and the network gets your people.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <ButtonLink href="/universities">For universities</ButtonLink>
            <ButtonLink href="/programmes" variant="secondary">The four pillars</ButtonLink>
          </div>
        </section>
      </Container>
    </>
  );
}
