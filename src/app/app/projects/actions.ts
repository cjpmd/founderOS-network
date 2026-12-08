"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export async function joinModule(form: FormData): Promise<void> {
  const user = await requireMember("/app/projects");
  const moduleId = z.string().uuid().safeParse(form.get("moduleId"));
  if (!moduleId.success) return;
  const supabase = await createClient();
  await supabase.from("module_enrolments").insert({ module_id: moduleId.data, user_id: user.id });
  revalidatePath("/app/projects");
}

export async function applyForBrief(form: FormData): Promise<void> {
  await requireMember("/app/projects");
  const parsed = z.object({ briefId: z.string().uuid(), moduleId: z.string().uuid() }).safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("apply_for_brief", { p_brief: parsed.data.briefId, p_module: parsed.data.moduleId });
  if (error) redirect(`/app/projects?error=${encodeURIComponent(error.message)}`);
  revalidatePath("/app/projects");
  redirect(`/app/placements/${data}`);
}
