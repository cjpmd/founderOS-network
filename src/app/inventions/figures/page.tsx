import type { Metadata } from "next";
import Link from "next/link";
import { ExampleInventions, InventionsSource } from "@/components/inventions";
import { PageHero } from "@/components/page-hero";
import { Container } from "@/components/ui";
import { inventionFields } from "@/config/inventions";
import { universities } from "@/config/universities";
import { inventionFigures, inventions, readFilters, searchInventions } from "@/lib/inventions";

export const metadata: Metadata = {
  title: "Inventions in figures",
  description: "How many inventions the network's universities have patented, by year, subject and university.",
};

export default async function InventionFiguresPage({ searchParams }: PageProps<"/inventions/figures">) {
  const { university } = readFilters(await searchParams);
  const f = inventionFigures(searchInventions(inventions, { q: "", university, field: "", status: "" }));
  const chip = (active: boolean) =>
    `inline-flex min-h-11 items-center rounded-full border-2 px-4 text-sm font-semibold ${active ? "border-ink bg-ink text-canvas" : "border-ink hover:bg-ink hover:text-canvas"}`;

  return (
    <>
      <PageHero
        tone="estuary"
        title="Inventions in figures"
        intro="What the network's universities have patented, by year, subject and university."
        above={<Link href="/inventions" className="underline">All inventions</Link>}
      />
      <Container wide className="py-12">
        <ExampleInventions />
        <nav aria-label="Filter by university" className="mt-8 flex flex-wrap gap-2">
          <Link href="/inventions/figures" className={chip(!university)} aria-current={!university ? "true" : undefined}>All universities</Link>
          {universities.map((u) => (
            <Link key={u.slug} href={`/inventions/figures?university=${u.slug}`} className={chip(university === u.slug)} aria-current={university === u.slug ? "true" : undefined}>{u.shortName}</Link>
          ))}
        </nav>

        <dl className="mt-10 grid gap-8 sm:grid-cols-3">
          {([["Inventions", f.total], ["Granted in at least one place", f.granted], ["Owned with someone else", f.shared]] as const).map(([label, n]) => (
            <div key={label} className="flex flex-col-reverse border-t-2 border-ink pt-3">
              <dt className="text-muted">{label}</dt>
              <dd className="font-display tabular text-5xl">{n}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-14 grid gap-12 lg:grid-cols-2">
          <Bars title="By year first filed" head="Year" rows={f.byYear} note="Patents are usually published about 18 months after they're first filed, so the last two years always look low." />
          <div className="space-y-12">
            <Bars title="By subject" head="Subject" rows={f.byField.map(([k, n]) => [inventionFields[k], n])} />
            {university ? null : (
              <Bars title="By university" head="University" rows={f.byUniversity} note="An invention owned by two universities counts for both, so these add up to more than the total." />
            )}
          </div>
        </div>
        <div className="mt-12"><InventionsSource /></div>
      </Container>
    </>
  );
}

/** A table that draws its own bars, so the numbers are there for everyone. */
function Bars({ title, head, rows, note }: { title: string; head: string; rows: [string, number][]; note?: string }) {
  const max = Math.max(1, ...rows.map(([, n]) => n));
  return (
    <section>
      <table className="w-full table-fixed border-collapse text-left">
        <caption className="font-display mb-4 text-left text-3xl">{title}</caption>
        <thead className="sr-only"><tr><th scope="col">{head}</th><th scope="col">Inventions</th></tr></thead>
        <tbody>
          {rows.map(([label, n]) => (
            <tr key={label} className="border-t border-line">
              <th scope="row" className="w-[42%] py-2 pr-4 text-[0.95rem] font-normal">{label}</th>
              <td className="py-2">
                <span className="flex items-center gap-3">
                  <svg aria-hidden="true" className="h-4 min-w-0 flex-1" preserveAspectRatio="none" viewBox="0 0 100 1">
                    <rect width={(n / max) * 100} height="1" className="fill-accent" />
                  </svg>
                  <span className="tabular w-10 text-right font-semibold">{n}</span>
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {note ? <p className="mt-3 text-sm text-muted">{note}</p> : null}
    </section>
  );
}
