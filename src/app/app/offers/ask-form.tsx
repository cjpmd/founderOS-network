"use client";

import { useActionState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { askForHelp, type AskState } from "./actions";

export function AskForm({ offerId, ventures }: { offerId: string; ventures: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<AskState, FormData>(askForHelp, { status: "idle" });
  return (
    <form action={action} className="max-w-2xl space-y-5">
      <input type="hidden" name="offer" value={offerId} />
      {ventures.length ? (
        <Field label="For which venture?" htmlFor="venture" hint="The giver sees its name and one-line description.">
          <select id="venture" name="venture" defaultValue={ventures[0].id} aria-describedby="venture-hint" className={inputClass}>
            {ventures.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            <option value="">Just me: no venture yet</option>
          </select>
        </Field>
      ) : (
        <input type="hidden" name="venture" value="" />
      )}
      <Field label="What do you need?" htmlFor="note" hint="One or two specific questions, and where you are now. Don't include anything confidential: share that once the giver accepts.">
        <textarea id="note" name="note" rows={5} required minLength={10} maxLength={1000} aria-describedby="note-hint" className={inputClass} />
      </Field>
      <label className="flex items-start gap-2">
        <input type="checkbox" name="ack" value="yes" required className="mt-1 size-4 accent-[var(--color-accent)]" />
        <span>I understand this is free, general guidance from a volunteer, not formal professional advice, and the decisions stay mine.</span>
      </label>
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send request"}</Button>
    </form>
  );
}
