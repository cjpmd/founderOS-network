"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const decision = z.object({
  id: z.string().uuid(),
  decision: z.enum(["approve", "decline"]),
});

/** The database checks permission again; these actions just pass the decision on. */
export async function decideRole(form: FormData): Promise<void> {
  await requireUser("/app/approvals");
  const parsed = decision.safeParse({ id: form.get("id"), decision: form.get("decision") });
  if (!parsed.success) return;
  const supabase = await createClient();
  await supabase.rpc("decide_role", { p_id: parsed.data.id, p_approve: parsed.data.decision === "approve" });
  revalidatePath("/app/approvals");
}

export async function decideMember(form: FormData): Promise<void> {
  await requireUser("/app/approvals");
  const parsed = decision.safeParse({ id: form.get("id"), decision: form.get("decision") });
  if (!parsed.success) return;
  const supabase = await createClient();
  await supabase.rpc("decide_member", { p_user: parsed.data.id, p_approve: parsed.data.decision === "approve" });
  revalidatePath("/app/approvals");
}
