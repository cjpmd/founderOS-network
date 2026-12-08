"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { requestableRoles } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";

export type RoleState = { status: "idle" | "ok" | "error"; message?: string };

const schema = z.object({
  role: z.enum(["academic", "expert", "university_admin", "funder_partner"]),
  universityId: z.string().uuid().optional(),
  note: z.string().trim().max(500).optional(),
});

export async function requestRole(_prev: RoleState, form: FormData): Promise<RoleState> {
  const user = await requireUser("/app/request-role");
  const parsed = schema.safeParse({
    role: form.get("role"),
    universityId: form.get("universityId") || undefined,
    note: form.get("note") || undefined,
  });
  if (!parsed.success) return { status: "error", message: "Choose a role." };
  const def = requestableRoles.find((r) => r.role === parsed.data.role)!;
  if (def.needsUniversity && !parsed.data.universityId) {
    return { status: "error", message: "Choose your university." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("user_roles").insert({
    user_id: user.id,
    role: parsed.data.role,
    university_id: def.needsUniversity ? parsed.data.universityId : null,
    note: parsed.data.note ?? "",
  });
  if (error) {
    return {
      status: "error",
      message: error.code === "23505" ? "You've already requested this role." : "We couldn't save your request.",
    };
  }
  revalidatePath("/app");
  return { status: "ok", message: "Request sent. You'll get an email when it's decided." };
}
