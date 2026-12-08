"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { submitFunderInterest, type FunderState } from "./actions";

const types = { angel: "Angel investor", vc: "Venture capital", fund: "Other fund", corporate: "Corporate", other: "Something else" };

export function FunderInterestForm() {
  const [state, action, pending] = useActionState<FunderState, FormData>(submitFunderInterest, { status: "idle" });
  if (state.status === "sent") {
    return <Notice>Thanks. Someone from the network team will be in touch to talk about upcoming events.</Notice>;
  }
  return (
    <form action={action} className="max-w-2xl space-y-4">
      <Field label="Your name" htmlFor="f-name"><input id="f-name" name="name" required maxLength={120} autoComplete="name" className={inputClass} /></Field>
      <Field label="Organisation" htmlFor="f-org"><input id="f-org" name="organisation" required maxLength={160} autoComplete="organization" className={inputClass} /></Field>
      <Field label="Email" htmlFor="f-email"><input id="f-email" name="email" type="email" required maxLength={200} autoComplete="email" className={inputClass} /></Field>
      <Field label="Which best describes you?" htmlFor="f-type">
        <select id="f-type" name="type" className={inputClass}>{Object.entries(types).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
      </Field>
      <Field label="The kind of founders you'd like to meet (optional)" htmlFor="f-msg">
        <textarea id="f-msg" name="message" rows={3} maxLength={1500} className={inputClass} />
      </Field>
      <div aria-hidden="true" className="hidden">
        <label htmlFor="f-website">Leave this empty</label>
        <input id="f-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      <label className="flex items-start gap-2">
        <input type="checkbox" name="consent" value="yes" required className="mt-1 size-4 accent-[var(--color-accent)]" />
        <span>The network team can store these details to contact me about events. See the <Link href="/privacy" className="text-accent underline">privacy notice</Link>.</span>
      </label>
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Sending…" : "Register interest"}</Button>
    </form>
  );
}
