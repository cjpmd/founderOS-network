"use client";

import { useActionState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { lookingForLabels } from "@/lib/format";
import type { MemberProfile } from "@/lib/members";
import { saveProfile, type ProfileState } from "./actions";

export function ProfileForm({ profile }: { profile: MemberProfile }) {
  const [state, action, pending] = useActionState<ProfileState, FormData>(saveProfile, { status: "idle" });
  return (
    <form action={action} className="max-w-2xl space-y-6">
      <fieldset className="rounded-xl border border-line bg-surface p-5">
        <legend className="px-1 text-sm font-semibold">Who can see you</legend>
        <label className="flex items-start gap-2">
          <input type="radio" name="visible" value="yes" defaultChecked={profile.visible_in_browse} className="mt-1 size-4 accent-[var(--color-accent)]" />
          <span>Show my profile to other signed-in members</span>
        </label>
        <label className="mt-2 flex items-start gap-2">
          <input type="radio" name="visible" value="no" defaultChecked={!profile.visible_in_browse} className="mt-1 size-4 accent-[var(--color-accent)]" />
          <span>Keep me hidden. People can&apos;t find me or ask for an introduction.</span>
        </label>
        <p className="mt-3 text-sm text-muted">Your profile is never public or shown to search engines. Your email is only shared when you accept an introduction.</p>
      </fieldset>

      <Field label="Name" htmlFor="displayName">
        <input id="displayName" name="displayName" required maxLength={80} defaultValue={profile.display_name} className={inputClass} />
      </Field>
      <Field label="Course or role" htmlFor="courseOrRole" hint="For example 'BSc Computing, 3rd year' or 'Research fellow, Life Sciences'.">
        <input id="courseOrRole" name="courseOrRole" maxLength={120} defaultValue={profile.course_or_role} aria-describedby="courseOrRole-hint" className={inputClass} />
      </Field>
      <Field label="About you" htmlFor="bio" hint="What you're working on or want to build. Up to 800 characters.">
        <textarea id="bio" name="bio" rows={4} maxLength={800} defaultValue={profile.bio} aria-describedby="bio-hint" className={inputClass} />
      </Field>
      <Field label="Skills" htmlFor="skills" hint="Separate with commas, for example: react, financial modelling, branding.">
        <input id="skills" name="skills" defaultValue={profile.skills.join(", ")} aria-describedby="skills-hint" className={inputClass} />
      </Field>
      <Field label="Sectors you're interested in" htmlFor="sectors" hint="Separate with commas, for example: health, games, climate.">
        <input id="sectors" name="sectors" defaultValue={profile.sectors.join(", ")} aria-describedby="sectors-hint" className={inputClass} />
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="What are you looking for?" htmlFor="lookingFor">
          <select id="lookingFor" name="lookingFor" defaultValue={profile.looking_for} className={inputClass}>
            {Object.entries(lookingForLabels).map(([v, l]) => (
              <option key={v} value={v}>{l}</option>
            ))}
          </select>
        </Field>
        <Field label="Hours a week you could give" htmlFor="hours">
          <input id="hours" name="hours" type="number" min={0} max={60} inputMode="numeric" defaultValue={profile.hours_per_week ?? ""} className={inputClass} />
        </Field>
      </div>
      <fieldset className="space-y-4">
        <legend className="text-sm font-semibold">Links (optional, https only)</legend>
        {(["linkedin", "github", "portfolio"] as const).map((k) => (
          <Field key={k} label={{ linkedin: "LinkedIn", github: "GitHub", portfolio: "Portfolio or website" }[k]} htmlFor={k}>
            <input id={k} name={k} type="url" placeholder="https://" defaultValue={profile.links?.[k] ?? ""} className={inputClass} />
          </Field>
        ))}
      </fieldset>

      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      {state.status === "ok" ? <Notice>{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : "Save profile"}</Button>
    </form>
  );
}
