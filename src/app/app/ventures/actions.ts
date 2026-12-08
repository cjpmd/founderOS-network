"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export type VentureState = { status: "idle" | "error"; message?: string };

const schema = z.object({
  name: z.string().trim().min(2, "Give your venture a name.").max(80),
  oneLiner: z.string().trim().max(160),
  stage: z.enum(["idea", "validating", "building", "launched", "trading"]),
  staffVenture: z.enum(["yes", "no"]).optional(),
});

export async function createVenture(_prev: VentureState, form: FormData): Promise<VentureState> {
  const user = await requireMember("/app/ventures");
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("ventures")
    .insert({
      name: parsed.data.name,
      one_liner: parsed.data.oneLiner,
      stage: parsed.data.stage,
      university_id: user.profile?.university_id,
      is_staff_venture: parsed.data.staffVenture === "yes",
      owner_user_id: user.id,
    })
    .select("id")
    .single();
  if (error || !data) return { status: "error", message: "We couldn't create the venture." };
  revalidatePath("/app/ventures");
  redirect(`/app/ventures/${data.id}`);
}

const decision = z.object({ id: z.string().uuid(), decision: z.enum(["accept", "decline"]), ventureId: z.string().uuid() });

export async function answerApplication(form: FormData): Promise<void> {
  await requireMember("/app/ventures");
  const parsed = decision.safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  const supabase = await createClient();
  await supabase.rpc("respond_application", { p_id: parsed.data.id, p_accept: parsed.data.decision === "accept" });
  revalidatePath(`/app/ventures/${parsed.data.ventureId}`);
}

const pillarEnum = z.enum(["legal_ip", "finance_funding", "project_management", "hr_operations", "commercialisation_design"]);

export async function askForExpert(form: FormData) {
  const p = z
    .object({ ventureId: z.string().uuid(), pillar: pillarEnum, need: z.string().trim().min(10).max(1500) })
    .safeParse(Object.fromEntries(form));
  const back = `/app/ventures/${String(form.get("ventureId"))}`;
  if (!p.success) redirect(`${back}?error=${encodeURIComponent("Describe what you need in at least a sentence.")}`);
  const user = await requireMember(back);
  const supabase = await createClient();
  const { error } = await supabase
    .from("expert_requests")
    .insert({ venture_id: p.data.ventureId, requested_by: user.id, pillar: p.data.pillar, need: p.data.need });
  revalidatePath(back);
  redirect(error ? `${back}?error=${encodeURIComponent("We couldn't send your request.")}` : `${back}?sent=expert`);
}

export async function signOffStory(form: FormData) {
  const id = z.string().uuid().parse(form.get("id"));
  const back = `/app/ventures/${z.string().uuid().parse(form.get("ventureId"))}`;
  await requireMember(back);
  const supabase = await createClient();
  const { error } = await supabase.rpc("sign_off_story", { p_id: id });
  revalidatePath(back);
  redirect(error ? `${back}?error=${encodeURIComponent(error.message)}` : `${back}?sent=signoff`);
}
