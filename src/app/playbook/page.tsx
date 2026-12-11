import type { Metadata } from "next";
import Link from "next/link";
import { HeroLink, PageHero } from "@/components/page-hero";
import { Container } from "@/components/ui";
import { playbooks, playbookVersion } from "@/config/playbooks";
import { cfe, site } from "@/config/site";

export const metadata: Metadata = {
  title: "Playbooks",
  description: `How ${site.name} runs each stage of the founder journey, written so any university can run it under its own name.`,
};

export default function PlaybookIndex() {
  return (
    <>
      <PageHero
        tone="estuary"
        title="Playbooks"
        intro={`How each stage of the founder journey runs, step by step. The ${cfe.name} runs the reference version. Partner universities run the same steps under their own names.`}
        actions={<>
          <HeroLink href="#list">Read the playbooks</HeroLink>
          <HeroLink href="/universities" variant="secondary">Run them at your university</HeroLink>
        </>}
      />
      <Container wide className="py-12">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            ["Same steps everywhere", "A founder gets the same quality of support at any university in the network, and can move between them."],
            ["Your name on it", "Keep your own programme names, dates and staff. Your ventures can use every pod and expert in the network."],
            ["Measured the same way", "Every playbook says what to count, so partners can compare results and improve together."],
          ].map(([t, d]) => (
            <div key={t} className="border-t-2 border-ink pt-3">
              <h2 className="font-wide text-xl">{t}</h2>
              <p className="mt-1 text-muted">{d}</p>
            </div>
          ))}
        </div>

        <ol id="list" className="mt-12 grid scroll-mt-6 gap-6 md:grid-cols-2">
          {playbooks.map((p, i) => (
            <li key={p.id} className="flex flex-col rounded-lg border-2 border-ink bg-surface p-6">
              <p className="label text-accent"><span className="tabular">{String(i + 1).padStart(2, "0")}</span> · {p.steps.length} steps</p>
              <h2 className="font-display mt-1 text-3xl">
                <Link href={`/playbook/${p.id}`} className="hover:underline">{p.name}</Link>
              </h2>
              <p className="mt-1 font-semibold">{p.who}</p>
              <p className="mt-2 text-muted">{p.summary}</p>
              <p className="mt-auto pt-4">
                <Link href={`/playbook/${p.id}`} className="font-semibold text-accent underline underline-offset-4">
                  Read the {p.name} playbook
                </Link>
              </p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted">Version {playbookVersion}. Suggest a change: {cfe.email}.</p>
      </Container>
    </>
  );
}
