import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, Notice, PageHeader } from "@/components/ui";
import { lookingForLabels } from "@/lib/format";
import { requestById } from "@/config/requests";
import { founderStageLabels, scoreMatch, skillAreaLabels } from "@/lib/matching";
import { PROFILE_COLUMNS, isUuid, requireMember, type MemberProfile } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { IntroForm } from "./intro-form";
import { ReportForm } from "@/components/report-form";

export const metadata: Metadata = { title: "Member" };

export default async function PersonPage({ params }: PageProps<"/app/people/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const user = await requireMember(`/app/people/${id}`);
  if (id === user.id) notFound();
  const supabase = await createClient();

  const [{ data: person }, { data: me }, { data: intros }, { data: unis }] = await Promise.all([
    supabase.from("profiles").select(PROFILE_COLUMNS).eq("user_id", id).maybeSingle<MemberProfile>(),
    supabase.from("profiles").select(PROFILE_COLUMNS).eq("user_id", user.id).single<MemberProfile>(),
    supabase
      .from("intro_requests")
      .select("id, from_user, to_user, status, created_at")
      .or(`and(from_user.eq.${user.id},to_user.eq.${id}),and(from_user.eq.${id},to_user.eq.${user.id})`)
      .order("created_at", { ascending: false }),
    supabase.from("universities").select("id, name"),
  ]);
  if (!person) notFound();

  const accepted = intros?.find((i) => i.status === "accepted");
  const pendingFromMe = intros?.find((i) => i.status === "pending" && i.from_user === user.id);
  const pendingToMe = intros?.find((i) => i.status === "pending" && i.to_user === user.id);
  const { data: contact } = accepted ? await supabase.rpc("get_contact_email", { p_user: id }) : { data: null };
  const reasons = me ? scoreMatch(me, person).reasons : [];
  const uni = unis?.find((u) => u.id === person.university_id)?.name;

  return (
    <>
      <PageHeader title={person.display_name || "Member"} intro={[person.course_or_role, uni].filter(Boolean).join(" · ")} />
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <p className="font-semibold">{lookingForLabels[person.looking_for]}</p>
          {person.bio ? <p className="mt-3 whitespace-pre-line">{person.bio}</p> : null}
          <dl className="mt-4 grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
            {person.skill_areas?.length ? (<><dt className="font-semibold">Brings</dt><dd>{person.skill_areas.map((a) => skillAreaLabels[a]).join(", ")}</dd></>) : null}
            {person.wants_skill_areas?.length ? (<><dt className="font-semibold">Looking for</dt><dd>{person.wants_skill_areas.map((a) => skillAreaLabels[a]).join(", ")}</dd></>) : null}
            {person.founder_stage ? (<><dt className="font-semibold">Idea</dt><dd>{founderStageLabels[person.founder_stage]}</dd></>) : null}
            {person.request_ids?.length ? (<><dt className="font-semibold">Requests</dt><dd>{person.request_ids.map((r) => requestById(r)?.title).filter(Boolean).join("; ")}</dd></>) : null}
            {person.skills.length ? (<><dt className="font-semibold">Skills</dt><dd>{person.skills.join(", ")}</dd></>) : null}
            {person.sectors.length ? (<><dt className="font-semibold">Interested in</dt><dd>{person.sectors.join(", ")}</dd></>) : null}
            {person.hours_per_week != null ? (<><dt className="font-semibold">Hours a week</dt><dd>{person.hours_per_week}</dd></>) : null}
          </dl>
          {Object.entries(person.links ?? {}).length ? (
            <ul className="mt-4 flex flex-wrap gap-4 text-sm">
              {Object.entries(person.links).map(([k, v]) =>
                typeof v === "string" && v.startsWith("https://") ? (
                  <li key={k}><a href={v} rel="noopener noreferrer nofollow" target="_blank" className="text-accent underline">{k}</a></li>
                ) : null,
              )}
            </ul>
          ) : null}
          {reasons.length ? (
            <div className="mt-5 border-t border-line pt-4 text-sm">
              <p className="font-semibold">Why you might work well together</p>
              <ul className="mt-2 space-y-1">{reasons.map((r) => <li key={r}>• {r}</li>)}</ul>
            </div>
          ) : null}
        </Card>

        <div className="space-y-4">
          {accepted ? (
            <Notice>
              <p className="font-semibold">You&apos;re connected</p>
              <p className="mt-1">Email: <a className="underline" href={`mailto:${contact}`}>{contact}</a></p>
            </Notice>
          ) : pendingFromMe ? (
            <Notice>You&apos;ve asked for an introduction. We&apos;ll email you if they accept.</Notice>
          ) : pendingToMe ? (
            <Notice>They&apos;ve asked to be introduced to you. Answer in <Link className="underline" href="/app/intros">Introductions</Link>.</Notice>
          ) : person.visible_in_browse ? (
            <IntroForm toUser={id} />
          ) : (
            <Notice>This member isn&apos;t taking new introductions.</Notice>
          )}
          <ReportForm targetType="profile" targetId={id} />
        </div>
      </div>
    </>
  );
}
