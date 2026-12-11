import type { Metadata } from "next";
import Link from "next/link";
import { HeroLink, PageHero } from "@/components/page-hero";
import { ButtonLink, Container } from "@/components/ui";
import { courseByCode } from "@/config/courses";
import { pods } from "@/config/pods";
import { cfe, site } from "@/config/site";
import { skillAreaLabels } from "@/lib/matching";

export const metadata: Metadata = {
  title: "What we build",
  description: `Fixed-scope packages of supervised student work for ventures: customer discovery, financial models, prototypes and more. ${site.promise}`,
};

const steps: [string, string][] = [
  ["Pick a pod", "Choose the package that fits where your venture is. Not sure? An Idea Surgery will point you to the right one."],
  ["We scope it with you", "A short call to agree the questions, the deliverables and what you'll provide. The scope is fixed before anyone starts."],
  ["We staff it", "Students who need the work for credit, or paid through the roles board, with a named supervisor from the network."],
  ["You get the work", "A handover at the end. Everything is built on your own accounts, so you can keep using it."],
];

export default function Studio() {
  return (
    <>
      <PageHero
        tone="accent"
        title="What we build"
        intro={`${site.promise} Fixed packages of supervised student work for ventures, with a known scope, length and team. Free for ventures in the network.`}
        actions={<>
          <HeroLink href="#pods">See the pods</HeroLink>
          <HeroLink href="/app/briefs/new" variant="secondary">Request a pod</HeroLink>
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

        <ul id="pods" className="mt-14 grid scroll-mt-6 gap-6 md:grid-cols-2">
          {pods.map((p) => (
            <li key={p.id} id={p.id} className="flex scroll-mt-6 flex-col rounded-lg border-2 border-ink bg-surface p-6">
              <p className="label text-accent">{p.weeks} · {p.team}</p>
              <h2 className="font-display mt-1 text-3xl">{p.name}</h2>
              <p className="mt-2 text-lg">{p.outcome}</p>
              <h3 className="font-wide mt-4">You get</h3>
              <ul className="mt-1 space-y-1.5">
                {p.deliverables.map((d) => <li key={d} className="border-t border-line pt-1.5">{d}</li>)}
              </ul>
              <dl className="mt-4 grid gap-x-4 gap-y-1 text-sm sm:grid-cols-[auto_1fr]">
                <dt className="font-semibold">Supervised by</dt><dd className="text-muted">{p.supervisor}</dd>
                <dt className="font-semibold">Skills</dt><dd className="text-muted">{p.skillAreas.map((s) => skillAreaLabels[s]).join(", ")}</dd>
                <dt className="font-semibold">Counts towards</dt>
                <dd className="text-muted">
                  {p.courseCodes.map((c, i) => {
                    const course = courseByCode(c);
                    return (
                      <span key={c}>
                        {i ? ", " : ""}
                        <Link href="/projects#courses" className="underline">{course ? `${course.title} (${c})` : c}</Link>
                      </span>
                    );
                  })}
                </dd>
                <dt className="font-semibold">Good for</dt><dd className="text-muted">{p.goodFor}</dd>
              </dl>
              <div className="mt-auto pt-5">
                <ButtonLink href={`/app/briefs/new?pod=${p.id}`} variant="secondary">Request this pod</ButtonLink>
              </div>
            </li>
          ))}
        </ul>

        <section className="mt-14 grid gap-8 md:grid-cols-3">
          <div className="border-t-2 border-ink pt-3">
            <h2 className="font-wide text-xl">Who pays</h2>
            <p className="mt-1 text-muted">
              Pods are free for student, staff and graduate ventures in the network. Startups and spinouts from
              outside the network can ask for a quote, which covers supervision and running costs.
            </p>
          </div>
          <div className="border-t-2 border-ink pt-3">
            <h2 className="font-wide text-xl">How students take part</h2>
            <p className="mt-1 text-muted">
              Students do pod work for credit, approved and marked by their module leader, or in a paid role. Never
              unpaid work for a paying client. See <Link href="/projects" className="underline">projects for credit</Link>.
            </p>
          </div>
          <div className="border-t-2 border-ink pt-3">
            <h2 className="font-wide text-xl">Who owns the work</h2>
            <p className="mt-1 text-muted">
              By default the student owns what they make and the venture gets a free licence to use it. Anything
              else is agreed in writing before work starts, through the learning agreement each placement signs.
            </p>
          </div>
        </section>

        <section className="mt-14 grid gap-6 rounded-lg bg-estuary p-6 text-white md:grid-cols-[2fr_1fr] md:items-center">
          <div>
            <h2 className="font-display text-3xl">Need something that isn&apos;t here?</h2>
            <p className="mt-2 text-lg text-[#d8eaed]">
              Write your own brief, or tell the {cfe.name} what you need and we&apos;ll see whether a pod can be built around it.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 md:justify-end">
            <a href={cfe.contactFormUrl} className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-on-jute hover:bg-white">Contact the CfE</a>
          </div>
        </section>
      </Container>
    </>
  );
}
