"use server";

import { z } from "zod";
import { createPublicClient } from "@/lib/supabase/public";

export type FunderState = { status: "idle" | "error" | "sent"; message?: string };

const schema = z.object({
  name: z.string().trim().min(2, "Add your name.").max(120),
  organisation: z.string().trim().min(2, "Add your organisation.").max(160),
  email: z.string().trim().toLowerCase().email("Enter a valid email address.").max(200),
  type: z.enum(["angel", "vc", "fund", "corporate", "other"]),
  message: z.string().trim().max(1500),
  consent: z.literal("yes", { message: "Confirm we can store your details to contact you." }),
});

export async function submitFunderInterest(_prev: FunderState, form: FormData): Promise<FunderState> {
  // Honeypot: people never see this field, so anything in it is a bot.
  if (String(form.get("website") ?? "") !== "") return { status: "sent" };
  const p = schema.safeParse(Object.fromEntries(form));
  if (!p.success) return { status: "error", message: p.error.issues[0]?.message };
  const supabase = await createPublicClient();
  if (!supabase) {
    return {
      status: "error",
      message: process.env.PREVIEW_MODE === "true"
        ? "This is a preview of the website, so the form doesn't send anything yet."
        : "The form isn't available right now. Please email us instead.",
    };
  }
  const { name, organisation, email, type, message } = p.data;
  const { error } = await supabase.from("funder_interest").insert({ name, organisation, email, type, message });
  if (error) return { status: "error", message: "We couldn't send that. Please try again or email us." };
  return { status: "sent" };
}
