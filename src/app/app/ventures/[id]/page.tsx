import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Button, ButtonLink, Card, Notice, PageHeader } from "@/components/ui";
import { briefStatusLabels, briefTypeLabels, formatDate, payLabels, placementStatusLabels, roleTypeLabels, stageLabels } from "@/lib/format";
import { isUuid, requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { answerApplication } from "../actions";
import { closeBrief } from "../../briefs/actions";

export const metadata: Metadata = { title: "Venture" };

type Venture = { id: string; name: string; one_liner: string; stage: string; is_staff_venture: boolean; ip_check_cleared: boolean };
type Post = { id: string; title: string; type: string; pay: string; moderation_status: string; closes_on: string | null };
type Brief = { id: string; title: string; brief_type: string; status: string; moderation_status: string; window_start: string; window_end: string };
type PlacementRow = { id: string; brief_id: string; status: string; flagged: boolean; modules: { code: string; title: string } | null };
type Application = { id: string; role_post_id: string; user_id: string; note: string; status: string; created_at: string };

const moderationText: Record<string, string> = {
  pending: "Waiting for the network team to check it",
  approved: "Live on the roles board",
  rejected: "Not approved",
};

export default async function VenturePage({ params }: PageProps<"/app/ventures/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const user = await requireMember(`/app/ventures/${id}`);
  const supabase = await createClient();

  const [{ data: venture }, { data: team }] = await Promise.all([
    supabase.from("ventures").select("id, name, one_liner, stage, is_staff_venture, ip_check_cleared").eq("id", id).maybeSingle<Venture>(),
    supabase.from("venture_members").select("user_id, role_title").eq("venture_id", id),
  ]);
  if (!venture) notFound();
  const isTeam = team?.some((m) => m.user_id === user.id) ?? false;
  if (!isTeam) notFound();

  const [{ data: briefs }, { data: placements }] = await Promise.all([
    supabase
      .from("briefs")
      .select("id, title, brief_type, status, moderation_status, window_start, window_end")
      .eq("venture_id", id)
      .order("created_at", { ascending: false })
      .returns<Brief[]>(),
    supabase
      .from("placements")
      .select("id, brief_id, status, flagged, modules(code, title)")
      .in("status", ["approved", "agreement_pending", "live", "completed"])
      .returns<PlacementRow[]>(),
  ]);

  const { data: posts } = await supabase
    .from("roles_posts")
    .select("id, title, type, pay, moderation_status, closes_on")
    .eq("venture_id", id)
    .order("created_at", { ascending: false })
    .returns<Post[]>();
  const postIds = (posts ?? []).map((p) => p.id);
  const { data: applications } = postIds.length
    ? await supabase
        .from("role_applications")
        .select("id, role_post_id, user_id, note, status, created_at")
        .in("role_post_id", postIds)
        .neq("status", "withdrawn")
        .order("created_at")
        .returns<Application[]>()
    : { data: [] as Application[] };

  const peopleIds = [...new Set([...(applications ?? []).map((a) => a.user_id), ...(team ?? []).map((t) => t.user_id)])];
  const { data: names } = peopleIds.length
    ? await supabase.from("profiles").select("user_id, display_name").in("user_id", peopleIds)
    : { data: [] as { user_id: string; display_name: string }[] };
  const name = (uid: string) => names?.find((n) => n.user_id === uid)?.display_name || "Member";

  const accepted = (applications ?? []).filter((a) => a.status === "accepted");
  const emails = Object.fromEntries(
    await Promise.all(
      accepted.map(async (a) => [a.id, (await supabase.rpc("get_contact_email", { p_user: a.user_id })).data as string | null] as const),
    ),
  );

  return (
    <>
      <PageHeader title={venture.name} intro={venture.one_liner} />
      <p className="-mt-4 mb-6 text-sm text-muted">
        {stageLabels[venture.stage]} · Team: {(team ?? []).map((t) => `${name(t.user_id)} (${t.role_title || "member"})`).join(", ")}
      </p>
      {venture.is_staff_venture && !venture.ip_check_cleared ? (
        <Notice tone="warn">
          This venture uses university research, so it needs a check by the research and innovation team before briefs or
          stories about it can be published. Roles can still be posted. Avoid describing the research itself.
        </Notice>
      ) : null}

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Briefs for students</h2>
        <ButtonLink href={`/app/briefs/new?venture=${id}`}>Post a brief</ButtonLink>
      </div>
      {(briefs ?? []).length === 0 ? (
        <p className="mt-2 text-muted">No briefs yet. Students on credit-bearing modules can help with bounded pieces of work.</p>
      ) : null}
      <ul className="mt-4 space-y-4">
        {(briefs ?? []).map((b) => {
          const pls = (placements ?? []).filter((pl) => pl.brief_id === b.id);
          return (
            <li key={b.id}>
              <Card>
                <h3 className="font-semibold">{b.title}</h3>
                <p className="text-sm text-muted">
                  {briefTypeLabels[b.brief_type]} · {briefStatusLabels[b.status]}
                  {b.moderation_status === "pending" ? " · waiting for the network team to check it" : ""}
                  {b.moderation_status === "rejected" ? " · not approved" : ""} · {formatDate(b.window_start)} to {formatDate(b.window_end)}
                </p>
                {pls.length ? (
                  <ul className="mt-3 space-y-1 border-t border-line pt-3 text-sm">
                    {pls.map((pl) => (
                      <li key={pl.id}>
                        <Link href={`/app/placements/${pl.id}`} className="font-semibold text-accent underline">
                          Placement: {pl.modules?.code} {pl.modules?.title}
                        </Link>{" "}
                        <span className="text-muted">{placementStatusLabels[pl.status]}{pl.flagged ? " · needs attention" : ""}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
                {b.status !== "closed" ? (
                  <form action={closeBrief} className="mt-3">
                    <input type="hidden" name="id" value={b.id} />
                    <input type="hidden" name="ventureId" value={id} />
                    <button type="submit" className="text-sm text-muted underline">Close this brief to new students</button>
                  </form>
                ) : null}
              </Card>
            </li>
          );
        })}
      </ul>

      <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">Roles</h2>
        <ButtonLink href={`/app/roles/new?venture=${id}`}>Post a role</ButtonLink>
      </div>
      {(posts ?? []).length === 0 ? <p className="mt-2 text-muted">No roles posted yet.</p> : null}
      <ul className="mt-4 space-y-4">
        {(posts ?? []).map((p) => {
          const apps = (applications ?? []).filter((a) => a.role_post_id === p.id);
          return (
            <li key={p.id}>
              <Card>
                <h3 className="font-semibold">
                  {p.moderation_status === "approved" ? <Link href={`/app/roles/${p.id}`} className="hover:text-accent">{p.title}</Link> : p.title}
                </h3>
                <p className="text-sm text-muted">
                  {roleTypeLabels[p.type]} · {payLabels[p.pay]} · {moderationText[p.moderation_status]}
                  {p.closes_on ? ` · closes ${formatDate(p.closes_on)}` : ""}
                </p>
                {apps.length ? (
                  <ul className="mt-4 space-y-3 border-t border-line pt-4">
                    {apps.map((a) => (
                      <li key={a.id} className="space-y-2">
                        <p>
                          <Link href={`/app/people/${a.user_id}`} className="font-semibold hover:text-accent">{name(a.user_id)}</Link>{" "}
                          <span className="text-sm text-muted">applied {formatDate(a.created_at)}</span>
                        </p>
                        {a.note ? <p className="whitespace-pre-line text-sm">&ldquo;{a.note}&rdquo;</p> : null}
                        {a.status === "pending" ? (
                          <form action={answerApplication} className="flex gap-2">
                            <input type="hidden" name="id" value={a.id} />
                            <input type="hidden" name="ventureId" value={id} />
                            <Button name="decision" value="accept" type="submit">Accept</Button>
                            <Button name="decision" value="decline" type="submit" variant="secondary">Decline</Button>
                          </form>
                        ) : a.status === "accepted" ? (
                          <p className="text-sm">Accepted · <a className="text-accent underline" href={`mailto:${emails[a.id]}`}>{emails[a.id]}</a></p>
                        ) : (
                          <p className="text-sm text-muted">Declined</p>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </Card>
            </li>
          );
        })}
      </ul>
    </>
  );
}
