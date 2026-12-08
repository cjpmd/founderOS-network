import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button, Card, Field, Notice, PageHeader, inputClass } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { credentialLabels, credentialOptions, formatDate, placementStatusLabels } from "@/lib/format";
import { isUuid } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import {
  acceptAgreement, claimCredential, completePlacement, saveSafetyChecklist, submitCheckin, submitFeedback, withdrawPlacement,
} from "./actions";

export const metadata: Metadata = { title: "Placement" };

type Placement = {
  id: string; status: string; flagged: boolean; flag_reason: string; student_user_id: string; approved_at: string | null; completed_at: string | null;
  briefs: { title: string; brief_type: string; deliverable: string; hours: number; window_start: string; window_end: string; ventures: { name: string } | null } | null;
  modules: { code: string; title: string; credits: number } | null;
};
type Agreement = {
  body_snapshot: string; accepted_by_student_at: string | null; accepted_by_venture_at: string | null; accepted_by_academic_at: string | null;
  on_site: boolean; safety_checklist: Record<string, boolean>;
};
type Checkin = { stage: string; by_role: string; responses: { on_track?: boolean; note?: string }; submitted_at: string };

const stages = [
  ["start", "Start"],
  ["mid", "Middle"],
  ["end", "End"],
] as const;

export default async function PlacementPage({ params, searchParams }: PageProps<"/app/placements/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const { error } = await searchParams;
  await requireUser(`/app/placements/${id}`);
  const supabase = await createClient();

  const { data: pl } = await supabase
    .from("placements")
    .select("id, status, flagged, flag_reason, student_user_id, approved_at, completed_at, briefs(title, brief_type, deliverable, hours, window_start, window_end, ventures(name)), modules(code, title, credits)")
    .eq("id", id)
    .maybeSingle<Placement>();
  if (!pl) notFound();

  const [{ data: party }, { data: agreement }, { data: checkins }, { data: feedback }, { data: credentials }, { data: student }] = await Promise.all([
    supabase.rpc("placement_party", { p_placement: id }),
    supabase.from("placement_agreements").select("body_snapshot, accepted_by_student_at, accepted_by_venture_at, accepted_by_academic_at, on_site, safety_checklist").eq("placement_id", id).maybeSingle<Agreement>(),
    supabase.from("placement_checkins").select("stage, by_role, responses, submitted_at").eq("placement_id", id).returns<Checkin[]>(),
    supabase.from("placement_feedback").select("founder_rating, comments").eq("placement_id", id).maybeSingle(),
    supabase.from("credentials").select("id, credential_key, exported_at").eq("placement_id", id),
    supabase.from("profiles").select("display_name").eq("user_id", pl.student_user_id).maybeSingle(),
  ]);
  const me = party as "student" | "venture" | "academic" | null;
  const live = pl.status === "live" || pl.status === "completed";
  const myAcceptance = me === "student" ? agreement?.accepted_by_student_at : me === "venture" ? agreement?.accepted_by_venture_at : me === "academic" ? agreement?.accepted_by_academic_at : null;
  const b = pl.briefs;
  const ended = pl.status === "completed" || pl.status === "withdrawn";

  return (
    <>
      <p className="text-sm font-semibold text-accent">{placementStatusLabels[pl.status]}</p>
      <PageHeader title={b?.title ?? "Placement"} intro={`${b?.ventures?.name ?? ""} · ${pl.modules?.code} ${pl.modules?.title} (${pl.modules?.credits} credits)`} />
      {error ? <div className="mb-6"><Notice tone="error">{String(error)}</Notice></div> : null}
      {pl.flagged && me !== "student" ? <div className="mb-6"><Notice tone="warn">Needs attention: {pl.flag_reason}</Notice></div> : null}

      <dl className="grid max-w-2xl grid-cols-[9rem_1fr] gap-y-2 text-sm">
        <dt className="font-semibold">Student</dt><dd>{student?.display_name || "Student"}</dd>
        <dt className="font-semibold">Deliverable</dt><dd>{b?.deliverable}</dd>
        <dt className="font-semibold">Hours</dt><dd>Up to {b?.hours}</dd>
        <dt className="font-semibold">Window</dt><dd>{b ? `${formatDate(b.window_start)} to ${formatDate(b.window_end)}` : ""}</dd>
        {me === "student" && pl.status === "proposed" ? (<><dt className="font-semibold">Next</dt><dd>Your module leader will review your application.</dd></>) : null}
      </dl>

      {agreement ? (
        <section aria-labelledby="agreement-h" className="mt-10">
          <h2 id="agreement-h" className="text-xl font-semibold">Learning agreement</h2>
          <Card className="mt-3">
            <pre className="whitespace-pre-wrap font-sans text-sm">{agreement.body_snapshot}</pre>
          </Card>
          <ul className="mt-3 space-y-1 text-sm">
            <li>Student: {agreement.accepted_by_student_at ? `accepted ${formatDate(agreement.accepted_by_student_at)}` : "not yet accepted"}</li>
            <li>Venture: {agreement.accepted_by_venture_at ? `accepted ${formatDate(agreement.accepted_by_venture_at)}` : "not yet accepted"}</li>
            <li>Module leader: {agreement.accepted_by_academic_at ? `accepted ${formatDate(agreement.accepted_by_academic_at)}` : "not yet accepted"}</li>
          </ul>

          {me === "academic" && pl.status === "agreement_pending" && !agreement.accepted_by_academic_at ? (
            <form action={saveSafetyChecklist} className="mt-5 max-w-xl space-y-3 rounded-xl border border-line bg-surface p-4">
              <input type="hidden" name="id" value={id} />
              <fieldset>
                <legend className="text-sm font-semibold">Where does the work happen?</legend>
                <label className="mt-2 flex items-center gap-2"><input type="radio" name="onSite" value="no" defaultChecked={!agreement.on_site} className="size-4 accent-[var(--color-accent)]" /> Remotely or on campus</label>
                <label className="mt-1 flex items-center gap-2"><input type="radio" name="onSite" value="yes" defaultChecked={agreement.on_site} className="size-4 accent-[var(--color-accent)]" /> At the venture&apos;s premises</label>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-semibold">Your university&apos;s placement checks (needed for on-site work)</legend>
                {(["insurance", "health_and_safety", "risk_assessment"] as const).map((k) => (
                  <label key={k} className="mt-1 flex items-center gap-2">
                    <input type="checkbox" name={k} defaultChecked={agreement.safety_checklist?.[k] === true} className="size-4 accent-[var(--color-accent)]" />
                    {{ insurance: "Insurance confirmed", health_and_safety: "Health and safety induction arranged", risk_assessment: "Risk assessment done" }[k]}
                  </label>
                ))}
              </fieldset>
              <Button type="submit" variant="secondary">Save checks</Button>
            </form>
          ) : null}

          {me && pl.status === "agreement_pending" && !myAcceptance ? (
            <form action={acceptAgreement} className="mt-5">
              <input type="hidden" name="id" value={id} />
              <Button type="submit">I accept this agreement</Button>
            </form>
          ) : null}
        </section>
      ) : null}

      {live ? (
        <section aria-labelledby="checkins-h" className="mt-10">
          <h2 id="checkins-h" className="text-xl font-semibold">Check-ins</h2>
          <p className="mt-1 text-sm text-muted">The student and the venture each check in at the start, middle and end. The module leader sees them all.</p>
          <div className="mt-3 grid gap-4 sm:grid-cols-3">
            {stages.map(([stage, label]) => {
              const mine = checkins?.find((c) => c.stage === stage && c.by_role === me);
              return (
                <Card key={stage} className="space-y-2">
                  <h3 className="font-semibold">{label}</h3>
                  {(checkins ?? []).filter((c) => c.stage === stage).map((c) => (
                    <p key={c.by_role} className="text-sm">
                      <span className="font-semibold">{c.by_role === "student" ? "Student" : "Venture"}:</span>{" "}
                      {c.responses.on_track === false ? "not on track" : "on track"}{c.responses.note ? `. ${c.responses.note}` : ""}
                    </p>
                  ))}
                  {(me === "student" || me === "venture") && !mine && pl.status === "live" ? (
                    <form action={submitCheckin} className="space-y-2">
                      <input type="hidden" name="id" value={id} />
                      <input type="hidden" name="stage" value={stage} />
                      <fieldset className="text-sm">
                        <legend className="sr-only">Is it on track?</legend>
                        <label className="flex items-center gap-2"><input type="radio" name="onTrack" value="yes" defaultChecked className="size-4 accent-[var(--color-accent)]" /> On track</label>
                        <label className="flex items-center gap-2"><input type="radio" name="onTrack" value="no" className="size-4 accent-[var(--color-accent)]" /> Not on track</label>
                      </fieldset>
                      <label htmlFor={`note-${stage}`} className="sr-only">Note</label>
                      <textarea id={`note-${stage}`} name="note" rows={2} maxLength={1000} placeholder="Anything to add?" className={inputClass} />
                      <Button type="submit" variant="secondary">Send check-in</Button>
                    </form>
                  ) : null}
                </Card>
              );
            })}
          </div>
        </section>
      ) : null}

      {live && (me === "venture" || me === "academic") ? (
        <section aria-labelledby="feedback-h" className="mt-10">
          <h2 id="feedback-h" className="text-xl font-semibold">Founder feedback</h2>
          <p className="mt-1 text-sm text-muted">Helps the module leader. It is not a grade, and the student doesn&apos;t see it.</p>
          {feedback ? <p className="mt-2">Rating {feedback.founder_rating}/5{feedback.comments ? `: ${feedback.comments}` : ""}</p> : null}
          {me === "venture" ? (
            <form action={submitFeedback} className="mt-3 max-w-xl space-y-3">
              <input type="hidden" name="id" value={id} />
              <Field label="How useful was the work? (1 to 5)" htmlFor="rating">
                <select id="rating" name="rating" defaultValue={feedback?.founder_rating ?? 4} className={inputClass}>
                  {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
                </select>
              </Field>
              <Field label="Comments for the module leader" htmlFor="comments">
                <textarea id="comments" name="comments" rows={3} maxLength={1500} defaultValue={feedback?.comments ?? ""} className={inputClass} />
              </Field>
              <Button type="submit" variant="secondary">{feedback ? "Update feedback" : "Send feedback"}</Button>
            </form>
          ) : null}
        </section>
      ) : null}

      {me === "academic" && pl.status === "live" ? (
        <form action={completePlacement} className="mt-10">
          <input type="hidden" name="id" value={id} />
          <Button type="submit">Mark complete (after you&apos;ve assessed the work)</Button>
        </form>
      ) : null}

      {me === "student" && pl.status === "completed" && b ? (
        <section aria-labelledby="cred-h" className="mt-10">
          <h2 id="cred-h" className="text-xl font-semibold">Your credential</h2>
          <ul className="mt-2 space-y-2">
            {(credentials ?? []).map((c) => (
              <li key={c.id}>
                <span className="font-semibold">{credentialLabels[c.credential_key]}</span>{" "}
                <Link className="text-accent underline" href={`/app/credentials/${c.id}/badge`} prefetch={false}>Download Open Badge (JSON)</Link>
              </li>
            ))}
          </ul>
          {credentialOptions(b.brief_type).filter((k) => !(credentials ?? []).some((c) => c.credential_key === k)).map((k) => (
            <form key={k} action={claimCredential} className="mt-3">
              <input type="hidden" name="id" value={id} />
              <input type="hidden" name="key" value={k} />
              <Button type="submit" variant="secondary">Claim {credentialLabels[k]}</Button>
            </form>
          ))}
        </section>
      ) : null}

      {me && !ended ? (
        <details className="mt-12 max-w-xl text-sm">
          <summary className="cursor-pointer text-muted">End this placement</summary>
          <form action={withdrawPlacement} className="mt-3 space-y-3">
            <input type="hidden" name="id" value={id} />
            <Field label="Why?" htmlFor="reason" hint="The module leader is told.">
              <textarea id="reason" name="reason" rows={3} required maxLength={500} aria-describedby="reason-hint" className={inputClass} />
            </Field>
            <Button type="submit" variant="danger">End placement</Button>
          </form>
        </details>
      ) : null}
    </>
  );
}
