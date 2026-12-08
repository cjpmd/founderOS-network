"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const uuid = z.string().uuid();

async function run(placementId: string, fn: string, args: Record<string, unknown>) {
  await requireUser(`/app/placements/${placementId}`);
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  revalidatePath(`/app/placements/${placementId}`);
  if (error) redirect(`/app/placements/${placementId}?error=${encodeURIComponent(error.message)}`);
}

export async function acceptAgreement(form: FormData) {
  const id = uuid.parse(form.get("id"));
  await run(id, "accept_agreement", { p_placement: id });
}

export async function saveSafetyChecklist(form: FormData) {
  const id = uuid.parse(form.get("id"));
  const onSite = form.get("onSite") === "yes";
  const checklist = {
    insurance: form.get("insurance") === "on",
    health_and_safety: form.get("health_and_safety") === "on",
    risk_assessment: form.get("risk_assessment") === "on",
  };
  await run(id, "set_safety_checklist", { p_placement: id, p_on_site: onSite, p_checklist: checklist });
}

export async function submitCheckin(form: FormData) {
  const p = z
    .object({ id: uuid, stage: z.enum(["start", "mid", "end"]), onTrack: z.enum(["yes", "no"]), note: z.string().trim().max(1000).optional() })
    .parse(Object.fromEntries(form));
  await run(p.id, "submit_checkin", {
    p_placement: p.id,
    p_stage: p.stage,
    p_responses: { on_track: p.onTrack === "yes", note: p.note ?? "" },
  });
}

export async function submitFeedback(form: FormData) {
  const p = z.object({ id: uuid, rating: z.coerce.number().int().min(1).max(5), comments: z.string().trim().max(1500) }).parse(Object.fromEntries(form));
  await run(p.id, "submit_feedback", { p_placement: p.id, p_rating: p.rating, p_comments: p.comments });
}

export async function completePlacement(form: FormData) {
  const id = uuid.parse(form.get("id"));
  await run(id, "complete_placement", { p_placement: id });
}

export async function withdrawPlacement(form: FormData) {
  const p = z.object({ id: uuid, reason: z.string().trim().min(3, "Say briefly why.").max(500) }).safeParse(Object.fromEntries(form));
  if (!p.success) redirect(`/app/placements/${form.get("id")}?error=${encodeURIComponent("Say briefly why you're ending the placement.")}`);
  await run(p.data.id, "withdraw_placement", { p_placement: p.data.id, p_reason: p.data.reason });
}

export async function claimCredential(form: FormData) {
  const p = z.object({ id: uuid, key: z.string().regex(/^[a-z_]+$/) }).parse(Object.fromEntries(form));
  await run(p.id, "claim_credential", { p_placement: p.id, p_key: p.key });
}
