import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Button, Card, Field, Notice, PageHeader, inputClass } from "@/components/ui";
import { adminWrite } from "@/lib/admin";
import { eventTypeLabels, formatDateTime, ukLocalToIso } from "@/lib/format";
import { requireAdmin } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Events admin", robots: { index: false } };

const PATH = "/admin/events";
const audienceLabels: Record<string, string> = { members: "Network members", public: "Anyone (guests can register)", funders: "Invited funders" };

type Row = {
  id: string; type: string; title: string; starts_at: string; capacity: number | null; is_published: boolean;
  event_registrations: { status: string }[];
};

const schema = z.object({
  title: z.string().trim().min(3, "Give the event a title.").max(140),
  type: z.enum(["matching_night", "founder_trek", "showcase", "workshop"]),
  description: z.string().trim().max(3000),
  startsAt: z.string(),
  endsAt: z.string(),
  venue: z.string().trim().max(200),
  capacity: z.union([z.literal(""), z.coerce.number().int().min(1).max(2000)]),
  audiences: z.array(z.enum(["members", "public", "funders"])).min(1, "Choose who it's for."),
  publish: z.enum(["yes"]).optional(),
});

async function createEvent(form: FormData) {
  "use server";
  const p = schema.safeParse({ ...Object.fromEntries(form), audiences: form.getAll("audiences") });
  const fail = (m: string) => redirect(`${PATH}?error=${encodeURIComponent(m)}`);
  if (!p.success) fail(p.error.issues[0]?.message ?? "Check the form.");
  const d = p.data!;
  const starts = ukLocalToIso(d.startsAt);
  const ends = d.endsAt ? ukLocalToIso(d.endsAt) : null;
  if (!starts) fail("Add a start date and time.");
  if (ends && ends <= starts!) fail("The event must end after it starts.");
  await adminWrite(PATH, (s) => s.from("events").insert({
    title: d.title, type: d.type, description: d.description, starts_at: starts, ends_at: ends, venue: d.venue,
    capacity: d.capacity === "" ? null : d.capacity, audiences: d.audiences, is_published: d.publish === "yes",
  }));
}

async function togglePublished(form: FormData) {
  "use server";
  const p = z.object({ id: z.string().uuid(), to: z.enum(["yes", "no"]) }).parse(Object.fromEntries(form));
  await adminWrite(PATH, (s) => s.from("events").update({ is_published: p.to === "yes" }).eq("id", p.id));
}

async function removeEvent(form: FormData) {
  "use server";
  const id = z.string().uuid().parse(form.get("id"));
  await adminWrite(PATH, (s) => s.from("events").delete().eq("id", id));
}

export default async function AdminEvents({ searchParams }: PageProps<"/admin/events">) {
  await requireAdmin(PATH);
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("events")
    .select("id, type, title, starts_at, capacity, is_published, event_registrations(status)")
    .order("starts_at")
    .returns<Row[]>();
  return (
    <>
      <PageHeader title="Events" intro="Create events, see registrations and print the attendee sheet. When someone cancels, the first person waiting gets their place and an email." />
      {error ? <div className="mb-6"><Notice tone="error">{String(error)}</Notice></div> : null}
      <ul className="space-y-3">
        {(data ?? []).map((e) => {
          const registered = e.event_registrations.filter((r) => r.status === "registered").length;
          const waiting = e.event_registrations.filter((r) => r.status === "waitlist").length;
          return (
            <li key={e.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="font-semibold">{e.title}{e.is_published ? "" : <span className="font-normal text-muted"> · hidden</span>}</p>
                  <p className="text-sm text-muted">
                    {eventTypeLabels[e.type]} · {formatDateTime(e.starts_at)} · {registered}
                    {e.capacity ? ` of ${e.capacity}` : ""} registered{waiting ? `, ${waiting} waiting` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <Link href={`/admin/events/${e.id}/sheet`} className="text-sm font-semibold text-accent underline">
                    Who&apos;s in the room sheet
                  </Link>
                  <form action={togglePublished}>
                    <input type="hidden" name="id" value={e.id} />
                    <input type="hidden" name="to" value={e.is_published ? "no" : "yes"} />
                    <Button type="submit" variant="secondary">{e.is_published ? "Hide" : "Publish"}</Button>
                  </form>
                  {registered + waiting === 0 ? (
                    <form action={removeEvent}>
                      <input type="hidden" name="id" value={e.id} />
                      <button type="submit" className="text-sm text-muted underline">Delete</button>
                    </form>
                  ) : null}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>

      <section aria-labelledby="new-h" className="mt-10">
        <h2 id="new-h" className="text-xl font-semibold">Add an event</h2>
        <form action={createEvent} className="mt-4 max-w-2xl space-y-4">
          <Field label="Title" htmlFor="title"><input id="title" name="title" required maxLength={140} className={inputClass} /></Field>
          <Field label="Type" htmlFor="type">
            <select id="type" name="type" className={inputClass}>{Object.entries(eventTypeLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </Field>
          <Field label="Description" htmlFor="description"><textarea id="description" name="description" rows={4} maxLength={3000} className={inputClass} /></Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Starts (UK time)" htmlFor="startsAt"><input id="startsAt" name="startsAt" type="datetime-local" required className={inputClass} /></Field>
            <Field label="Ends (UK time, optional)" htmlFor="endsAt"><input id="endsAt" name="endsAt" type="datetime-local" className={inputClass} /></Field>
          </div>
          <Field label="Venue" htmlFor="venue"><input id="venue" name="venue" maxLength={200} className={inputClass} /></Field>
          <Field label="Places (leave blank for no limit)" htmlFor="capacity"><input id="capacity" name="capacity" type="number" min={1} max={2000} className={`${inputClass} max-w-32`} /></Field>
          <fieldset className="space-y-2">
            <legend className="text-sm font-semibold">Who is it for?</legend>
            {Object.entries(audienceLabels).map(([v, l]) => (
              <label key={v} className="flex items-center gap-2">
                <input type="checkbox" name="audiences" value={v} defaultChecked={v === "members"} className="size-4 accent-[var(--color-accent)]" /> {l}
              </label>
            ))}
          </fieldset>
          <label className="flex items-center gap-2"><input type="checkbox" name="publish" value="yes" className="size-4 accent-[var(--color-accent)]" /> Publish now</label>
          <Button type="submit">Save event</Button>
        </form>
      </section>
    </>
  );
}
