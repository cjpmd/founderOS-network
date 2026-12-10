"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { courses } from "@/config/courses";
import { parseTags } from "@/lib/format";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export type BriefState = { status: "idle" | "error"; message?: string };

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose a date.");
const schema = z
  .object({
    ventureId: z.string().uuid(),
    title: z.string().trim().min(5, "Add a title.").max(100),
    problem: z.string().trim().min(30, "Describe the problem in a few sentences.").max(2000),
    deliverable: z.string().trim().min(10, "Say what the student hands over.").max(600),
    briefType: z.enum(["financial_model", "market_sizing", "legal_research", "brand_ux", "software_prototype", "regulatory_pathway", "consultancy_report", "internship", "other"]),
    minLevel: z.enum(["UG1", "UG2", "UG3", "UG4", "PG"]),
    skills: z.string().max(400),
    hours: z.coerce.number().int().min(5).max(300),
    windowStart: date,
    windowEnd: date,
    confidentiality: z.enum(["open", "members", "nda"]),
    creditNote: z.string().trim().max(600).optional(),
    ipPosition: z.enum(["default_licence", "other"]),
    ipNote: z.string().trim().max(500).optional(),
  })
  .refine((d) => d.windowEnd > d.windowStart, { message: "The end date must be after the start date." })
  .refine((d) => d.ipPosition === "default_licence" || (d.ipNote ?? "").length > 10, { message: "Describe the IP arrangement you're proposing." });

export async function postBrief(_prev: BriefState, form: FormData): Promise<BriefState> {
  const user = await requireMember("/app/briefs/new");
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const d = parsed.data;
  const known = new Set(courses.map((c) => c.code));
  const courseCodes = [...new Set(form.getAll("courses").map(String))].filter((c) => known.has(c));
  const supabase = await createClient();
  const row = {
    venture_id: d.ventureId,
    title: d.title,
    problem: d.problem,
    deliverable: d.deliverable,
    brief_type: d.briefType,
    min_level: d.minLevel,
    skills: parseTags(d.skills),
    hours: d.hours,
    window_start: d.windowStart,
    window_end: d.windowEnd,
    confidentiality: d.confidentiality,
    ip_position: d.ipPosition,
    ip_position_note: d.ipNote ?? "",
    contact_user_id: user.id,
    created_by: user.id,
  };
  let { data, error } = await supabase
    .from("briefs")
    .insert({ ...row, course_codes: courseCodes, credit_note: d.creditNote ?? "" })
    .select("id")
    .single();
  // Databases without the 2026-12-10 migration don't have the course columns yet.
  if (error?.code === "PGRST204" || error?.code === "42703") {
    ({ data, error } = await supabase.from("briefs").insert(row).select("id").single());
  }
  if (error || !data) return { status: "error", message: "We couldn't save the brief. Are you in this venture's team?" };
  await supabase.rpc("submit_brief", { p_id: data.id });
  revalidatePath(`/app/ventures/${d.ventureId}`);
  redirect(`/app/ventures/${d.ventureId}`);
}

export async function closeBrief(form: FormData): Promise<void> {
  await requireMember("/app/ventures");
  const id = z.string().uuid().parse(form.get("id"));
  const ventureId = z.string().uuid().parse(form.get("ventureId"));
  const supabase = await createClient();
  await supabase.rpc("close_brief", { p_id: id });
  revalidatePath(`/app/ventures/${ventureId}`);
}
