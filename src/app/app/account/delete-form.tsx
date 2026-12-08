"use client";

import { useActionState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { deleteAccount, type DeleteState } from "./actions";

export function DeleteForm() {
  const [state, action, pending] = useActionState<DeleteState, FormData>(deleteAccount, { status: "idle" });
  return (
    <form action={action} className="max-w-xl space-y-4">
      <Field label="Type “delete my account” to confirm" htmlFor="confirm">
        <input id="confirm" name="confirm" required autoComplete="off" className={inputClass} />
      </Field>
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Deleting…" : "Delete my account now"}</Button>
    </form>
  );
}
