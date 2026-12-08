"use client";

import { useActionState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { expertFormatLabels, pillarLabels } from "@/lib/format";
import { applyAsExpert, type ExpertState } from "./actions";

export function ExpertForm({ universities }: { universities: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<ExpertState, FormData>(applyAsExpert, { status: "idle" });
  return (
    <form action={action} className="max-w-2xl space-y-5">
      <Field label="Organisation" htmlFor="organisation" hint="Your firm, or your university and department.">
        <input id="organisation" name="organisation" required maxLength={120} aria-describedby="organisation-hint" className={inputClass} />
      </Field>
      <Field label="Member university (if you work at one)" htmlFor="universityId" hint="Your hours count towards that university's contribution to the network.">
        <select id="universityId" name="universityId" defaultValue="" aria-describedby="universityId-hint" className={inputClass}>
          <option value="">None: I&apos;m from a partner firm or elsewhere</option>
          {universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </Field>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Where can you help?</legend>
        {Object.entries(pillarLabels).map(([v, l]) => (
          <label key={v} className="flex items-center gap-2"><input type="checkbox" name="tags" value={v} className="size-4 accent-[var(--color-accent)]" /> {l}</label>
        ))}
      </fieldset>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">How do you like to help?</legend>
        {Object.entries(expertFormatLabels).map(([v, l]) => (
          <label key={v} className="flex items-center gap-2"><input type="checkbox" name="formats" value={v} className="size-4 accent-[var(--color-accent)]" /> {l}</label>
        ))}
      </fieldset>
      <Field label="Hours you could give each term" htmlFor="hours">
        <input id="hours" name="hours" type="number" min={1} max={100} defaultValue={4} required className={`${inputClass} max-w-32`} />
      </Field>
      <Field label="Conflicts of interest" htmlFor="coi" hint="Any interest in a venture, a competitor, or anything that could affect your advice. Write 'None' if there aren't any.">
        <textarea id="coi" name="coi" rows={3} maxLength={1000} required aria-describedby="coi-hint" className={inputClass} />
      </Field>
      <label className="flex items-start gap-2">
        <input type="checkbox" name="coiConfirmed" value="yes" required className="mt-1 size-4 accent-[var(--color-accent)]" />
        <span>I&apos;ll tell the network team about any conflict before helping a founder, and decline if in doubt.</span>
      </label>
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Apply to be an expert"}</Button>
    </form>
  );
}
