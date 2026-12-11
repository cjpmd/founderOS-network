import type { Metadata } from "next";
import Link from "next/link";
import { HeroLink, PageHero } from "@/components/page-hero";
import { BriefCard } from "@/components/jobs/cards";
import { CourseCard } from "@/components/courses";
import { ButtonLink, Container } from "@/components/ui";
import { courses } from "@/config/courses";
import { photos } from "@/config/photos";
import { publicBriefs, publicModules } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Projects for credit",
  description: "Real startup briefs that count towards your degree, and the courses for credit open to every University of Dundee student.",
};

const assessment: Record<string, string> = {
  report: "Report", consultancy: "Consultancy", design_output: "Design work", reflective_log: "Reflective log", software: "Software", other: "Other",
};

const steps = [
  ["Pick a course", "Take one of the courses below for credit, or check whether your own module takes venture briefs."],
  ["Pick a brief", "Each brief shows which courses it counts towards and how."],
  ["Do the work, earn the credit", "Your module leader approves the placement and marks it. You keep a credential and work to show."],
] as const;

export default async function Projects() {
  const [briefs, modules] = await Promise.all([publicBriefs(), publicModules()]);
  return (
    <>
      <PageHero
        tone="accent"
        title="Real startup work. Real credit."
        intro="Work on a real venture's problem as part of your degree. Your module leader approves it and marks it."
        photo={photos.stickies}
        actions={<>
          <HeroLink href="#briefs">See open briefs</HeroLink>
          <HeroLink href="#courses" variant="secondary">Courses for credit</HeroLink>
          <HeroLink href="/studio" variant="secondary">Studio pods</HeroLink>
        </>}
      />

      <Container wide>
        <ol className="grid gap-6 py-12 md:grid-cols-3" aria-label="How it works">
          {steps.map(([t, d], i) => (
            <li key={t} className="border-t-2 border-ink pt-3">
              <p className="font-display text-4xl text-accent">{i + 1}</p>
              <h2 className="font-wide mt-1 text-xl">{t}</h2>
              <p className="mt-1 text-muted">{d}</p>
            </li>
          ))}
        </ol>

        <section id="briefs" aria-labelledby="briefs-h" className="scroll-mt-6 border-t-2 border-ink py-12">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="briefs-h" className="font-display text-4xl">Open briefs</h2>
            <ButtonLink href="/app/briefs/new" variant="secondary">Post a brief</ButtonLink>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {briefs.length ? briefs.map((b) => <BriefCard key={b.id} b={b} />) : (
              <p className="text-lg text-muted lg:col-span-2">New briefs arrive at the start of each semester. Members see every brief that fits their course.</p>
            )}
          </div>
        </section>

        <section id="courses" aria-labelledby="courses-h" className="scroll-mt-6 border-t-2 border-ink py-12">
          <h2 id="courses-h" className="font-display text-4xl">Courses for credit</h2>
          <p className="mt-3 max-w-3xl text-lg text-muted">
            The School of Business Enterprise Development Programme. Open to every University of Dundee student: take
            one for credit on your programme, or join without credit through the audit route.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {courses.map((c) => <li key={c.code} className="flex"><CourseCard c={c} /></li>)}
          </ul>
          <p className="mt-6 max-w-3xl">
            Courses, masterclasses, mentoring and competitions all count towards a <strong>certificated Enterprise
            Development Programme</strong> alongside your degree.{" "}
            <Link href="/credentials" className="text-accent underline underline-offset-4">How credentials work</Link>
          </p>
        </section>

        {modules.length ? (
          <section aria-labelledby="taking-h" className="border-t-2 border-ink py-12">
            <h2 id="taking-h" className="font-display text-3xl">Other modules taking briefs this term</h2>
            <div className="mt-6 overflow-x-auto" tabIndex={0} role="region" aria-label="Modules taking briefs">
              <table className="w-full min-w-[48rem] border-collapse text-left">
                <thead>
                  <tr className="border-b-2 border-ink">
                    <th scope="col" className="py-2 pr-4">Module</th>
                    <th scope="col" className="py-2 pr-4">University</th>
                    <th scope="col" className="py-2 pr-4">Credits</th>
                    <th scope="col" className="py-2 pr-4">Hours</th>
                    <th scope="col" className="py-2 pr-4">Assessed by</th>
                    <th scope="col" className="py-2">Places</th>
                  </tr>
                </thead>
                <tbody>
                  {modules.map((m) => (
                    <tr key={m.id} className="border-b border-line align-top">
                      <th scope="row" className="py-3 pr-4 text-left font-normal">
                        <span className="font-wide block">{m.title}</span>
                        <span className="text-sm text-muted">{m.code}, {m.level}, {m.semester}{m.allow_cross_university ? ". Open to other universities" : ""}</span>
                      </th>
                      <td className="py-3 pr-4">{m.university}</td>
                      <td className="tabular py-3 pr-4">{m.credits}</td>
                      <td className="tabular py-3 pr-4">{m.student_hours}</td>
                      <td className="py-3 pr-4">{assessment[m.assessment_type] ?? m.assessment_type}</td>
                      <td className="tabular py-3">{m.places}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        ) : null}
      </Container>

      <section aria-labelledby="who-h" className="border-y-2 border-ink bg-surface py-12">
        <Container wide>
          <h2 id="who-h" className="sr-only">For each person</h2>
          <div className="grid gap-10 md:grid-cols-3">
            {[
              ["Students", ["Real problems, inside your course's rules", "You own what you make", "Claim a credential at the end"], "/join", "Join with your university email"],
              ["Founders", ["Post one bounded piece of work", "Link it to the courses it suits", "Up to two placements at a time"], "/app/briefs/new", "Post a brief"],
              ["Module leaders", ["Approve every match", "Mark the work as normal", "Export an applied-learning register"], "/academics", "For module leaders"],
            ].map(([who, items, href, cta]) => (
              <div key={who as string}>
                <h3 className="font-display text-3xl">{who}</h3>
                <ul className="mt-3 space-y-1.5">{(items as string[]).map((t) => <li key={t}>{t}</li>)}</ul>
                <div className="mt-4"><ButtonLink href={href as string} variant="secondary">{cta}</ButtonLink></div>
              </div>
            ))}
          </div>
          <p className="mt-8 text-sm text-muted">
            Assessed work is unpaid and limited to the course&apos;s hours. Extra work goes through the{" "}
            <Link href="/co-founders#roles" className="underline">roles board</Link> as a paid role.
          </p>
        </Container>
      </section>
    </>
  );
}
