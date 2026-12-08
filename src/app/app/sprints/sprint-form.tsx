"use client";

import { useActionState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { startSprint, type SprintState } from "./actions";

export function SprintForm({ connections, events }: { connections: { id: string; name: string }[]; events: { id: string; title: string }[] }) {
  const [state, action, pending] = useActionState<SprintState, FormData>(startSprint, { status: "idle" });
  const today = new Date().toISOString().slice(0, 10);
  return (
    <form action={action} className="max-w-xl space-y-5">
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Who&apos;s in it? (up to three people)</legend>
        {connections.map((c) => (
          <label key={c.id} className="flex items-center gap-2">
            <input type="checkbox" name="members" value={c.id} className="size-4 accent-[var(--color-accent)]" />
            {c.name}
          </label>
        ))}
      </fieldset>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Starts" htmlFor="startsOn">
          <input id="startsOn" name="startsOn" type="date" required defaultValue={today} className={inputClass} />
        </Field>
        <Field label="Length" htmlFor="weeks">
          <select id="weeks" name="weeks" defaultValue="3" className={inputClass}>
            <option value="2">2 weeks</option>
            <option value="3">3 weeks</option>
            <option value="4">4 weeks</option>
          </select>
        </Field>
      </div>
      {events.length ? (
        <Field label="Did you meet at an event? (optional)" htmlFor="eventId">
          <select id="eventId" name="eventId" defaultValue="" className={inputClass}>
            <option value="">No</option>
            {events.map((e) => <option key={e.id} value={e.id}>{e.title}</option>)}
          </select>
        </Field>
      ) : null}
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      {state.status === "ok" ? <Notice>{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Starting…" : "Start the sprint"}</Button>
    </form>
  );
}
