"use client";

import { useActionState, useState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { payLabels, roleTypeLabels } from "@/lib/format";
import { postRole, type FormState } from "../actions";
import { EquityNotice, UnpaidInternshipNotice } from "../notices";

export function RolePostForm({ ventures, defaultVenture }: { ventures: { id: string; name: string }[]; defaultVenture: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(postRole, { status: "idle" });
  const [type, setType] = useState("co_founder");
  const [pay, setPay] = useState("equity");
  return (
    <form action={action} className="max-w-2xl space-y-5">
      <Field label="Venture" htmlFor="ventureId">
        <select id="ventureId" name="ventureId" defaultValue={defaultVenture} className={inputClass}>
          {ventures.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
        </select>
      </Field>
      <Field label="Role title" htmlFor="title">
        <input id="title" name="title" required maxLength={80} className={inputClass} />
      </Field>
      <Field label="What the role involves" htmlFor="description" hint="What they'd do, what you need from them, and what they'd get.">
        <textarea id="description" name="description" rows={6} required maxLength={2000} aria-describedby="description-hint" className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Type" htmlFor="type">
          <select id="type" name="type" value={type} onChange={(e) => setType(e.target.value)} className={inputClass}>
            {Object.entries(roleTypeLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Pay" htmlFor="pay">
          <select id="pay" name="pay" value={pay} onChange={(e) => setPay(e.target.value)} className={inputClass}>
            {Object.entries(payLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
      </div>
      {type === "internship" && pay === "unpaid" ? <UnpaidInternshipNotice /> : null}
      {pay === "equity" ? <EquityNotice /> : null}
      <Field label="Time commitment" htmlFor="commitment" hint="For example '10 hours a week until June'.">
        <input id="commitment" name="commitment" maxLength={120} aria-describedby="commitment-hint" className={inputClass} />
      </Field>
      <Field label="Skills needed" htmlFor="skills" hint="Separate with commas.">
        <input id="skills" name="skills" aria-describedby="skills-hint" className={inputClass} />
      </Field>
      <Field label="Closing date (optional)" htmlFor="closesOn">
        <input id="closesOn" name="closesOn" type="date" className={inputClass} />
      </Field>
      <label className="flex items-start gap-2">
        <input type="checkbox" name="showPublicly" value="yes" defaultChecked className="mt-1 size-4 accent-[var(--color-accent)]" />
        <span>
          Also show it on the public jobs board, once it&apos;s approved. People will see your venture&apos;s name and
          one-line description, but never your name or contact details. Untick to show it to network members only.
        </span>
      </label>
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Posting…" : "Send for checking"}</Button>
    </form>
  );
}
