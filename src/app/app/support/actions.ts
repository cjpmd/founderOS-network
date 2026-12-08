"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export async function requestSupport(form: FormData) {
  const user = await requireMember("/app/support");
  const p = z
    .object({ need: z.string().trim().min(10).max(2000), ventureId: z.union([z.literal(""), z.string().uuid()]) })
    .safeParse({ need: form.get("need"), ventureId: form.get("ventureId") ?? "" });
  if (!p.success) redirect(`/app/support?error=${encodeURIComponent("Tell us a little more about what you need.")}`);
  const supabase = await createClient();
  const { error } = await supabase
    .from("support_referrals")
    .insert({ user_id: user.id, need: p.data.need, venture_id: p.data.ventureId || null });
  revalidatePath("/app/support");
  redirect(error ? `/app/support?error=${encodeURIComponent("We couldn't send your request.")}` : "/app/support?sent=1");
}
