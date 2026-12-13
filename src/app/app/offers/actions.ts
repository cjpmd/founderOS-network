"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

const PATH = "/app/offers";
export type AskState = { status: "idle" | "error"; message?: string };

const askSchema = z.object({
  offer: z.string().uuid(),
  venture: z.union([z.literal(""), z.string().uuid()]),
  note: z.string().trim().min(10, "Say what you need in a sentence or two.").max(1000),
  ack: z.literal("yes", { message: "Confirm you understand this is general guidance." }),
});

export async function askForHelp(_prev: AskState, form: FormData): Promise<AskState> {
  await requireMember(PATH);
  const p = askSchema.safeParse({
    offer: form.get("offer"), venture: form.get("venture") ?? "", note: form.get("note"), ack: form.get("ack"),
  });
  if (!p.success) return { status: "error", message: p.error.issues[0]?.message };
  const supabase = await createClient();
  const { error } = await supabase.rpc("request_offer", { p_offer: p.data.offer, p_venture: p.data.venture || null, p_note: p.data.note });
  if (error) return { status: "error", message: error.message };
  revalidatePath(PATH);
  revalidatePath("/offers");
  redirect(`${PATH}?sent=1`);
}

async function run(fn: string, args: Record<string, unknown>) {
  await requireMember(PATH);
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  revalidatePath(PATH);
  if (error) redirect(`${PATH}?error=${encodeURIComponent(error.message)}`);
  redirect(PATH);
}

export async function withdraw(form: FormData) {
  await run("withdraw_offer_request", { p_id: z.string().uuid().parse(form.get("id")) });
}

export async function rate(form: FormData) {
  const p = z.object({
    id: z.string().uuid(),
    rating: z.coerce.number().int().min(1).max(5),
    feedback: z.string().trim().max(1000).default(""),
  }).safeParse(Object.fromEntries(form));
  if (!p.success) redirect(`${PATH}?error=${encodeURIComponent("Choose a rating from 1 to 5.")}`);
  await run("rate_offer_request", { p_id: p.data.id, p_rating: p.data.rating, p_feedback: p.data.feedback });
}
