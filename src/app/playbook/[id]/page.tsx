import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/page-hero";
import { ButtonLink, Container } from "@/components/ui";
import { playbookById, playbooks, playbookVersion } from "@/config/playbooks";
import { podById } from "@/config/pods";

export function generateStaticParams() {
  return playbooks.map((p) => ({ id: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/playbook/[id]">): Promise<Metadata> {
  const p = playbookById((await params).id);
  return p ? { title: `${p.name} playbook`, description: p.summary } : {};
}

export default async function PlaybookPage({ params }: PageProps<"/playbook/[id]">) {
  const p = playbookById((await params).id);
  if (!p) notFound();
  const pods = p.pods.flatMap((id) => {
    const pod = podById(id);
    return pod ? [pod] : [];
  });

  return (
    <>
      <PageHero
        tone="ink"
        size="md"
        title={`${p.name} playbook`}
        intro={p.summary}
        above={<Link href="/playbook" className="underline">All playbooks</Link>}
      />
      <Container wide className="py-12">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div>
            <h2 className="font-display text-3xl">Who it&apos;s for</h2>
            <p className="mt-2 text-lg">{p.who}</p>
            <h3 className="font-wide mt-6">To start</h3>
            <ul className="mt-2 space-y-1.5">
              {p.entry.map((e) => <li key={e} className="border-t border-line pt-1.5">{e}</li>)}
            </ul>

            <h2 className="font-display mt-10 text-3xl">Steps</h2>
            <ol className="mt-4 space-y-4">
              {p.steps.map((s, i) => (
                <li key={s.title} className="grid gap-x-6 gap-y-1 border-t-2 border-ink pt-3 sm:grid-cols-[11rem_1fr]">
                  <p className="label text-accent"><span className="tabular">{String(i + 1).padStart(2, "0")}</span> · {s.when}</p>
                  <div>
                    <h3 className="font-wide text-xl">{s.title}</h3>
                    <p className="mt-1 text-muted">{s.detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>

          <aside className="space-y-8">
            <section className="rounded-lg border-2 border-ink bg-surface p-5">
              <h2 className="font-wide text-xl">Pods that fit</h2>
              <ul className="mt-2 space-y-1.5">
                {pods.map((pod) => (
                  <li key={pod.id} className="border-t border-line pt-1.5">
                    <Link href={`/studio#${pod.id}`} className="underline">{pod.name}</Link>
                    <span className="block text-sm text-muted">{pod.weeks} · {pod.team}</span>
                  </li>
                ))}
              </ul>
            </section>
            <section className="rounded-lg border-2 border-ink bg-surface p-5">
              <h2 className="font-wide text-xl">What we measure</h2>
              <ul className="mt-2 space-y-1.5">
                {p.measures.map((m) => <li key={m} className="border-t border-line pt-1.5">{m}</li>)}
              </ul>
            </section>
            <section className="rounded-lg bg-estuary p-5 text-white">
              <h2 className="font-wide text-xl">At your university</h2>
              <p className="mt-2 text-[#d8eaed]">{p.partnerNotes}</p>
            </section>
            <p><strong>Next:</strong> {p.next}</p>
          </aside>
        </div>
        <div className="mt-12 flex flex-wrap items-center gap-4">
          <ButtonLink href="/start">Start here</ButtonLink>
          <p className="text-sm text-muted">Version {playbookVersion}.</p>
        </div>
      </Container>
    </>
  );
}
