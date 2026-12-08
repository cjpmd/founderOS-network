"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export type SprintState = { status: "idle" | "ok" | "error"; message?: string };

const schema = z.object({
  members: z.array(z.string().uuid()).min(1, "Choose at least one person.").max(3, "Up to three people."),
  startsOn: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  weeks: z.coerce.number().int().min(2).max(4),
  eventId: z.union([z.literal(""), z.string().uuid()]),
});

export async function startSprint(_prev: SprintState, form: FormData): Promise<SprintState> {
  const user = await requireMember("/app/sprints");
  const parsed = schema.safeParse({
    members: form.getAll("members"),
    startsOn: form.get("startsOn"),
    weeks: form.get("weeks"),
    eventId: form.get("eventId") ?? "",
  });
  if (!parsed.success) return { status: "error", message: parsed.error.issues[0]?.message };
  const start = new Date(`${parsed.data.startsOn}T00:00:00Z`);
  const end = new Date(start.getTime() + parsed.data.weeks * 7 * 86_400_000);
  const supabase = await createClient();
  const { error } = await supabase.from("trial_sprints").insert({
    member_ids: [user.id, ...parsed.data.members],
    event_id: parsed.data.eventId || null,
    starts_on: parsed.data.startsOn,
    ends_on: end.toISOString().slice(0, 10),
    created_by: user.id,
  });
  if (error) return { status: "error", message: error.message.includes("introduced") ? error.message : "We couldn't start the sprint." };
  revalidatePath("/app/sprints");
  return { status: "ok", message: "Sprint started. Good luck." };
}

const outcome = z.object({ id: z.string().uuid(), outcome: z.enum(["continuing", "stopped"]) });

export async function recordOutcome(form: FormData): Promise<void> {
  await requireMember("/app/sprints");
  const parsed = outcome.safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  const supabase = await createClient();
  await supabase.from("trial_sprints").update({ outcome: parsed.data.outcome }).eq("id", parsed.data.id);
  revalidatePath("/app/sprints");
}
