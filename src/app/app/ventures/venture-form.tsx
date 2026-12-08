"use client";

import { useActionState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { stageLabels } from "@/lib/format";
import { createVenture, type VentureState } from "./actions";

export function VentureForm({ isStaff }: { isStaff: boolean }) {
  const [state, action, pending] = useActionState<VentureState, FormData>(createVenture, { status: "idle" });
  return (
    <form action={action} className="max-w-xl space-y-5">
      <Field label="Venture name" htmlFor="name" hint="A working name is fine.">
        <input id="name" name="name" required maxLength={80} aria-describedby="name-hint" className={inputClass} />
      </Field>
      <Field label="One line about it" htmlFor="oneLiner">
        <input id="oneLiner" name="oneLiner" maxLength={160} className={inputClass} />
      </Field>
      <Field label="Stage" htmlFor="stage">
        <select id="stage" name="stage" defaultValue="idea" className={inputClass}>
          {Object.entries(stageLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
        </select>
      </Field>
      {isStaff ? (
        <label className="flex items-start gap-2">
          <input type="checkbox" name="staffVenture" value="yes" className="mt-1 size-4 accent-[var(--color-accent)]" />
          <span>
            It uses university research or intellectual property
            <span className="block text-sm text-muted">
              The university&apos;s research and innovation team will check it before anything about it is published or shared with students.
            </span>
          </span>
        </label>
      ) : null}
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Creating…" : "Create venture"}</Button>
    </form>
  );
}
