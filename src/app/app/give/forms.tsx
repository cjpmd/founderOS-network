"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Button, Field, Notice, inputClass } from "@/components/ui";
import { offerFormatLabels, offerKinds, sectorLabels, stageLabels, type OfferKind } from "@/config/give";
import { pillarLabels } from "@/lib/format";
import { pledgeOrganisation, saveGiverProfile, saveOffer, type GiveState } from "./actions";

const check = "size-4 accent-[var(--color-accent)]";

export type OfferValues = {
  id: string; kind: string; title: string; description: string; pillar: string; stages: string[]; format: string;
  location: string; session_length: string; places_per_term: number; for_org: boolean;
};

export function OfferForm({ offer, orgName }: { offer?: OfferValues; orgName?: string | null }) {
  const [state, action, pending] = useActionState<GiveState, FormData>(saveOffer, { status: "idle" });
  const v = offer;
  return (
    <form action={action} className="max-w-2xl space-y-5">
      <input type="hidden" name="id" value={v?.id ?? ""} />
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">What kind of help?</legend>
        {(Object.keys(offerKinds) as OfferKind[]).map((k) => (
          <label key={k} className="flex items-start gap-2">
            <input type="radio" name="kind" value={k} defaultChecked={(v?.kind ?? "office_hours") === k} className={`mt-1 ${check}`} />
            <span><span className="font-semibold">{offerKinds[k].label}</span> <span className="text-muted">· {offerKinds[k].commitment}</span></span>
          </label>
        ))}
      </fieldset>
      <Field label="Title" htmlFor="title" hint="What a founder gets, in a few words. For example: Contracts and IP office hours.">
        <input id="title" name="title" required minLength={4} maxLength={120} defaultValue={v?.title} aria-describedby="title-hint" className={inputClass} />
      </Field>
      <Field label="What you'll do" htmlFor="description" hint="Two or three sentences: what you'll cover, what founders should bring, and anything you won't do.">
        <textarea id="description" name="description" rows={4} required minLength={20} maxLength={1500} defaultValue={v?.description} aria-describedby="description-hint" className={inputClass} />
      </Field>
      <Field label="Area" htmlFor="pillar">
        <select id="pillar" name="pillar" defaultValue={v?.pillar ?? "legal_ip"} className={inputClass}>
          {Object.entries(pillarLabels).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
        </select>
      </Field>
      <fieldset className="space-y-2">
        <legend className="text-sm font-semibold">Best for ventures at</legend>
        {Object.entries(stageLabels).map(([k, l]) => (
          <label key={k} className="flex items-center gap-2">
            <input type="checkbox" name="stages" value={k} defaultChecked={v ? v.stages.includes(k) : k !== "scale"} className={check} /> {l}
          </label>
        ))}
      </fieldset>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Where" htmlFor="format">
          <select id="format" name="format" defaultValue={v?.format ?? "online"} className={inputClass}>
            {Object.entries(offerFormatLabels).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
        <Field label="Location (if in person)" htmlFor="location" hint="A town or 'our Dundee office'. No street addresses.">
          <input id="location" name="location" maxLength={120} defaultValue={v?.location} aria-describedby="location-hint" className={inputClass} />
        </Field>
        <Field label="Time for each founder" htmlFor="sessionLength" hint="For example: 30 minutes, or 1 hour a month for 6 months.">
          <input id="sessionLength" name="sessionLength" maxLength={60} defaultValue={v?.session_length} aria-describedby="sessionLength-hint" className={inputClass} />
        </Field>
        <Field label="Places each term" htmlFor="places" hint="How many founders you can help. Terms start in September, January and May.">
          <input id="places" name="places" type="number" min={1} max={50} required defaultValue={v?.places_per_term ?? 3} aria-describedby="places-hint" className={`${inputClass} max-w-32`} />
        </Field>
      </div>
      {orgName ? (
        <label className="flex items-center gap-2">
          <input type="checkbox" name="forOrg" value="yes" defaultChecked={v?.for_org ?? true} className={check} />
          Offer this on behalf of {orgName}
        </label>
      ) : null}
      <label className="flex items-start gap-2">
        <input type="checkbox" name="code" value="yes" required className={`mt-1 ${check}`} />
        <span>I agree to the <Link href="/give#code" className="text-accent underline" target="_blank">giver code</Link>: no selling, no backing ventures I advise, conflicts declared, and confidentiality.</span>
      </label>
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : v ? "Save changes" : "Post offer"}</Button>
    </form>
  );
}

export function GiverProfileForm({
  universities, values,
}: {
  universities: { id: string; name: string }[];
  values: { job_title: string; alumni_university_id: string | null; graduation_year: number | null; show_on_wall: boolean };
}) {
  const [state, action, pending] = useActionState<GiveState, FormData>(saveGiverProfile, { status: "idle" });
  return (
    <form action={action} className="max-w-2xl space-y-5">
      <Field label="Job title" htmlFor="jobTitle">
        <input id="jobTitle" name="jobTitle" maxLength={120} defaultValue={values.job_title} className={inputClass} />
      </Field>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Alumni of" htmlFor="alumni">
          <select id="alumni" name="alumni" defaultValue={values.alumni_university_id ?? ""} className={inputClass}>
            <option value="">Not an alumnus of a network university</option>
            {universities.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </Field>
        <Field label="Year you graduated" htmlFor="year">
          <input id="year" name="year" type="number" min={1950} max={new Date().getFullYear()} defaultValue={values.graduation_year ?? ""} className={`${inputClass} max-w-32`} />
        </Field>
      </div>
      <label className="flex items-start gap-2">
        <input type="checkbox" name="show" value="yes" defaultChecked={values.show_on_wall} className={`mt-1 ${check}`} />
        <span>Show my name, job title and graduation year on my offers and on the public supporters wall. If you leave this off, offers show only your organisation.</span>
      </label>
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      {state.status === "saved" ? <Notice>{state.message}</Notice> : null}
      <Button type="submit" variant="secondary" disabled={pending}>{pending ? "Saving…" : "Save profile"}</Button>
    </form>
  );
}

export function OrganisationForm({
  values,
}: {
  values?: { name: string; website: string; sector: string; pledge_hours_per_year: number; pledge_note: string; alumni_led: boolean; show_on_wall: boolean };
}) {
  const [state, action, pending] = useActionState<GiveState, FormData>(pledgeOrganisation, { status: "idle" });
  const v = values;
  return (
    <form action={action} className="max-w-2xl space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Organisation name" htmlFor="name">
          <input id="name" name="name" required minLength={2} maxLength={120} defaultValue={v?.name} className={inputClass} />
        </Field>
        <Field label="Sector" htmlFor="sector">
          <select id="sector" name="sector" defaultValue={v?.sector ?? "legal"} className={inputClass}>
            {Object.entries(sectorLabels).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </Field>
        <Field label="Website" htmlFor="website">
          <input id="website" name="website" type="url" maxLength={200} placeholder="https://" defaultValue={v?.website} className={inputClass} />
        </Field>
        <Field label="Hours pledged a year" htmlFor="hours" hint="Across everyone at your organisation. A guide, not a contract.">
          <input id="hours" name="hours" type="number" min={1} max={2000} required defaultValue={v?.pledge_hours_per_year ?? 20} aria-describedby="hours-hint" className={`${inputClass} max-w-32`} />
        </Field>
      </div>
      <Field label="What you'd like to offer (optional)" htmlFor="note" hint="For example: a legal clinic each term and two partners mentoring.">
        <textarea id="note" name="note" rows={3} maxLength={600} defaultValue={v?.pledge_note} aria-describedby="note-hint" className={inputClass} />
      </Field>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="alumniLed" value="yes" defaultChecked={v?.alumni_led} className={check} />
        Founded or led by alumni of a network university
      </label>
      <label className="flex items-center gap-2">
        <input type="checkbox" name="show" value="yes" defaultChecked={v?.show_on_wall ?? true} className={check} />
        List us on the public supporters wall
      </label>
      {state.status === "error" ? <Notice tone="error">{state.message}</Notice> : null}
      {state.status === "saved" ? <Notice>{state.message}</Notice> : null}
      <Button type="submit" disabled={pending}>{pending ? "Saving…" : v ? "Save pledge" : "Pledge as an organisation"}</Button>
    </form>
  );
}
