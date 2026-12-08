import type { Metadata } from "next";
import Link from "next/link";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { Button, Card, PageHeader } from "@/components/ui";
import { briefTypeLabels, formatDate, payLabels, roleTypeLabels } from "@/lib/format";
import { requireAdmin } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Moderation", robots: { index: false } };

type Post = { id: string; title: string; description: string; type: string; pay: string; created_at: string; ventures: { name: string } | null };
type Brief = { id: string; title: string; problem: string; deliverable: string; brief_type: string; hours: number; status: string; ventures: { name: string } | null };
type HeldVenture = { id: string; name: string; one_liner: string; universities: { name: string } | null };
type Report = { id: string; target_type: string; target_id: string; reason: string; created_at: string };

async function moderate(form: FormData) {
  "use server";
  await requireAdmin("/admin/moderation");
  const p = z.object({ id: z.string().uuid(), decision: z.enum(["approve", "reject"]) }).safeParse(Object.fromEntries(form));
  if (!p.success) return;
  const supabase = await createClient();
  await supabase.rpc("moderate_role_post", { p_id: p.data.id, p_approve: p.data.decision === "approve" });
  revalidatePath("/admin/moderation");
}

async function moderateBrief(form: FormData) {
  "use server";
  await requireAdmin("/admin/moderation");
  const p = z.object({ id: z.string().uuid(), decision: z.enum(["approve", "reject"]) }).safeParse(Object.fromEntries(form));
  if (!p.success) return;
  const supabase = await createClient();
  await supabase.rpc("moderate_brief", { p_id: p.data.id, p_approve: p.data.decision === "approve" });
  revalidatePath("/admin/moderation");
}

async function recordIpCheck(form: FormData) {
  "use server";
  await requireAdmin("/admin/moderation");
  const id = z.string().uuid().safeParse(form.get("ventureId"));
  if (!id.success) return;
  const supabase = await createClient();
  await supabase.rpc("record_ip_check", { p_venture: id.data });
  revalidatePath("/admin/moderation");
}

async function resolve(form: FormData) {
  "use server";
  await requireAdmin("/admin/moderation");
  const p = z
    .object({ id: z.string().uuid(), status: z.enum(["actioned", "dismissed"]), hide: z.string().uuid().optional() })
    .safeParse(Object.fromEntries(form));
  if (!p.success) return;
  const supabase = await createClient();
  if (p.data.hide) await supabase.rpc("hide_profile", { p_user: p.data.hide });
  await supabase.rpc("resolve_report", { p_id: p.data.id, p_status: p.data.status });
  revalidatePath("/admin/moderation");
}

