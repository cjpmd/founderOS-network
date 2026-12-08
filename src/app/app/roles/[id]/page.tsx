import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button, Card, Notice, PageHeader } from "@/components/ui";
import { ReportForm } from "@/components/report-form";
import { formatDate, payLabels, roleTypeLabels } from "@/lib/format";
import { isUuid, requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { withdrawApplication } from "../actions";
import { EquityNotice, UnpaidInternshipNotice } from "../notices";
import { ApplyForm } from "./apply-form";

export const metadata: Metadata = { title: "Role" };

type Post = {
  id: string; venture_id: string; title: string; description: string; type: string; pay: string; commitment: string;
  skills: string[]; closes_on: string | null; moderation_status: string; created_by: string;
  ventures: { name: string; one_liner: string } | null;
};

export default async function RolePage({ params }: PageProps<"/app/roles/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const user = await requireMember(`/app/roles/${id}`);
  const supabase = await createClient();
  const { data: post } = await supabase
    .from("roles_posts")
    .select("id, venture_id, title, description, type, pay, commitment, skills, closes_on, moderation_status, created_by, ventures(name, one_liner)")
    .eq("id", id)
    .maybeSingle<Post>();
  if (!post) notFound();

  const [{ data: mine }, { data: team }] = await Promise.all([
    supabase.from("role_applications").select("id, status").eq("role_post_id", id).eq("user_id", user.id).maybeSingle(),
    supabase.from("venture_members").select("user_id").eq("venture_id", post.venture_id),
  ]);
  const isTeam = team?.some((m) => m.user_id === user.id) ?? false;
  const { data: founderEmail } = mine?.status === "accepted"
    ? await supabase.rpc("get_contact_email", { p_user: post.created_by })
    : { data: null };
  const closed = post.closes_on != null && post.closes_on < new Date().toISOString().slice(0, 10);

  return (
    <>
      <p className="text-sm font-semibold text-accent">{roleTypeLabels[post.type]} · {payLabels[post.pay]}</p>
      <PageHeader title={post.title} intro={post.ventures ? `${post.ventures.name}. ${post.ventures.one_liner}` : undefined} />
      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <Card>
          <p className="whitespace-pre-line">{post.description}</p>
          <dl className="mt-4 grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
            {post.commitment ? (<><dt className="font-semibold">Commitment</dt><dd>{post.commitment}</dd></>) : null}
            {post.skills.length ? (<><dt className="font-semibold">Skills</dt><dd>{post.skills.join(", ")}</dd></>) : null}
            {post.closes_on ? (<><dt className="font-semibold">Closes</dt><dd>{formatDate(post.closes_on)}</dd></>) : null}
          </dl>
          <div className="mt-5 space-y-3">
            {post.type === "internship" && post.pay === "unpaid" ? <UnpaidInternshipNotice /> : null}
            {post.pay === "equity" ? <EquityNotice /> : null}
          </div>
        </Card>
        <div className="space-y-4">
          {isTeam ? (
            <Notice>This is your venture&apos;s role. Manage applications from your venture page.</Notice>
          ) : mine?.status === "accepted" ? (
            <Notice>
              <p className="font-semibold">Your application was accepted</p>
              <p className="mt-1">Contact the founder: <a className="underline" href={`mailto:${founderEmail}`}>{founderEmail}</a></p>
            </Notice>
          ) : mine?.status === "pending" ? (
            <div className="space-y-3">
              <Notice>You&apos;ve applied. We&apos;ll email you when the founder decides.</Notice>
              <form action={withdrawApplication}>
                <input type="hidden" name="id" value={mine.id} />
                <input type="hidden" name="postId" value={id} />
                <Button type="submit" variant="secondary">Withdraw my application</Button>
              </form>
            </div>
          ) : mine ? (
            <Notice>Your application for this role is closed.</Notice>
          ) : closed ? (
            <Notice>This role has closed.</Notice>
          ) : (
            <ApplyForm postId={id} />
          )}
          {!isTeam ? <ReportForm targetType="role_post" targetId={id} /> : null}
        </div>
      </div>
    </>
  );
}
