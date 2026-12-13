"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { requestMagicLink, type JoinState } from "./actions";

type Uni = { slug: string; name: string };

export function JoinForm({ universities, next }: { universities: Uni[]; next?: string }) {
  const [state, action, pending] = useActionState<JoinState, FormData>(requestMagicLink, { status: "idle" });
  const [affiliation, setAffiliation] = useState<"student" | "staff" | "graduate" | "partner">("student");
  const thisYear = new Date().getFullYear();

  if (state.status === "sent") {
    return (
      <Notice>
        <p className="font-semibold">Link sent to {state.email}</p>
        <p className="mt-1">{state.message}</p>
      </Notice>
    );
  }

  return (
    <form action={action} className="max-w-lg space-y-6" noValidate={false}>
      {next ? <input type="hidden" name="next" value={next} /> : null}

      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">I am</legend>
        {(
          [
            ["student", "A student"],
            ["staff", "A member of staff"],
            ["graduate", "A recent graduate (within 3 years)"],
            ["partner", "An expert or funder from outside the universities"],
          ] as const
        ).map(([value, label]) => (
          <label key={value} className="flex items-center gap-2 text-base">
            <input
              type="radio"
              name="affiliation"
              value={value}
              checked={affiliation === value}
              onChange={() => setAffiliation(value)}
              className="size-4 accent-[var(--color-accent)]"
            />
            {label}
          </label>
        ))}
      </fieldset>

      <Field
        label="Email address"
        htmlFor="email"
        hint={
          affiliation === "graduate" || affiliation === "partner"
            ? "Any email address you use."
            : affiliation === "student"
              ? "Your student email address."
              : "Your staff email address."
        }
      >
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          defaultValue={state.email}
          aria-describedby="email-hint"
          className={inputClass}
        />
      </Field>

      <Field label="Your name" htmlFor="displayName" hint="How other members will see you. You can change it later.">
        <input id="displayName" name="displayName" autoComplete="name" aria-describedby="displayName-hint" className={inputClass} />
      </Field>

      {affiliation === "graduate" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="University" htmlFor="universitySlug">
            <select id="universitySlug" name="universitySlug" required className={inputClass} defaultValue="">
              <option value="" disabled>
                Choose…
              </option>
              {universities.map((u) => (
                <option key={u.slug} value={u.slug}>
                  {u.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Year you graduated" htmlFor="graduationYear">
            <input
              id="graduationYear"
              name="graduationYear"
              type="number"
              inputMode="numeric"
              min={thisYear - 3}
              max={thisYear}
              required
              className={inputClass}
            />
          </Field>
        </div>
      ) : null}

      <label className="flex items-start gap-2 text-base">
        <input type="checkbox" name="adult" value="yes" required className="mt-1 size-4 accent-[var(--color-accent)]" />
        <span>I&apos;m 18 or over.</span>
      </label>

      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}

      <Button type="submit" disabled={pending}>
        {pending ? "Sending…" : "Email me a sign-in link"}
      </Button>
      <p className="text-sm text-muted">
        No password needed. By joining you agree to the <Link className="underline" href="/terms">terms</Link> and the{" "}
        <Link className="underline" href="/code-of-conduct">code of conduct</Link>, and you&apos;ve read the{" "}
        <Link className="underline" href="/privacy">privacy notice</Link>.
      </p>
    </form>
  );
}
