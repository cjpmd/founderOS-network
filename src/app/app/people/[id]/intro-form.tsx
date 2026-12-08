"use client";

import { useActionState } from "react";
import { Button, Card, Field, Notice, inputClass } from "@/components/ui";
import { requestIntro, type IntroState } from "./actions";

export function IntroForm({ toUser }: { toUser: string }) {
  const [state, action, pending] = useActionState<IntroState, FormData>(requestIntro, { status: "idle" });
  if (state.status === "ok") return <Notice>{state.message}</Notice>;
  return (
    <Card>
      <form action={action} className="space-y-4">
        <input type="hidden" name="toUser" value={toUser} />
        <h2 className="font-semibold">Ask for an introduction</h2>
        <Field label="A short note" htmlFor="note" hint="Say who you are and why you'd like to talk. They'll see this.">
          <textarea id="note" name="note" rows={4} maxLength={600} required aria-describedby="note-hint" className={inputClass} />
        </Field>
        {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
        <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Send request"}</Button>
        <p className="text-sm text-muted">Email addresses are shared only if they accept. Up to 10 requests a week.</p>
      </form>
    </Card>
  );
}
