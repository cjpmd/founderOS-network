import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { formatDateTime, lookingForLabels } from "@/lib/format";
import { PROFILE_COLUMNS, isUuid, type MemberProfile } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Who's in the room", robots: { index: false } };

/**
 * Printable sheet for a matching night. Only attendees who've made their
 * profile visible are listed; hidden attendees are counted, not named.
 */
export default async function SheetPage({ params }: PageProps<"/admin/events/[id]/sheet">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const supabase = await createClient();
  const [{ data: event }, { data: regs }, { data: unis }] = await Promise.all([
    supabase.from("events").select("title, starts_at").eq("id", id).maybeSingle(),
    supabase.from("event_registrations").select("user_id").eq("event_id", id).eq("status", "registered"),
    supabase.from("universities").select("id, short_name"),
  ]);
  if (!event) notFound();
  const ids = (regs ?? []).flatMap((r) => (r.user_id ? [r.user_id] : []));
  const { data: people } = ids.length
    ? await supabase.from("profiles").select(PROFILE_COLUMNS).in("user_id", ids).eq("visible_in_browse", true).order("display_name").returns<MemberProfile[]>()
    : { data: [] as MemberProfile[] };
  const hidden = ids.length - (people?.length ?? 0);
  const uni = (uid: string | null) => unis?.find((u) => u.id === uid)?.short_name ?? "";

  return (
    <>
      <PageHeader title={`Who's in the room: ${event.title}`} intro={formatDateTime(event.starts_at)} />
      <p className="mb-4 text-sm text-muted">
        {people?.length ?? 0} people listed{hidden ? `; ${hidden} registered with hidden profiles aren't listed` : ""}. Use your
        browser&apos;s print option to print this page.
      </p>
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr className="border-b border-line text-left">
            <th scope="col" className="py-2 pr-3">Name</th>
            <th scope="col" className="py-2 pr-3">University</th>
            <th scope="col" className="py-2 pr-3">Skills</th>
            <th scope="col" className="py-2">Looking for</th>
          </tr>
        </thead>
        <tbody>
          {(people ?? []).map((p) => (
            <tr key={p.user_id} className="border-b border-line align-top">
              <td className="py-2 pr-3 font-semibold">{p.display_name}<span className="block font-normal text-muted">{p.course_or_role}</span></td>
              <td className="py-2 pr-3">{uni(p.university_id)}</td>
              <td className="py-2 pr-3">{p.skills.join(", ")}</td>
              <td className="py-2">{lookingForLabels[p.looking_for]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
