"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export type IntroState = { status: "idle" | "ok" | "error"; message?: string };

const schema = z.object({ toUser: z.string().uuid(), note: z.string().trim().min(10, "Write a sentence or two.").max(600) });

export async function requestIntro(_prev: IntroState, form: FormData): Promise<IntroState> {
  const user = await requireMember("/app/people");
  const parsed = schema.safeParse({ toUser: form.get("toUser"), note: form.get("note") });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase
    .from("intro_requests")
    .insert({ from_user: user.id, to_user: parsed.data.toUser, note: parsed.data.note });
  if (error) {
    const message = error.message.includes("10 introduction requests")
      ? "You've sent 10 requests this week. Try again in a few days."
      : error.code === "23505"
        ? "You've already asked for this introduction."
        : "We couldn't send the request. They may have hidden their profile.";
    return { status: "error", message };
  }
  revalidatePath(`/app/people/${parsed.data.toUser}`);
  revalidatePath("/app/intros");
  return { status: "ok", message: "Request sent. We'll email you if they accept." };
}
