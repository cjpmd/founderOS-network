"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

const schema = z.object({ id: z.string().uuid(), decision: z.enum(["accept", "decline"]) });

export async function answerIntro(form: FormData): Promise<void> {
  await requireMember("/app/intros");
  const parsed = schema.safeParse({ id: form.get("id"), decision: form.get("decision") });
  if (!parsed.success) return;
  const supabase = await createClient();
  // The database checks you're the recipient and the request is still open.
  await supabase.rpc("respond_intro", { p_id: parsed.data.id, p_accept: parsed.data.decision === "accept" });
  revalidatePath("/app/intros");
}

const checkin = z.object({ id: z.string().uuid(), outcome: z.enum(["met", "not_yet", "not_a_fit"]) });

/** The one-week check-in after an accepted introduction: did you meet? */
export async function recordCheckin(form: FormData): Promise<void> {
  await requireMember("/app/intros");
  const parsed = checkin.safeParse({ id: form.get("id"), outcome: form.get("outcome") });
  if (!parsed.success) return;
  const supabase = await createClient();
  await supabase.rpc("record_intro_checkin", { p_intro: parsed.data.id, p_outcome: parsed.data.outcome });
  revalidatePath("/app/intros");
  revalidatePath("/app");
}
