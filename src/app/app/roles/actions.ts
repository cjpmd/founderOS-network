"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { parseTags } from "@/lib/format";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export type FormState = { status: "idle" | "ok" | "error"; message?: string };

const postSchema = z.object({
  ventureId: z.string().uuid("Choose a venture."),
  title: z.string().trim().min(3, "Add a title.").max(80),
  description: z.string().trim().min(20, "Describe the role in a few sentences.").max(2000),
  type: z.enum(["co_founder", "early_hire", "internship", "project"]),
  pay: z.enum(["paid", "unpaid", "equity"]),
  commitment: z.string().trim().max(120),
  skills: z.string().max(400),
  closesOn: z.union([z.literal(""), z.string().regex(/^\d{4}-\d{2}-\d{2}$/)]),
  showPublicly: z.enum(["yes"]).optional(),
});

export async function postRole(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requireMember("/app/roles/new");
  const parsed = postSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const d = parsed.data;
  if (d.type === "co_founder" && d.pay === "unpaid") {
    return { status: "error", message: "Co-founder roles are usually equity or paid. Choose one of those." };
  }
  const supabase = await createClient();
  const { error } = await supabase.from("roles_posts").insert({
    venture_id: d.ventureId,
    title: d.title,
    description: d.description,
    type: d.type,
    pay: d.pay,
    commitment: d.commitment,
    skills: parseTags(d.skills),
    closes_on: d.closesOn || null,
    created_by: user.id,
    show_publicly: d.showPublicly === "yes",
  });
  if (error) return { status: "error", message: "We couldn't post the role. Are you in this venture's team?" };
  revalidatePath(`/app/ventures/${d.ventureId}`);
  redirect(`/app/ventures/${d.ventureId}`);
}

const applySchema = z.object({
  postId: z.string().uuid(),
  note: z.string().trim().min(20, "Say a little about why you're a good fit.").max(1000),
});

export async function applyForRole(_prev: FormState, form: FormData): Promise<FormState> {
  const user = await requireMember("/app/roles");
  const parsed = applySchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase
    .from("role_applications")
    .insert({ role_post_id: parsed.data.postId, user_id: user.id, note: parsed.data.note });
  if (error) {
    return { status: "error", message: error.code === "23505" ? "You've already applied." : "We couldn't send your application." };
  }
  revalidatePath(`/app/roles/${parsed.data.postId}`);
  return { status: "ok", message: "Application sent. We'll email you when the founder decides." };
}

export async function withdrawApplication(form: FormData): Promise<void> {
  await requireMember("/app/roles");
  const id = z.string().uuid().parse(form.get("id"));
  const postId = z.string().uuid().parse(form.get("postId"));
  const supabase = await createClient();
  await supabase.rpc("withdraw_application", { p_id: id });
  revalidatePath(`/app/roles/${postId}`);
}
