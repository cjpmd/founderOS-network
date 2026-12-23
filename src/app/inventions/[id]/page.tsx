import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ExampleInventions, InventionsSource } from "@/components/inventions";
import { PageHero } from "@/components/page-hero";
import { ButtonLink, Container } from "@/components/ui";
import { founderWanted } from "@/config/founder-wanted";
import { availabilityLabels, inventionFields, type Availability } from "@/config/inventions";
import { cfe } from "@/config/site";
import { formatDate } from "@/lib/format";
import { availabilityOf, filingUrl, inventionById, inventions, inventionsAreExamples, noteFor, officeName, universityNames } from "@/lib/inventions";

export function generateStaticParams() {
  return inventions.map((i) => ({ id: i.id }));
}

export async function generateMetadata({ params }: PageProps<"/inventions/[id]">): Promise<Metadata> {
  const i = inventionById((await params).id);
  if (!i) return {};
  return {
    title: i.title,
    description: (noteFor(i.id).summary ?? i.abstract).slice(0, 160),
    ...(inventionsAreExamples ? { robots: { index: false } } : {}),
  };
}

const availabilityText: Record<Availability, string> = {
  open: "The university has said it's open to a founder building on this. Terms are agreed with its own team, and you should take independent advice.",
  licensed: "Someone already has a licence. Ask if you have a different use in mind, as some licences cover one market only.",
  not_confirmed: "The university hasn't told us whether this is open to founders. A patent being listed here doesn't mean you can use it, so ask first.",
};

export default async function InventionPage({ params }: PageProps<"/inventions/[id]">) {
  const i = inventionById((await params).id);
  if (!i) notFound();
  const note = noteFor(i.id);
  const availability = availabilityOf(i.id);
  const role = founderWanted.find((f) => f.id === note.founderWantedId);

  return (
    <>
      <PageHero
        tone="estuary"
        size="md"
        title={i.title}
        intro={`${inventionFields[i.field]} · ${universityNames(i).join(" and ")}`}
        above={<Link href="/inventions" className="underline">All inventions</Link>}
      />
      <Container wide className="py-12">
        <ExampleInventions />
        <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="min-w-0">
            {note.summary ? (
              <section>
                <h2 className="font-display text-3xl">What it does</h2>
                <p className="mt-2 text-lg">{note.summary}</p>
              </section>
            ) : null}
            {note.uses?.length ? (
              <section className="mt-8">
                <h2 className="font-display text-3xl">What you could build</h2>
                <ul className="mt-3 space-y-1.5">
                  {note.uses.map((u) => <li key={u} className="border-t border-line pt-1.5">{u}</li>)}
                </ul>
              </section>
            ) : null}
            {i.abstract ? (
              <section className={note.summary ? "mt-8" : ""}>
                <h2 className="font-display text-3xl">From the patent</h2>
                <p className="mt-2 text-muted">{i.abstract}</p>
              </section>
            ) : null}

            <section className="mt-8">
              <h2 className="font-display text-3xl">Where it&apos;s filed</h2>
              <p className="mt-2 text-muted">First filed {formatDate(i.filed)}.</p>
              <table className="mt-4 w-full border-collapse text-left text-[0.95rem]">
                <caption className="sr-only">Filings for this invention</caption>
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-2 pr-3">Place</th>
                    <th scope="col" className="py-2 pr-3">Status</th>
                    <th scope="col" className="py-2">Number</th>
                  </tr>
                </thead>
                <tbody>
                  {i.filings.map((f) => {
                    const url = filingUrl(f);
                    return (
                      <tr key={f.number} className="border-b border-line align-top">
                        <th scope="row" className="py-2 pr-3 font-semibold">{officeName(f.office)}</th>
                        <td className="py-2 pr-3 text-muted">{f.granted ? "Granted" : "Application published"}{f.date ? `, ${formatDate(f.date)}` : ""}</td>
                        <td className="py-2 break-all">{url ? <a href={url} rel="noopener" className="text-accent underline">{f.number}</a> : f.number}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="mt-3 text-sm text-muted">Granted means it was granted on that date. It may have lapsed since if fees weren&apos;t paid.</p>
            </section>
          </div>

          <aside className="space-y-8">
            <section className="rounded-lg border-2 border-ink bg-surface p-5">
              <h2 className="font-wide text-xl">{availabilityLabels[availability]}</h2>
              <p className="mt-2 text-muted">{availabilityText[availability]}</p>
              <div className="mt-5 flex flex-col items-start gap-3">
                {role ? <ButtonLink href={`/founder-wanted#${role.id}`}>See the founder role</ButtonLink> : null}
                <ButtonLink href={cfe.contactFormUrl} variant={role ? "secondary" : "primary"}>Ask about this invention</ButtonLink>
              </div>
            </section>
            <section className="rounded-lg bg-estuary p-5 text-white">
              <h2 className="font-wide text-xl">Build a team around it</h2>
              <ul className="mt-3 space-y-2">
                <li><Link href="/co-founders" className="underline">Find a co-founder</Link></li>
                <li><Link href="/offers?area=legal_ip#list" className="underline">Get free help with legal and IP</Link></li>
                <li><Link href="/studio" className="underline">Test the market with a studio pod</Link></li>
              </ul>
            </section>
            <section>
              <h2 className="font-wide text-xl">Who owns it</h2>
              <ul className="mt-2 space-y-1.5">
                {[...universityNames(i), ...i.coOwners].map((o) => <li key={o} className="border-t border-line pt-1.5">{o}</li>)}
              </ul>
            </section>
          </aside>
        </div>
        <div className="mt-12"><InventionsSource /></div>
      </Container>
    </>
  );
}
