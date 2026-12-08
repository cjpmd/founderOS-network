"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type ExpertState = { status: "idle" | "error"; message?: string };

const pillars = ["legal_ip", "finance_funding", "project_management", "hr_operations", "commercialisation_design"] as const;
const formats = ["one_off", "mentor_team", "workshop"] as const;

const schema = z.object({
  organisation: z.string().trim().min(2, "Add your organisation.").max(120),
  universityId: z.union([z.literal(""), z.string().uuid()]),
  tags: z.array(z.enum(pillars)).min(1, "Choose at least one area."),
  formats: z.array(z.enum(formats)).min(1, "Choose at least one way of helping."),
  hours: z.coerce.number().int().min(1, "Offer at least an hour a term.").max(100),
  coi: z.string().trim().max(1000),
  coiConfirmed: z.literal("yes", { message: "Confirm the conflict-of-interest statement." }),
});

export async function applyAsExpert(_prev: ExpertState, form: FormData): Promise<ExpertState> {
  const user = await requireUser("/app/expert");
  const parsed = schema.safeParse({
    organisation: form.get("organisation"),
    universityId: form.get("universityId") ?? "",
    tags: form.getAll("tags"),
    formats: form.getAll("formats"),
    hours: form.get("hours"),
    coi: form.get("coi") ?? "",
    coiConfirmed: form.get("coiConfirmed"),
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("experts").insert({
    user_id: user.id,
    organisation: d.organisation,
    university_id: d.universityId || null,
    expertise_tags: d.tags,
    formats: d.formats,
    hours_per_term: d.hours,
    coi_declaration: d.coi,
    coi_confirmed: true,
  });
  if (error) return { status: "error", message: error.code === "23505" ? "You've already applied." : "We couldn't save your application." };
  revalidatePath("/app/expert");
  redirect("/app/expert");
}

async function run(fn: string, args: Record<string, unknown>) {
  await requireUser("/app/expert");
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  revalidatePath("/app/expert");
  if (error) redirect(`/app/expert?error=${encodeURIComponent(error.message)}`);
}

export async function declineRequest(form: FormData) {
  await run("decline_expert_request", { p_request: z.string().uuid().parse(form.get("id")) });
}

export async function completeRequest(form: FormData) {
  const p = z.object({ id: z.string().uuid(), hours: z.coerce.number().min(0.5).max(40) }).safeParse(Object.fromEntries(form));
  if (!p.success) redirect(`/app/expert?error=${encodeURIComponent("Log between half an hour and 40 hours.")}`);
  await run("complete_expert_request", { p_request: p.data.id, p_hours: p.data.hours });
}
