"use client";

import { useActionState } from "react";
import { Button, Card, Field, Notice, inputClass } from "@/components/ui";
import { applyForRole, type FormState } from "../actions";

export function ApplyForm({ postId }: { postId: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(applyForRole, { status: "idle" });
  if (state.status === "ok") return <Notice>{state.message}</Notice>;
  return (
    <Card>
      <form action={action} className="space-y-4">
        <input type="hidden" name="postId" value={postId} />
        <h2 className="font-semibold">Apply</h2>
        <Field label="Why you're a good fit" htmlFor="note" hint="The founder sees this and your profile. Contact details are shared only if they accept.">
          <textarea id="note" name="note" rows={5} required maxLength={1000} aria-describedby="note-hint" className={inputClass} />
        </Field>
        {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
        <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send application"}</Button>
      </form>
    </Card>
  );
}
