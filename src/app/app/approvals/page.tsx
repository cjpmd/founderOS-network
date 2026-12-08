import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button, Card, PageHeader } from "@/components/ui";
import { requireUser, type Role } from "@/lib/auth";
import { roleLabels } from "@/lib/labels";
import { createClient } from "@/lib/supabase/server";
import { decideMember, decideRole } from "./actions";

export const metadata: Metadata = { title: "Approvals" };

type PendingRole = { id: string; user_id: string; role: Role; university_id: string | null; note: string; created_at: string };
type PendingMember = { user_id: string; display_name: string; university_id: string | null; graduation_year: number | null; created_at: string };

function DecisionButtons({ id, action }: { id: string; action: (f: FormData) => Promise<void> }) {
  return (
    <form action={action} className="flex gap-2">
      <input type="hidden" name="id" value={id} />
      <Button name="decision" value="approve" type="submit">Approve</Button>
      <Button name="decision" value="decline" type="submit" variant="danger">Decline</Button>
    </form>
  );
}

export default async function ApprovalsPage() {
  const user = await requireUser("/app/approvals");
  if (!user.isAdmin && user.universityAdminFor.length === 0) notFound();
  const supabase = await createClient();

  const [{ data: roles }, { data: members }, { data: unis }] = await Promise.all([
    supabase.from("user_roles").select("id, user_id, role, university_id, note, created_at").eq("status", "pending").order("created_at").returns<PendingRole[]>(),
    supabase.from("profiles").select("user_id, display_name, university_id, graduation_year, created_at").eq("membership_status", "pending").order("created_at").returns<PendingMember[]>(),
    supabase.from("universities").select("id, name"),
  ]);

  // University contacts can only decide module-leader requests for their own university.
  const decidable = (roles ?? []).filter(
    (r) => user.isAdmin || (r.role === "academic" && r.university_id && user.universityAdminFor.includes(r.university_id)),
  );
  const ids = [...new Set(decidable.map((r) => r.user_id))];
  const { data: names } = ids.length
    ? await supabase.from("profiles").select("user_id, display_name").in("user_id", ids)
    : { data: [] as { user_id: string; display_name: string }[] };
  const nameOf = (id: string) => names?.find((n) => n.user_id === id)?.display_name || "Name not visible";
  const uniName = (id: string | null) => unis?.find((u) => u.id === id)?.name ?? "No university";

  return (
    <>
      <PageHeader title="Approvals" intro="Role requests and graduate memberships waiting for a decision. Each decision is logged." />

      <section aria-labelledby="roles-h" className="space-y-3">
        <h2 id="roles-h" className="text-xl font-semibold">Role requests ({decidable.length})</h2>
        {decidable.length === 0 ? <p className="text-muted">Nothing waiting.</p> : null}
        {decidable.map((r) => (
          <Card key={r.id} className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-semibold">{nameOf(r.user_id)}</p>
              <p className="text-sm text-muted">
                {roleLabels[r.role]} · {uniName(r.university_id)} · requested {new Date(r.created_at).toLocaleDateString("en-GB")}
              </p>
              {r.note ? <p className="mt-1 text-sm">&ldquo;{r.note}&rdquo;</p> : null}
            </div>
            <DecisionButtons id={r.id} action={decideRole} />
          </Card>
        ))}
      </section>

      <section aria-labelledby="members-h" className="mt-10 space-y-3">
        <h2 id="members-h" className="text-xl font-semibold">Graduate memberships ({members?.length ?? 0})</h2>
        {(members ?? []).length === 0 ? <p className="text-muted">Nothing waiting.</p> : null}
        {(members ?? []).map((m) => (
          <Card key={m.user_id} className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-semibold">{m.display_name || "Name not given"}</p>
              <p className="text-sm text-muted">
                Graduate of {uniName(m.university_id)} ({m.graduation_year ?? "year not given"})
              </p>
            </div>
            <DecisionButtons id={m.user_id} action={decideMember} />
          </Card>
        ))}
      </section>
    </>
  );
}
