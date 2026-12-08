import type { Metadata } from "next";
import Link from "next/link";
import { BriefCard, Tag } from "@/components/jobs/cards";
import { Photo } from "@/components/photo";
import { ButtonLink, Container } from "@/components/ui";
import { edpModules } from "@/config/edp-modules";
import { photos } from "@/config/photos";
import { publicBriefs, publicModules } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Projects for credit",
  description: "Real startup briefs for students on credit-bearing modules, and the Enterprise Development Programme modules open to every student.",
};

const assessment: Record<string, string> = {
  report: "Report", consultancy: "Consultancy", design_output: "Design work", reflective_log: "Reflective log", software: "Software", other: "Other",
};

export default async function Projects() {
  const [briefs, modules] = await Promise.all([publicBriefs(), publicModules()]);
  return (
    <>
      <section className="-mt-10 border-b-2 border-ink bg-accent text-white">
        <Container wide className="grid gap-10 py-14 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h1 className="font-display text-[clamp(2.5rem,6vw,4.75rem)]">Real startup work. Real credit.</h1>
            <p className="mt-5 max-w-xl text-xl text-[#dceef1]">
              Take on a brief from a real venture as part of your course. Your module leader approves the placement and
              does the marking. You leave with work to show and a credential for your CV.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#briefs" className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-on-jute hover:bg-white">
                See open briefs
              </Link>
              <Link href="#modules" className="inline-flex min-h-11 items-center rounded-full border-2 border-white px-5 font-semibold hover:bg-white hover:text-on-jute">
                Find a module
              </Link>
            </div>
          </div>
          <Photo photo={photos.stickies} priority sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] rounded-lg" />
        </Container>
      </section>

      <Container wide>
        <section id="briefs" aria-labelledby="briefs-h" className="scroll-mt-6 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="briefs-h" className="font-display text-4xl">Open briefs</h2>
            <p className="text-muted">Briefs founders have chosen to show publicly. Members see every brief that fits their module.</p>
          </div>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {briefs.length ? briefs.map((b) => <BriefCard key={b.id} b={b} />) : (
              <p className="text-lg text-muted lg:col-span-2">New briefs appear at the start of each semester. Ask your module leader whether your module takes them.</p>
            )}
          </div>
        </section>

        <section id="modules" aria-labelledby="modules-h" className="scroll-mt-6 border-t-2 border-ink py-14">
          <h2 id="modules-h" className="font-display text-4xl">The Enterprise Development Programme</h2>
          <p className="mt-3 max-w-3xl text-lg text-muted">
            Eight University of Dundee School of Business modules, open to students across the University. Take one for
            credit in place of the former Centre for Entrepreneurship modules on your programme, or join without
            credit through the audit route. Taught face to face, online or hybrid.
          </p>
          <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {edpModules.map((m) => (
              <li key={m.code} className="flex flex-col rounded-lg border-2 border-ink bg-surface p-5">
                <p className="font-wide tabular text-sm text-accent">{m.code}</p>
                <h3 className="font-wide mt-1 text-lg leading-snug">{m.title}</h3>
                {m.note ? <p className="mt-2 text-[0.95rem] text-muted">{m.note}</p> : null}
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl">
            Taking part in modules, masterclasses, mentoring and competitions builds towards a <strong>certificated
            Enterprise Development Programme</strong>: evidence of entrepreneurial capability alongside your degree,
            and of the &ldquo;innovative and collaborative&rdquo; Graduate Attribute.
          </p>
        </section>

        {modules.length ? (
          <section aria-labelledby="taking-h" className="border-t-2 border-ink py-14">
            <h2 id="taking-h" className="font-display text-4xl">Modules taking venture briefs this term</h2>
            <p className="mt-3 max-w-3xl text-lg text-muted">Modules across the network with live projects, consultancy briefs or placements registered for venture work.</p>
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

      <section aria-labelledby="who-h" className="border-y-2 border-ink bg-surface py-14">
        <Container wide>
          <h2 id="who-h" className="sr-only">How it works for each person</h2>
          <div className="grid gap-10 md:grid-cols-3">
            <div>
              <h3 className="font-display text-3xl">Students</h3>
              <ul className="mt-4 space-y-2">
                <li>Real problems for real ventures, inside your module&apos;s rules.</li>
                <li>Your module leader sets the assessment and marks it.</li>
                <li>You own what you create; the venture gets a free licence to use it.</li>
                <li>Claim a <Link href="/credentials" className="text-accent underline">credential</Link> when you finish.</li>
              </ul>
              <div className="mt-5"><ButtonLink href="/join">Join with your university email</ButtonLink></div>
            </div>
            <div>
              <h3 className="font-display text-3xl">Founders</h3>
              <ul className="mt-4 space-y-2">
                <li>Post a bounded brief: market sizing, a financial model review, a brand refresh, a prototype.</li>
                <li>We suggest modules that fit; module leaders decide.</li>
                <li>Up to two placements a term, so students get proper attention.</li>
                <li>Your feedback helps the module leader. It isn&apos;t a grade.</li>
              </ul>
              <div className="mt-5"><ButtonLink href="/app/briefs/new" variant="secondary">Post a brief</ButtonLink></div>
            </div>
            <div>
              <h3 className="font-display text-3xl">Module leaders</h3>
              <ul className="mt-4 space-y-2">
                <li>Register a module with live projects or placements.</li>
                <li>Approve every match. Nobody is contacted before you do.</li>
                <li>Check-ins flag problems to you straight away.</li>
                <li>An applied-learning register for AACSB evidence.</li>
              </ul>
              <div className="mt-5"><ButtonLink href="/academics" variant="secondary">For module leaders</ButtonLink></div>
            </div>
          </div>
        </Container>
      </section>

      <Container wide className="py-14">
        <h2 className="font-display text-3xl">How a placement works</h2>
        <ol className="mt-6 grid gap-6 md:grid-cols-4">
          {[
            "The module leader registers the module, and a founder posts a brief.",
            "The network suggests matches, with the reasons. The module leader approves one.",
            "Students apply or are allocated. Student, founder and module leader all accept a learning agreement.",
            "Check-ins at the start, middle and end. The module leader marks the work; the student claims a credential.",
          ].map((t, i) => (
            <li key={t} className="border-t-2 border-ink pt-3">
              <p className="font-display text-3xl text-accent">{i + 1}</p>
              <p className="mt-1">{t}</p>
            </li>
          ))}
        </ol>
        <p className="mt-6 text-sm text-muted">
          Assessed work is unpaid and limited to the hours the module sets. Extra work goes through the <Link href="/co-founders#roles" className="underline">roles board</Link> as a paid role.
        </p>
        <div className="mt-2"><Tag>Every placement is approved by a module leader</Tag></div>
      </Container>
    </>
  );
}
