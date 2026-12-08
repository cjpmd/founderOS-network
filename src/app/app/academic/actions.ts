"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { parseTags } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";

async function requireAcademic() {
  const user = await requireUser("/app/academic");
  if (!user.has("academic") && !user.universityAdminFor.length && !user.isAdmin) redirect("/app");
  return user;
}

/** Runs a database action and sends any message back to the page. */
async function run(fn: string, args: Record<string, unknown>) {
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  revalidatePath("/app/academic");
  if (error) redirect(`/app/academic?error=${encodeURIComponent(error.message)}`);
}

const uuid = z.string().uuid();

export async function decideSuggestion(form: FormData) {
  await requireAcademic();
  const p = z.object({ id: uuid, decision: z.enum(["approve", "dismiss"]) }).parse(Object.fromEntries(form));
  await run("decide_suggestion", { p_id: p.id, p_approve: p.decision === "approve" });
}

export async function decideEnrolment(form: FormData) {
  await requireAcademic();
  const p = z.object({ moduleId: uuid, userId: uuid, decision: z.enum(["confirm", "remove"]) }).parse(Object.fromEntries(form));
  await run("confirm_enrolment", { p_module: p.moduleId, p_user: p.userId, p_confirm: p.decision === "confirm" });
}

export async function decidePlacement(form: FormData) {
  await requireAcademic();
  const p = z.object({ id: uuid, decision: z.enum(["approve", "decline"]) }).parse(Object.fromEntries(form));
  await run("decide_placement", { p_id: p.id, p_approve: p.decision === "approve" });
}

export async function allocateStudent(form: FormData) {
  await requireAcademic();
  const p = z.object({ briefId: uuid, moduleId: uuid, studentId: uuid }).parse(Object.fromEntries(form));
  await run("allocate_student", { p_brief: p.briefId, p_module: p.moduleId, p_student: p.studentId });
}

export type ModuleState = { status: "idle" | "error"; message?: string };

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Choose the module's dates.");
const moduleSchema = z
  .object({
    universityId: uuid,
    code: z.string().trim().min(2).max(20),
    title: z.string().trim().min(3).max(120),
    credits: z.coerce.number().int().min(1).max(120),
    level: z.enum(["UG1", "UG2", "UG3", "UG4", "PG"]),
    semester: z.string().trim().max(40),
    startsOn: date,
    endsOn: date,
    studentHours: z.coerce.number().int().min(1).max(600),
    assessmentType: z.enum(["report", "consultancy", "design_output", "reflective_log", "software", "other"]),
    learningOutcomes: z.string().max(800),
    skills: z.string().max(400),
    places: z.coerce.number().int().min(0).max(200),
    crossUniversity: z.enum(["yes", "no"]),
    allocationMode: z.enum(["student_applies", "leader_allocates"]),
  })
  .refine((d) => d.endsOn > d.startsOn, { message: "The end date must be after the start date." });

export async function createModule(_prev: ModuleState, form: FormData): Promise<ModuleState> {
  const user = await requireAcademic();
  const parsed = moduleSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const d = parsed.data;
  const supabase = await createClient();
  const { error } = await supabase.from("modules").insert({
    university_id: d.universityId,
    code: d.code,
    title: d.title,
    credits: d.credits,
    level: d.level,
    semester: d.semester,
    starts_on: d.startsOn,
    ends_on: d.endsOn,
    student_hours: d.studentHours,
    assessment_type: d.assessmentType,
    learning_outcomes: parseTags(d.learningOutcomes, 15),
    skills_students_bring: parseTags(d.skills),
    places: d.places,
    allow_cross_university: d.crossUniversity === "yes",
    allocation_mode: d.allocationMode,
    owner_academic_id: user.id,
  });
  if (error) return { status: "error", message: "We couldn't save the module. You need the module leader role for that university." };
  revalidatePath("/app/academic");
  redirect("/app/academic");
}
