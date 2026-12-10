"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { startupRequests } from "@/config/requests";
import { parseTags } from "@/lib/format";
import { skillAreaLabels } from "@/lib/matching";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export type ProfileState = { status: "idle" | "ok" | "error"; message?: string };

const url = z.union([z.literal(""), z.string().trim().url().max(200).refine((u) => /^https:\/\//.test(u), "Use an https:// link")]);

const schema = z.object({
  displayName: z.string().trim().min(1, "Add your name").max(80),
  courseOrRole: z.string().trim().max(120),
  bio: z.string().trim().max(800),
  skills: z.string().max(600),
  sectors: z.string().max(300),
  lookingFor: z.enum(["co_founder", "join_venture", "early_hire", "internship", "none"]),
  hours: z.union([z.literal(""), z.coerce.number().int().min(0).max(60)]),
  linkedin: url,
  github: url,
  portfolio: url,
  visible: z.enum(["yes", "no"]),
  founderStage: z.union([z.literal(""), z.enum(["no_idea", "exploring", "idea", "building"])]),
  minPartnerHours: z.union([z.literal(""), z.coerce.number().int().min(0).max(60)]),
});

const pick = (form: FormData, key: string, allowed: string[], max = 12) =>
  [...new Set(form.getAll(key).map(String))].filter((v) => allowed.includes(v)).slice(0, max);

export async function saveProfile(_prev: ProfileState, form: FormData): Promise<ProfileState> {
  const user = await requireMember("/app/profile");
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) {
    return { status: "error", message: parsed.error.issues[0]?.message ?? "Check the form." };
  }
  const d = parsed.data;
  const areas = Object.keys(skillAreaLabels);
  const links = Object.fromEntries(
    (["linkedin", "github", "portfolio"] as const).filter((k) => d[k]).map((k) => [k, d[k]]),
  );
  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({
      display_name: d.displayName,
      course_or_role: d.courseOrRole,
      bio: d.bio,
      skills: parseTags(d.skills),
      sectors: parseTags(d.sectors, 6),
      looking_for: d.lookingFor,
      hours_per_week: d.hours === "" ? null : d.hours,
      links,
      visible_in_browse: d.visible === "yes",
      skill_areas: pick(form, "skillAreas", areas, 3),
      wants_skill_areas: pick(form, "wantsSkillAreas", areas, 3),
      founder_stage: d.founderStage || null,
      min_partner_hours: d.minPartnerHours === "" ? null : d.minPartnerHours,
      request_ids: pick(form, "requestIds", startupRequests.map((r) => r.id)),
      last_active_at: new Date().toISOString(),
    })
    .eq("user_id", user.id);
  if (error) return { status: "error", message: "We couldn't save your profile." };
  revalidatePath("/app/profile");
  revalidatePath("/app/people");
  revalidatePath("/app");
  return { status: "ok", message: "Saved." };
}
