import type { Metadata } from "next";
import Link from "next/link";
import { HeroLink, PageHero } from "@/components/page-hero";
import { ButtonLink, Container } from "@/components/ui";
import { offerFormatLabels, offerKinds, stageLabels, type OfferKind } from "@/config/give";
import { pillarLabels } from "@/lib/format";
import { publicOffers, type PublicOffer } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Free help from professionals",
  description: "Office hours, mentoring, masterclasses and pro bono work for founders, given free by professionals and firms, many of them alumni.",
};

function giverLine(o: PublicOffer) {
  const who = o.giver_name ? [o.giver_name, o.giver_title].filter(Boolean).join(", ") : null;
  const alum = o.alumni_of ? `${o.alumni_of} alumni${o.graduation_year ? `, ${o.graduation_year}` : ""}` : null;
  return [who, o.org_name ?? o.organisation, alum].filter(Boolean).join(" · ");
}

export default async function Offers({ searchParams }: PageProps<"/offers">) {
  const { kind, area } = await searchParams;
  const all = await publicOffers();
  const k = typeof kind === "string" && kind in offerKinds ? kind : "";
  const a = typeof area === "string" && area in pillarLabels ? area : "";
  const offers = all.filter((o) => (!k || o.kind === k) && (!a || o.pillar === a));
  const filterHref = (next: { kind?: string; area?: string }) => {
    const p = new URLSearchParams();
    const nk = next.kind ?? k;
    const na = next.area ?? a;
    if (nk) p.set("kind", nk);
    if (na) p.set("area", na);
    const s = p.toString();
    return `/offers${s ? `?${s}` : ""}#list`;
  };
  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border-2 px-4 text-sm font-semibold ${active ? "border-ink bg-ink text-canvas" : "border-ink hover:bg-ink hover:text-canvas"}`;

  return (
    <>
      <PageHero
        tone="accent"
        title="Free help from professionals"
        intro="Lawyers, accountants, founders and specialists, many of them alumni, giving their time free to founders in the network. Pick what you need and ask."
        actions={<>
          <HeroLink href="#list">See what&apos;s on offer</HeroLink>
          <HeroLink href="/give" variant="secondary">Offer your time</HeroLink>
        </>}
      />
      <Container wide className="py-12">
        <ol className="grid gap-8 md:grid-cols-4">
          {[
            ["Pick an offer", "Each one says what you get, how long it takes and who it's for."],
            ["Ask, with your question", "Say what you need in a few lines. Members of the network can ask."],
            ["The giver says yes", "Usually within a week. You then see each other's contact details and arrange a time."],
            ["Tell us how it went", "A minute of feedback helps us thank givers and keep quality high."],
          ].map(([t, d], i) => (
            <li key={t} className="border-t-2 border-ink pt-3">
              <p className="label text-accent tabular">{String(i + 1).padStart(2, "0")}</p>
              <h2 className="font-wide text-xl">{t}</h2>
              <p className="mt-1 text-muted">{d}</p>
            </li>
          ))}
        </ol>

        <section id="list" aria-labelledby="list-h" className="mt-14 scroll-mt-6">
          <h2 id="list-h" className="font-display text-4xl">On offer this term</h2>
          <nav aria-label="Filter by type" className="mt-5 flex flex-wrap gap-2">
            <Link href={filterHref({ kind: "" })} className={chip(!k)} aria-current={!k ? "true" : undefined}>All types</Link>
            {(Object.keys(offerKinds) as OfferKind[]).map((key) => (
              <Link key={key} href={filterHref({ kind: key })} className={chip(k === key)} aria-current={k === key ? "true" : undefined}>
                {offerKinds[key].plural}
              </Link>
            ))}
          </nav>
          <nav aria-label="Filter by area" className="mt-3 flex flex-wrap gap-2">
            <Link href={filterHref({ area: "" })} className={chip(!a)} aria-current={!a ? "true" : undefined}>All areas</Link>
            {Object.entries(pillarLabels).map(([key, label]) => (
              <Link key={key} href={filterHref({ area: key })} className={chip(a === key)} aria-current={a === key ? "true" : undefined}>{label}</Link>
            ))}
          </nav>

          {offers.length === 0 ? (
            <p className="mt-8 text-lg text-muted">
              Nothing matches yet. <Link href="/offers#list" className="text-accent underline">See everything</Link>, or{" "}
              <Link href="/app/support" className="text-accent underline">ask the Centre for Entrepreneurship</Link> to find someone.
            </p>
          ) : (
            <ul className="mt-8 grid gap-6 md:grid-cols-2">
              {offers.map((o) => (
                <li key={o.id} id={o.id} className="flex scroll-mt-6 flex-col rounded-lg border-2 border-ink bg-surface p-6">
                  <p className="label text-accent">{offerKinds[o.kind as OfferKind]?.label ?? o.kind} · {pillarLabels[o.pillar]}</p>
                  <h3 className="font-display mt-1 text-3xl">{o.title}</h3>
                  <p className="mt-1 font-semibold">{giverLine(o)}</p>
                  <p className="mt-3 text-muted">{o.description}</p>
                  <dl className="mt-4 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                    {o.session_length ? <><dt className="font-semibold">Time</dt><dd className="text-muted">{o.session_length}</dd></> : null}
                    <dt className="font-semibold">Where</dt>
                    <dd className="text-muted">{offerFormatLabels[o.format]}{o.location ? `, ${o.location}` : ""}</dd>
                    {o.stages.length ? <><dt className="font-semibold">Best for</dt><dd className="text-muted">{o.stages.map((s) => stageLabels[s]).join("; ")}</dd></> : null}
                    <dt className="font-semibold">Places</dt>
                    <dd className="text-muted">{o.places_left > 0 ? `${o.places_left} of ${o.places_per_term} left this term` : "Full this term"}</dd>
                  </dl>
                  <div className="mt-auto pt-5">
                    {o.places_left > 0
                      ? <ButtonLink href={`/app/offers/${o.id}`}>Ask for this</ButtonLink>
                      : <p className="text-sm text-muted">New places open each term.</p>}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <p className="mt-12 max-w-3xl text-sm text-muted">
          Givers volunteer their time and follow the <Link href="/give#code" className="underline">giver code</Link>: no selling,
          no backing ventures they advise, and confidentiality. Help is general guidance, not formal professional advice:
          for that, engage a professional on a paid basis.
        </p>
      </Container>
    </>
  );
}
