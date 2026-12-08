"use client";

import { useActionState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { assessmentLabels, levelLabels } from "@/lib/format";
import { createModule, type ModuleState } from "../../actions";

export function ModuleForm({ universities }: { universities: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<ModuleState, FormData>(createModule, { status: "idle" });
  return (
    <form action={action} className="max-w-2xl space-y-5">
      <Field label="University" htmlFor="universityId">
        <select id="universityId" name="universityId" className={inputClass}>
          {universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
        </select>
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Module code" htmlFor="code"><input id="code" name="code" required maxLength={20} className={inputClass} /></Field>
        <div className="sm:col-span-2">
          <Field label="Module title" htmlFor="title"><input id="title" name="title" required maxLength={120} className={inputClass} /></Field>
        </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Credits" htmlFor="credits"><input id="credits" name="credits" type="number" min={1} max={120} required className={inputClass} /></Field>
        <Field label="Level" htmlFor="level">
          <select id="level" name="level" defaultValue="UG3" className={inputClass}>
            {Object.entries(levelLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Semester" htmlFor="semester"><input id="semester" name="semester" maxLength={40} placeholder="Semester 2" className={inputClass} /></Field>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Starts" htmlFor="startsOn"><input id="startsOn" name="startsOn" type="date" required className={inputClass} /></Field>
        <Field label="Ends" htmlFor="endsOn"><input id="endsOn" name="endsOn" type="date" required className={inputClass} /></Field>
        <Field label="Student hours" htmlFor="studentHours"><input id="studentHours" name="studentHours" type="number" min={1} required className={inputClass} /></Field>
      </div>
      <Field label="How it's assessed" htmlFor="assessmentType">
        <select id="assessmentType" name="assessmentType" defaultValue="consultancy" className={inputClass}>
          {Object.entries(assessmentLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Field>
      <Field label="Learning outcomes" htmlFor="learningOutcomes" hint="Short phrases, separated by commas, for example: market sizing, go-to-market, financial modelling.">
        <textarea id="learningOutcomes" name="learningOutcomes" rows={3} aria-describedby="learningOutcomes-hint" className={inputClass} />
      </Field>
      <Field label="Skills students bring" htmlFor="skills" hint="Separate with commas.">
        <input id="skills" name="skills" aria-describedby="skills-hint" className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Places" htmlFor="places"><input id="places" name="places" type="number" min={0} max={200} defaultValue={4} className={inputClass} /></Field>
        <Field label="How students are placed" htmlFor="allocationMode">
          <select id="allocationMode" name="allocationMode" defaultValue="leader_allocates" className={inputClass}>
            <option value="leader_allocates">I allocate students</option>
            <option value="student_applies">Students apply, I approve</option>
          </select>
        </Field>
      </div>
      <fieldset>
        <legend className="text-sm font-semibold">Briefs from ventures at other member universities</legend>
        <label className="mt-2 flex items-center gap-2"><input type="radio" name="crossUniversity" value="yes" className="size-4 accent-[var(--color-accent)]" /> Welcome</label>
        <label className="mt-1 flex items-center gap-2"><input type="radio" name="crossUniversity" value="no" defaultChecked className="size-4 accent-[var(--color-accent)]" /> Only my university&apos;s ventures</label>
      </fieldset>
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Register module"}</Button>
    </form>
  );
}