export default async function ModerationPage() {
  const supabase = await createClient();
  const [{ data: posts }, { data: reports }, { data: briefs }, { data: held }] = await Promise.all([
    supabase.from("roles_posts").select("id, title, description, type, pay, created_at, ventures(name)").eq("moderation_status", "pending").order("created_at").returns<Post[]>(),
    supabase.from("reports").select("id, target_type, target_id, reason, created_at").eq("status", "open").order("created_at").returns<Report[]>(),
    supabase.from("briefs").select("id, title, problem, deliverable, brief_type, hours, status, ventures(name)").eq("moderation_status", "pending").neq("status", "draft").order("created_at").returns<Brief[]>(),
    supabase.from("ventures").select("id, name, one_liner, universities(name)").eq("is_staff_venture", true).eq("ip_check_cleared", false).order("created_at").returns<HeldVenture[]>(),
  ]);

  return (
    <>
      <PageHeader title="Moderation" intro="Check that posts are real, legal and don't invite investment or include confidential information." />
      <section aria-labelledby="posts-h">
        <h2 id="posts-h" className="text-xl font-semibold">Role posts ({posts?.length ?? 0})</h2>
        <ul className="mt-3 space-y-3">
          {(posts ?? []).map((p) => (
            <li key={p.id}>
              <Card className="space-y-2">
                <p className="font-semibold">{p.title} <span className="font-normal text-muted">· {p.ventures?.name}</span></p>
                <p className="text-sm text-muted">{roleTypeLabels[p.type]} · {payLabels[p.pay]} · {formatDate(p.created_at)}</p>
                <p className="whitespace-pre-line text-sm">{p.description}</p>
                <form action={moderate} className="flex gap-2">
                  <input type="hidden" name="id" value={p.id} />
                  <Button name="decision" value="approve" type="submit">Approve</Button>
                  <Button name="decision" value="reject" type="submit" variant="danger">Reject</Button>
                </form>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="briefs-h" className="mt-10">
        <h2 id="briefs-h" className="text-xl font-semibold">Briefs for students ({briefs?.length ?? 0})</h2>
        <p className="mt-1 text-sm text-muted">Check the work is bounded, legal, suitable for assessed student work and contains nothing confidential. Approving it suggests it to matching modules.</p>
        <ul className="mt-3 space-y-3">
          {(briefs ?? []).map((b) => (
            <li key={b.id}>
              <Card className="space-y-2">
                <p className="font-semibold">{b.title} <span className="font-normal text-muted">· {b.ventures?.name}</span></p>
                <p className="text-sm text-muted">{briefTypeLabels[b.brief_type]} · {b.hours} hours{b.status === "awaiting_ip_check" ? " · held for the university's IP check" : ""}</p>
                <p className="whitespace-pre-line text-sm">{b.problem}</p>
                <p className="text-sm"><span className="font-semibold">Deliverable:</span> {b.deliverable}</p>
                <form action={moderateBrief} className="flex gap-2">
                  <input type="hidden" name="id" value={b.id} />
                  <Button name="decision" value="approve" type="submit">Approve</Button>
                  <Button name="decision" value="reject" type="submit" variant="danger">Reject</Button>
                </form>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="ip-h" className="mt-10">
        <h2 id="ip-h" className="text-xl font-semibold">Staff ventures waiting for an IP check ({held?.length ?? 0})</h2>
        <p className="mt-1 text-sm text-muted">Only record a check once the university&apos;s research and innovation team has confirmed it in writing. Their briefs and stories stay held until then.</p>
        <ul className="mt-3 space-y-3">
          {(held ?? []).map((v) => (
            <li key={v.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3">
                <p><span className="font-semibold">{v.name}</span> <span className="text-sm text-muted">· {v.universities?.name} · {v.one_liner}</span></p>
                <form action={recordIpCheck}>
                  <input type="hidden" name="ventureId" value={v.id} />
                  <Button type="submit" variant="secondary">Research and innovation team has confirmed</Button>
                </form>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="reports-h" className="mt-10">
        <h2 id="reports-h" className="text-xl font-semibold">Reports ({reports?.length ?? 0})</h2>
        <ul className="mt-3 space-y-3">
          {(reports ?? []).map((r) => (
            <li key={r.id}>
              <Card className="space-y-2">
                <p className="text-sm text-muted">{r.target_type.replace("_", " ")} · {formatDate(r.created_at)}</p>
                <p>&ldquo;{r.reason}&rdquo;</p>
                <p className="text-sm">
                  <Link className="text-accent underline" href={r.target_type === "profile" ? `/app/people/${r.target_id}` : `/app/roles/${r.target_id}`}>
                    View what was reported
                  </Link>
                </p>
                <div className="flex flex-wrap gap-2">
                  {r.target_type === "profile" ? (
                    <form action={resolve}>
                      <input type="hidden" name="id" value={r.id} />
                      <input type="hidden" name="hide" value={r.target_id} />
                      <Button name="status" value="actioned" type="submit">Hide profile and close</Button>
                    </form>
                  ) : null}
                  <form action={resolve} className="flex gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <Button name="status" value="actioned" type="submit" variant="secondary">Mark as dealt with</Button>
                    <Button name="status" value="dismissed" type="submit" variant="secondary">Dismiss</Button>
                  </form>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
