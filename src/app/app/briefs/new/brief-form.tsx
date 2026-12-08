"use client";

import { useActionState, useState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { briefTypeLabels, levelLabels } from "@/lib/format";
import { postBrief, type BriefState } from "../actions";

export function BriefForm({ ventures, defaultVenture }: { ventures: { id: string; name: string }[]; defaultVenture: string }) {
  const [state, action, pending] = useActionState<BriefState, FormData>(postBrief, { status: "idle" });
  const [ip, setIp] = useState("default_licence");
  return (
    <form action={action} className="max-w-2xl space-y-5">
      <Field label="Venture" htmlFor="ventureId">
        <select id="ventureId" name="ventureId" defaultValue={defaultVenture} className={inputClass}>
          {ventures.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
      </Field>
      <Field label="Title" htmlFor="title" hint="For example 'Size the market for flood alerts in Scotland'.">
        <input id="title" name="title" required maxLength={100} aria-describedby="title-hint" className={inputClass} />
      </Field>
      <Field label="The problem" htmlFor="problem" hint="What you need to know or have done, and why. Don't include confidential information.">
        <textarea id="problem" name="problem" rows={5} required maxLength={2000} aria-describedby="problem-hint" className={inputClass} />
      </Field>
      <Field label="The deliverable" htmlFor="deliverable" hint="What the student hands over at the end, for example a 10-page report or a clickable prototype.">
        <textarea id="deliverable" name="deliverable" rows={3} required maxLength={600} aria-describedby="deliverable-hint" className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type of work" htmlFor="briefType">
          <select id="briefType" name="briefType" defaultValue="market_sizing" className={inputClass}>
            {Object.entries(briefTypeLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Lowest suitable level" htmlFor="minLevel">
          <select id="minLevel" name="minLevel" defaultValue="UG2" className={inputClass}>
            {Object.entries(levelLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
      </div>
      <Field label="Skills it needs" htmlFor="skills" hint="Separate with commas, for example: market sizing, research, excel.">
        <input id="skills" name="skills" aria-describedby="skills-hint" className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Hours of work" htmlFor="hours">
          <input id="hours" name="hours" type="number" min={5} max={300} required inputMode="numeric" className={inputClass} />
        </Field>
        <Field label="Earliest start" htmlFor="windowStart">
          <input id="windowStart" name="windowStart" type="date" required className={inputClass} />
        </Field>
        <Field label="Needed by" htmlFor="windowEnd">
          <input id="windowEnd" name="windowEnd" type="date" required className={inputClass} />
        </Field>
      </div>
      <Field label="Who can see the brief" htmlFor="confidentiality">
        <select id="confidentiality" name="confidentiality" defaultValue="members" className={inputClass}>
          <option value="members">Members (students on matched modules and their module leaders)</option>
          <option value="nda">Only after the student signs a confidentiality agreement</option>
        </select>
      </Field>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Intellectual property</legend>
        <label className="flex items-start gap-2">
          <input type="radio" name="ipPosition" value="default_licence" checked={ip === "default_licence"} onChange={() => setIp("default_licence")} className="mt-1 size-4 accent-[var(--color-accent)]" />
          <span>Standard: the student owns what they create, and you get a free, non-exclusive licence to use it (recommended)</span>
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
        Assessed student work is unpaid and limited to the module&apos;s hours. A venture can host up to two placements at a
        time. At the end you give feedback, which helps the module leader but isn&apos;t a grade.
      </Notice>
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send for checking"}</Button>
    </form>
  );
}
