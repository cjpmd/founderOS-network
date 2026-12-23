import type { Metadata } from "next";
import Link from "next/link";
import { ExampleInventions, InventionsSource } from "@/components/inventions";
import { HeroLink, PageHero } from "@/components/page-hero";
import { Button, Container, inputClass } from "@/components/ui";
import { availabilityLabels, inventionFields } from "@/config/inventions";
import { universities } from "@/config/universities";
import { availabilityOf, inventions, isGranted, noteFor, PAGE_SIZE, readFilters, searchInventions, universityNames } from "@/lib/inventions";

export const metadata: Metadata = {
  title: "University inventions",
  description: "Search patents from the network's universities, and find one to build a company around.",
};

const steps: [string, string][] = [
  ["Search", "Look by subject, university or keyword. Each entry is one invention, even if it was filed in several countries."],
  ["See if it fits", "Read what it does, who owns it and whether the university is open to a founder using it."],
  ["Find your people", "Look for a co-founder on another campus, and get free help with IP and licensing."],
  ["Talk to the university", "Ask about a licence or a spinout. The university's own team agrees the terms with you."],
];

export default async function InventionsPage({ searchParams }: PageProps<"/inventions">) {
  const params = await searchParams;
  const filters = readFilters(params);
  const results = searchInventions(inventions, filters);
  const pages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const page = Math.min(pages, Math.max(1, Math.floor(Number(params.page)) || 1));
  const shown = results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const filtered = Object.values(filters).some(Boolean);
  const pageHref = (n: number) => {
    const p = new URLSearchParams(Object.entries(filters).filter(([, v]) => v));
    if (n > 1) p.set("page", String(n));
    const s = p.toString();
    return `/inventions${s ? `?${s}` : ""}#list`;
  };

  return (
    <>
      <PageHero
        tone="estuary"
        title="University inventions"
        intro="Patents from Dundee, Abertay and St Andrews in one place. Find one worth building on, then find the people to build it with."
        actions={<>
          <HeroLink href="#list">Search inventions</HeroLink>
          <HeroLink href="/founder-wanted" variant="secondary">See founder roles</HeroLink>
          <HeroLink href="/inventions/figures" variant="secondary">See the figures</HeroLink>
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

        <section id="list" aria-labelledby="list-h" className="mt-14 scroll-mt-6">
          <h2 id="list-h" className="font-display text-4xl">Search inventions</h2>
          <div className="mt-5"><ExampleInventions /></div>
          <form action="/inventions#list" className="mt-6 grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr_auto]">
            <div className="space-y-1.5 sm:col-span-2 lg:col-span-1">
              <label htmlFor="q" className="block text-sm font-semibold">Keyword or patent number</label>
              <input id="q" name="q" type="search" maxLength={100} defaultValue={filters.q} className={`${inputClass} h-12`} />
            </div>
            <Select id="university" label="University" value={filters.university} all="All universities" options={universities.map((u) => [u.slug, u.name])} />
            <Select id="field" label="Subject" value={filters.field} all="All subjects" options={Object.entries(inventionFields)} />
            <Select id="status" label="Status" value={filters.status} all="Any status" options={[["open", "Open to founders"], ["granted", "Granted"], ["pending", "Not granted"]]} />
            <Button type="submit">Search</Button>
          </form>

          <p className="mt-6 text-muted" role="status">
            {results.length} {results.length === 1 ? "invention" : "inventions"}{pages > 1 ? `, page ${page} of ${pages}` : ""}.
            {filtered ? <> <Link href="/inventions#list" className="text-accent underline">Clear search</Link></> : null}
          </p>

          {shown.length === 0 ? (
            <p className="mt-6 text-lg text-muted">
              Nothing matches. Try fewer words, or see the <Link href="/requests" className="text-accent underline">Requests for Startups</Link> for ideas.
            </p>
          ) : (
            <ul className="mt-4 grid gap-6 md:grid-cols-2">
              {shown.map((i) => {
                const note = noteFor(i.id);
                const text = note.summary ?? i.abstract;
                return (
                  <li key={i.id} className="flex flex-col rounded-lg border-2 border-ink bg-surface p-6">
                    <p className="label text-accent">{inventionFields[i.field]}</p>
                    <h3 className="font-display mt-1 text-3xl break-words">
                      <Link href={`/inventions/${i.id}`} className="hover:underline">{i.title}</Link>
                    </h3>
                    <p className="mt-1 font-semibold">{universityNames(i).join(" and ")}</p>
                    <p className="mt-3 text-muted">{text.length > 240 ? `${text.slice(0, 240).replace(/\s+\S*$/, "")}…` : text}</p>
                    <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
                      <dt className="font-semibold">First filed</dt><dd className="text-muted">{i.filed.slice(0, 4)}</dd>
                      <dt className="font-semibold">Patent</dt><dd className="text-muted">{isGranted(i) ? "Granted in at least one place" : "Application published, not granted"}</dd>
                      <dt className="font-semibold">For founders</dt><dd className="text-muted">{availabilityLabels[availabilityOf(i.id)]}</dd>
                    </dl>
                    {note.founderWantedId ? (
                      <p className="mt-auto pt-5"><Link href={`/founder-wanted#${note.founderWantedId}`} className="font-semibold text-accent underline underline-offset-4">Founder wanted: see the role</Link></p>
                    ) : null}
                  </li>
                );
              })}
            </ul>
          )}

          {pages > 1 ? (
            <nav aria-label="Pages of results" className="mt-8 flex gap-6 font-semibold">
              {page > 1 ? <Link href={pageHref(page - 1)} className="text-accent underline">Previous</Link> : null}
              {page < pages ? <Link href={pageHref(page + 1)} className="text-accent underline">Next</Link> : null}
            </nav>
          ) : null}
        </section>
        <div className="mt-12"><InventionsSource /></div>
      </Container>
    </>
  );
}

function Select({ id, label, value, all, options }: { id: string; label: string; value: string; all: string; options: [string, string][] }) {
  return (
    <div className="min-w-0 space-y-1.5">
      <label htmlFor={id} className="block text-sm font-semibold">{label}</label>
      <select id={id} name={id} defaultValue={value} className={`${inputClass} h-12`}>
        <option value="">{all}</option>
        {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
      </select>
    </div>
  );
}
