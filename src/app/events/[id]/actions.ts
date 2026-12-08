"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

const uuid = z.string().uuid();

export async function registerForEvent(form: FormData): Promise<void> {
  const eventId = uuid.parse(form.get("eventId"));
  const user = await requireUser(`/events/${eventId}`);
  const supabase = await createClient();
  // The database puts you on the waiting list if the event is full.
  await supabase.from("event_registrations").insert({ event_id: eventId, user_id: user.id });
  revalidatePath(`/events/${eventId}`);
}

export async function cancelRegistration(form: FormData): Promise<void> {
  const eventId = uuid.parse(form.get("eventId"));
  const registrationId = uuid.parse(form.get("registrationId"));
  await requireUser(`/events/${eventId}`);
  const supabase = await createClient();
  // Deleting (rather than marking cancelled) lets the member register again later.
  await supabase.from("event_registrations").delete().eq("id", registrationId);
  revalidatePath(`/events/${eventId}`);
}
