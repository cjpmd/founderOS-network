import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BriefCard, Tag, VentureMark } from "@/components/jobs/cards";
import { ButtonLink, Container } from "@/components/ui";
import { briefTypeLabels } from "@/lib/format";
import { publicBrief, publicBriefs } from "@/lib/public-data";

export async function generateMetadata({ params }: PageProps<"/projects/briefs/[id]">): Promise<Metadata> {
  const b = await publicBrief((await params).id);
  return b ? { title: `${b.title}: a brief from ${b.venture_name}`, description: b.problem } : {};
}

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

export default async function BriefPage({ params }: PageProps<"/projects/briefs/[id]">) {
  const { id } = await params;
  const b = await publicBrief(id);
  if (!b) notFound();
  const more = (await publicBriefs()).filter((x) => x.id !== b.id).slice(0, 4);
  return (
    <Container wide>
      <p className="text-sm"><Link href="/projects#briefs" className="font-semibold text-accent underline underline-offset-4">All open briefs</Link></p>
      <header className="mt-6 flex flex-wrap items-start gap-5 border-b-2 border-ink pb-8">
        <VentureMark name={b.venture_name} size="lg" />
        <div className="min-w-0 flex-1">
          <h1 className="font-display text-4xl sm:text-5xl">{b.title}</h1>
          <p className="mt-2 text-lg">A brief from {b.venture_name}{b.university ? `, ${b.university}` : ""}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <Tag strong>{briefTypeLabels[b.brief_type] ?? b.brief_type}</Tag>
            <Tag>{b.hours} hours</Tag>
            <Tag>{fmt(b.window_start)} to {fmt(b.window_end)}</Tag>
            <Tag>From level {b.min_level}</Tag>
          </div>
        </div>
      </header>
      <div className="grid gap-10 py-10 lg:grid-cols-[1fr_22rem]">
        <div className="max-w-2xl space-y-8">
          <section aria-labelledby="v-h">
            <h2 id="v-h" className="font-wide text-xl">About {b.venture_name}</h2>
            <p className="mt-2 text-lg">{b.venture_one_liner}</p>
          </section>
          <section aria-labelledby="p-h">
            <h2 id="p-h" className="font-wide text-xl">The problem</h2>
            <p className="prose mt-2 whitespace-pre-line">{b.problem}</p>
          </section>
          <section aria-labelledby="d-h">
            <h2 id="d-h" className="font-wide text-xl">What you&apos;d deliver</h2>
            <p className="prose mt-2 whitespace-pre-line">{b.deliverable}</p>
          </section>
          {b.skills.length ? (
            <section aria-labelledby="s-h">
              <h2 id="s-h" className="font-wide text-xl">Skills that help</h2>
              <ul className="mt-3 flex flex-wrap gap-1.5">{b.skills.map((s) => <li key={s}><Tag>{s}</Tag></li>)}</ul>
            </section>
          ) : null}
        </div>
        <aside aria-label="Take it on">
          <div className="rounded-lg border-2 border-ink bg-surface p-6 shadow-[6px_6px_0_0_var(--color-ink)] lg:sticky lg:top-6">
            <p className="font-wide text-lg">Want this for your module?</p>
            <p className="mt-2 text-muted">
              Briefs are taken on through a credit-bearing module. Ask your module leader, or sign in to see the briefs
              matched to your modules. You own what you create; the venture gets a free licence to use it.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <ButtonLink href="/app/projects">See briefs for my modules</ButtonLink>
              <ButtonLink href="/academics" variant="secondary">I&apos;m a module leader</ButtonLink>
            </div>
          </div>
        </aside>
      </div>
      {more.length ? (
        <section aria-labelledby="more-h" className="border-t-2 border-ink py-10">
          <h2 id="more-h" className="font-display text-3xl">More open briefs</h2>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">{more.map((x) => <BriefCard key={x.id} b={x} />)}</div>
        </section>
      ) : null}
    </Container>
  );
}
