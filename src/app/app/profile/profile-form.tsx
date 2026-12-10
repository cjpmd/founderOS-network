"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { requestsSeason, startupRequests } from "@/config/requests";
import { lookingForLabels } from "@/lib/format";
import { founderStageLabels, skillAreaLabels } from "@/lib/matching";
import type { MemberProfile } from "@/lib/members";
import { saveProfile, type ProfileState } from "./actions";

function Areas({ name, legend, hint, chosen }: { name: string; legend: string; hint: string; chosen: string[] }) {
  return (
    <fieldset>
      <legend className="text-sm font-semibold">{legend}</legend>
      <p className="text-sm text-muted">{hint}</p>
      <div className="mt-2 grid gap-2 sm:grid-cols-3">
        {Object.entries(skillAreaLabels).map(([v, l]) => (
          <label key={v} className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 has-[:checked]:border-accent has-[:checked]:bg-accent-soft">
            <input type="checkbox" name={name} value={v} defaultChecked={chosen.includes(v)} className="size-4 accent-[var(--color-accent)]" />
            <span>{l}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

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
        <Field label="Hours a week you can give" htmlFor="hours">
          <input id="hours" name="hours" type="number" min={0} max={60} inputMode="numeric" defaultValue={profile.hours_per_week ?? ""} className={inputClass} />
        </Field>
      </div>
      <fieldset id="matching" className="scroll-mt-6 space-y-5 rounded-xl border-2 border-ink p-5">
        <legend className="px-1 font-wide text-lg">Co-founder matching</legend>
        <p className="-mt-2 text-sm text-muted">We use these to suggest people each week, best fit first. Pick up to three in each.</p>
        <Areas name="skillAreas" legend="What you bring" hint="The areas you'd own in a founding team." chosen={profile.skill_areas ?? []} />
        <Areas name="wantsSkillAreas" legend="What you're looking for in a co-founder" hint="The gaps you'd like someone else to fill." chosen={profile.wants_skill_areas ?? []} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Where are you with an idea?" htmlFor="founderStage">
            <select id="founderStage" name="founderStage" defaultValue={profile.founder_stage ?? ""} className={inputClass}>
              <option value="">Choose one</option>
              {Object.entries(founderStageLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
          </Field>
          <Field label="Hours a week a co-founder should give, at least" htmlFor="minPartnerHours" hint="Leave blank if it doesn't matter yet.">
            <input id="minPartnerHours" name="minPartnerHours" type="number" min={0} max={60} inputMode="numeric" defaultValue={profile.min_partner_hours ?? ""} aria-describedby="minPartnerHours-hint" className={inputClass} />
          </Field>
        </div>
        <fieldset>
          <legend className="text-sm font-semibold">Requests for Startups that interest you ({requestsSeason})</legend>
          <p className="text-sm text-muted">We&apos;ll point you to others interested in the same ones. <Link href="/requests" className="text-accent underline">Read the requests</Link></p>
          <div className="mt-2 grid gap-2 sm:grid-cols-2">
            {startupRequests.map((r) => (
              <label key={r.id} className="flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 has-[:checked]:border-accent has-[:checked]:bg-accent-soft">
                <input type="checkbox" name="requestIds" value={r.id} defaultChecked={(profile.request_ids ?? []).includes(r.id)} className="size-4 accent-[var(--color-accent)]" />
                <span>{r.title}</span>
              </label>
            ))}
          </div>
        </fieldset>
      </fieldset>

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
