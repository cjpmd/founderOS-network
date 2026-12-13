"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const PATH = "/app/give";
export type GiveState = { status: "idle" | "error" | "saved"; message?: string };

const pillars = ["legal_ip", "finance_funding", "project_management", "hr_operations", "commercialisation_design"] as const;

const offerSchema = z.object({
  id: z.union([z.literal(""), z.string().uuid()]),
  kind: z.enum(["office_hours", "mentoring", "masterclass", "pro_bono", "clinic"]),
  title: z.string().trim().min(4, "Give your offer a title.").max(120),
  description: z.string().trim().min(20, "Describe what you'll do in a sentence or two.").max(1500),
  pillar: z.enum(pillars),
  stages: z.array(z.enum(["spark", "foundation", "scale"])),
  format: z.enum(["online", "in_person", "either"]),
  location: z.string().trim().max(120),
  sessionLength: z.string().trim().max(60),
  places: z.coerce.number().int().min(1, "Offer at least one place a term.").max(50),
  forOrg: z.enum(["yes", "no"]),
  code: z.literal("yes", { message: "Agree to the giver code." }),
});

export async function saveOffer(_prev: GiveState, form: FormData): Promise<GiveState> {
  await requireUser(PATH);
  const p = offerSchema.safeParse({
    id: form.get("id") ?? "",
    kind: form.get("kind"),
    title: form.get("title"),
    description: form.get("description"),
    pillar: form.get("pillar"),
    stages: form.getAll("stages"),
    format: form.get("format"),
    location: form.get("location") ?? "",
    sessionLength: form.get("sessionLength") ?? "",
    places: form.get("places"),
    forOrg: form.get("forOrg") ?? "no",
    code: form.get("code"),
  });
  if (!p.success) return { status: "error", message: p.error.issues[0]?.message };
  const d = p.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("save_offer", {
    p_id: d.id || null, p_kind: d.kind, p_title: d.title, p_description: d.description, p_pillar: d.pillar,
    p_stages: d.stages, p_format: d.format, p_location: d.location, p_session_length: d.sessionLength,
    p_places: d.places, p_for_org: d.forOrg === "yes",
  });
  if (error) return { status: "error", message: error.message };
  revalidatePath(PATH);
  revalidatePath("/offers");
  redirect(`${PATH}?saved=offer#offers`);
}

async function run(fn: string, args: Record<string, unknown>, anchor = "") {
  await requireUser(PATH);
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  revalidatePath(PATH);
  revalidatePath("/offers");
  if (error) redirect(`${PATH}?error=${encodeURIComponent(error.message)}${anchor}`);
  redirect(`${PATH}${anchor}`);
}

export async function setOfferStatus(form: FormData) {
  const p = z.object({ id: z.string().uuid(), status: z.enum(["live", "paused", "ended"]) }).parse(Object.fromEntries(form));
  await run("set_offer_status", { p_id: p.id, p_status: p.status }, "#offers");
}

export async function respondToRequest(form: FormData) {
  const p = z.object({ id: z.string().uuid(), decision: z.enum(["accept", "decline"]), note: z.string().trim().max(600).default("") })
    .parse(Object.fromEntries(form));
  await run("respond_offer_request", { p_id: p.id, p_accept: p.decision === "accept", p_note: p.note }, "#requests");
}

export async function completeRequest(form: FormData) {
  const p = z.object({ id: z.string().uuid(), hours: z.coerce.number().min(0.5).max(40) }).safeParse(Object.fromEntries(form));
  if (!p.success) redirect(`${PATH}?error=${encodeURIComponent("Log between half an hour and 40 hours.")}#requests`);
  await run("complete_offer_request", { p_id: p.data.id, p_hours: p.data.hours }, "#requests");
}

const profileSchema = z.object({
  jobTitle: z.string().trim().max(120),
  alumni: z.union([z.literal(""), z.string().uuid()]),
  year: z.union([z.literal(""), z.coerce.number().int().min(1950, "Check the year.").max(new Date().getFullYear(), "Check the year.")]),
  show: z.enum(["yes", "no"]),
});

export async function saveGiverProfile(_prev: GiveState, form: FormData): Promise<GiveState> {
  const user = await requireUser(PATH);
  const p = profileSchema.safeParse({
    jobTitle: form.get("jobTitle") ?? "", alumni: form.get("alumni") ?? "", year: form.get("year") ?? "", show: form.get("show") ?? "no",
  });
  if (!p.success) return { status: "error", message: p.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase.from("experts").update({
    job_title: p.data.jobTitle,
    alumni_university_id: p.data.alumni || null,
    graduation_year: p.data.year === "" ? null : p.data.year,
    show_on_wall: p.data.show === "yes",
  }).eq("user_id", user.id);
  if (error) return { status: "error", message: "We couldn't save your profile." };
  revalidatePath(PATH);
  revalidatePath("/give");
  return { status: "saved", message: "Saved." };
}

const orgSchema = z.object({
  name: z.string().trim().min(2, "Add your organisation's name.").max(120),
  website: z.union([z.literal(""), z.string().trim().url("Check the website address, including https://").max(200)]),
  sector: z.enum(["legal", "accounting", "finance", "consulting", "technology", "design_marketing", "property", "other"]),
  hours: z.coerce.number().int().min(1, "Pledge at least an hour a year.").max(2000),
  note: z.string().trim().max(600),
  alumniLed: z.enum(["yes", "no"]),
  show: z.enum(["yes", "no"]),
});

export async function pledgeOrganisation(_prev: GiveState, form: FormData): Promise<GiveState> {
  await requireUser(PATH);
  const p = orgSchema.safeParse({
    name: form.get("name"), website: form.get("website") ?? "", sector: form.get("sector"), hours: form.get("hours"),
    note: form.get("note") ?? "", alumniLed: form.get("alumniLed") ?? "no", show: form.get("show") ?? "no",
  });
  if (!p.success) return { status: "error", message: p.error.issues[0]?.message };
  const d = p.data;
  const supabase = await createClient();
  const { error } = await supabase.rpc("pledge_organisation", {
    p_name: d.name, p_website: d.website, p_sector: d.sector, p_hours: d.hours, p_note: d.note,
    p_alumni_led: d.alumniLed === "yes", p_show: d.show === "yes",
  });
  if (error) return { status: "error", message: error.message };
  revalidatePath(PATH);
  revalidatePath("/give");
  return { status: "saved", message: "Saved. The network team will confirm your organisation." };
}

export async function joinOrganisation(form: FormData) {
  const id = z.string().uuid().parse(form.get("id"));
  await run("join_supporter_org", { p_org: id }, "#organisation");
}
