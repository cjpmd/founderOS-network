"use client";

import { useActionState, useState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { courses } from "@/config/courses";
import type { Pod } from "@/config/pods";
import { skillAreaLabels } from "@/lib/matching";
import { briefTypeLabels, levelLabels } from "@/lib/format";
import { postBrief, type BriefState } from "../actions";

function Step({ n, title, intro, children }: { n: number; title: string; intro?: string; children: React.ReactNode }) {
  return (
    <fieldset className="space-y-5 border-t-2 border-ink pt-6">
      <legend className="sr-only">{title}</legend>
      <div aria-hidden="true">
        <p className="label text-accent">Step {n} of 3</p>
        <p className="font-display mt-1 text-3xl">{title}</p>
        {intro ? <p className="mt-1 text-muted">{intro}</p> : null}
      </div>
      {children}
    </fieldset>
  );
}

export function BriefForm({
  ventures,
  defaultVenture,
  pod,
}: {
  ventures: { id: string; name: string }[];
  defaultVenture: string;
  /** A studio pod to start from: fills in the type, deliverables, skills and courses. */
  pod?: Pod | null;
}) {
  const [state, action, pending] = useActionState<BriefState, FormData>(postBrief, { status: "idle" });
  const [ip, setIp] = useState("default_licence");
  const [type, setType] = useState(pod?.briefType ?? "market_sizing");
  const [picked, setPicked] = useState<string[]>(pod?.courseCodes ?? []);
  const toggle = (code: string) => setPicked((p) => (p.includes(code) ? p.filter((c) => c !== code) : [...p, code]));
  // Suggested courses first, then the rest, so every course is always visible.
  const ordered = [...courses.filter((c) => c.fits.includes(type)), ...courses.filter((c) => !c.fits.includes(type))];
  const chosen = courses.filter((c) => picked.includes(c.code));

  return (
    <form action={action} className="max-w-3xl space-y-10">
      {pod ? (
        <Notice>
          Starting from the <strong>{pod.name}</strong> pod ({pod.weeks}, {pod.team}, supervised by{" "}
          {pod.supervisor.charAt(0).toLowerCase() + pod.supervisor.slice(1)}). We&apos;ve filled in what we can: add your
          title and problem, and change anything that doesn&apos;t fit.
        </Notice>
      ) : null}
      <Step n={1} title="What you need" intro="Keep it to one clear piece of work a student can finish in a term.">
        <Field label="Venture" htmlFor="ventureId">
          <select id="ventureId" name="ventureId" defaultValue={defaultVenture} className={inputClass}>
            {ventures.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
          </select>
        </Field>
        <Field label="Title" htmlFor="title" hint="For example 'Size the market for flood alerts in Scotland'.">
          <input id="title" name="title" required maxLength={100} aria-describedby="title-hint" className={inputClass} />
        </Field>
        <Field label="Type of work" htmlFor="briefType" hint="We use this to suggest courses in step 2.">
          <select id="briefType" name="briefType" value={type} onChange={(e) => setType(e.target.value)} aria-describedby="briefType-hint" className={inputClass}>
            {Object.entries(briefTypeLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="The problem" htmlFor="problem" hint="What you need and why. Leave out anything confidential.">
          <textarea id="problem" name="problem" rows={4} required maxLength={2000} aria-describedby="problem-hint" className={inputClass} />
        </Field>
        <Field label="What the student hands over" htmlFor="deliverable" hint="For example a 10-page report or a clickable prototype.">
          <textarea id="deliverable" name="deliverable" rows={pod ? 4 : 2} required maxLength={600} defaultValue={pod ? pod.deliverables.join("; ") : undefined} aria-describedby="deliverable-hint" className={inputClass} />
        </Field>
        <Field label="Skills it needs" htmlFor="skills" hint="Separate with commas: market sizing, research, excel.">
          <input id="skills" name="skills" defaultValue={pod ? pod.skillAreas.map((a) => skillAreaLabels[a].toLowerCase()).join(", ") : undefined} aria-describedby="skills-hint" className={inputClass} />
        </Field>
      </Step>

      <Step n={2} title="Courses for credit" intro="Tick the courses your brief could support. Suggested ones are at the top. Module leaders make the final call.">
        <ul className="grid gap-3">
          {ordered.map((c) => {
            const on = picked.includes(c.code);
            const suggested = c.fits.includes(type);
            return (
              <li key={c.code}>
                <label className={`flex cursor-pointer gap-4 rounded-lg border-2 p-4 ${on ? "border-accent bg-accent-soft" : "border-line bg-surface hover:border-ink"}`}>
                  <input type="checkbox" name="courses" value={c.code} checked={on} onChange={() => toggle(c.code)} className="mt-1 size-5 shrink-0 accent-[var(--color-accent)]" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                      <span className="font-wide tabular text-sm text-accent">{c.code}</span>
                      <span className="font-wide text-lg leading-snug">{c.title}</span>
                      {suggested ? <span className="rounded-full bg-jute px-2 py-0.5 text-xs font-semibold text-on-jute">Suggested</span> : null}
                    </span>
                    <span className="mt-1 block text-sm text-muted">{c.credits} credits · {c.level} · {c.semester} · {c.university}</span>
                    <span className="mt-2 block">{c.howBriefHelps}</span>
                    <span className="mt-1 block text-sm text-muted">Assessed by: {c.assessment}</span>
                  </span>
                </label>
                <a href={c.url} target="_blank" rel="noopener" className="ml-14 mt-1 inline-block text-sm font-semibold text-accent underline underline-offset-4">
                  {c.code} on dundee.ac.uk<span className="sr-only"> (opens in a new tab)</span>
                </a>
              </li>
            );
          })}
        </ul>
        <div aria-live="polite" className="rounded-lg border-2 border-ink bg-surface p-5">
          <p className="font-wide text-lg">How your brief helps students earn credit</p>
          {chosen.length ? (
            <ul className="mt-2 space-y-1.5">
              {chosen.map((c) => <li key={c.code}><strong>{c.code}</strong> ({c.credits} credits): {c.howBriefHelps}</li>)}
            </ul>
          ) : (
            <p className="mt-2 text-muted">Tick at least one course and students will see how this brief counts towards it.</p>
          )}
        </div>
        <Field label="Anything to add for module leaders (optional)" htmlFor="creditNote" hint="For example: happy to join a final presentation, or data the students can use.">
          <textarea id="creditNote" name="creditNote" rows={2} maxLength={600} aria-describedby="creditNote-hint" className={inputClass} />
        </Field>
      </Step>

      <Step n={3} title="Timing and visibility">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Hours of work" htmlFor="hours">
            <input id="hours" name="hours" type="number" min={5} max={300} required inputMode="numeric" className={inputClass} />
          </Field>
          <Field label="Lowest suitable level" htmlFor="minLevel">
            <select id="minLevel" name="minLevel" defaultValue="UG2" className={inputClass}>
              {Object.entries(levelLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
          <Field label="Earliest start" htmlFor="windowStart">
            <input id="windowStart" name="windowStart" type="date" required className={inputClass} />
          </Field>
          <Field label="Needed by" htmlFor="windowEnd">
            <input id="windowEnd" name="windowEnd" type="date" required className={inputClass} />
          </Field>
        </div>
        <Field label="Who can see the brief" htmlFor="confidentiality">
          <select id="confidentiality" name="confidentiality" defaultValue="open" className={inputClass}>
            <option value="open">Everyone: show it on the public projects board (recommended)</option>
            <option value="members">Members only: students on matched courses and their module leaders</option>
            <option value="nda">Only after the student signs a confidentiality agreement</option>
          </select>
        </Field>
        <fieldset className="space-y-2">
          <legend className="text-sm font-semibold">Intellectual property</legend>
          <label className="flex items-start gap-2">
            <input type="radio" name="ipPosition" value="default_licence" checked={ip === "default_licence"} onChange={() => setIp("default_licence")} className="mt-1 size-4 accent-[var(--color-accent)]" />
            <span>Standard: the student owns what they make and you get a free licence to use it (recommended)</span>
          </label>
          <label className="flex items-start gap-2">
            <input type="radio" name="ipPosition" value="other" checked={ip === "other"} onChange={() => setIp("other")} className="mt-1 size-4 accent-[var(--color-accent)]" />
            <span>Something else, agreed in writing before work starts</span>
          </label>
        </fieldset>
        {ip === "other" ? (
          <Field label="What you're proposing" htmlFor="ipNote">
            <textarea id="ipNote" name="ipNote" rows={3} maxLength={500} required className={inputClass} />
          </Field>
        ) : null}
        <Notice>
          Assessed work is unpaid and limited to the course&apos;s hours. You can host up to two placements at a time.
          Your feedback helps the module leader but isn&apos;t a grade.
        </Notice>
      </Step>

      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send for checking"}</Button>
    </form>
  );
}
