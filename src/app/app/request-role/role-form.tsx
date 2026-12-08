"use client";

import { useActionState, useState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { requestableRoles, roleLabels } from "@/lib/labels";
import { requestRole, type RoleState } from "./actions";

export function RoleForm({ universities }: { universities: { id: string; name: string }[] }) {
  const [state, action, pending] = useActionState<RoleState, FormData>(requestRole, { status: "idle" });
  const [role, setRole] = useState<string>("academic");
  const def = requestableRoles.find((r) => r.role === role);

  return (
    <form action={action} className="max-w-lg space-y-6">
      <fieldset className="space-y-3">
        <legend className="text-sm font-semibold">Role</legend>
        {requestableRoles.map((r) => (
          <label key={r.role} className="flex items-start gap-2">
            <input
              type="radio"
              name="role"
              value={r.role}
              checked={role === r.role}
              onChange={() => setRole(r.role)}
              className="mt-1 size-4 accent-[var(--color-accent)]"
            />
            <span>
              <span className="font-semibold">{roleLabels[r.role]}</span>
              <span className="block text-sm text-muted">{r.help}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {def?.needsUniversity ? (
        <Field label="University" htmlFor="universityId">
          <select id="universityId" name="universityId" required defaultValue="" className={inputClass}>
            <option value="" disabled>Choose…</option>
            {universities.map((u) => (
              <option key={u.id} value={u.id}>{u.name}</option>
            ))}
          </select>
        </Field>
      ) : null}

      <Field label="Anything we should know? (optional)" htmlFor="note" hint="For example, which module you lead or your organisation.">
        <textarea id="note" name="note" rows={3} maxLength={500} aria-describedby="note-hint" className={inputClass} />
      </Field>

      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      {state.status === "ok" ? <Notice>{state.message}</Notice> : null}

      <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send request"}</Button>
    </form>
  );
}
