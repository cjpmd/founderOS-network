"use server";

import { redirect } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type DeleteState = { status: "idle" | "error"; message?: string };

export async function deleteAccount(_prev: DeleteState, form: FormData): Promise<DeleteState> {
  await requireUser("/app/account");
  if (String(form.get("confirm") ?? "").trim().toLowerCase() !== "delete my account") {
    return { status: "error", message: "Type “delete my account” to confirm." };
  }
  if (process.env.DEMO_MODE === "true") {
    return { status: "error", message: "Deleting accounts is turned off on the demo site, so the demo people stay available for everyone." };
  }
  const supabase = await createClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) return { status: "error", message: error.message };
  await supabase.auth.signOut();
  redirect("/account-deleted");
}
