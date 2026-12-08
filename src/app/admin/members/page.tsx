import type { Metadata } from "next";
import { z } from "zod";
import { Button, Card, Notice, PageHeader } from "@/components/ui";
import { adminRpc } from "@/lib/admin";
import { roleLabels } from "@/lib/labels";
import { requireAdmin } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Members", robots: { index: false } };

const PATH = "/admin/members";
const statusLabels: Record<string, string> = { approved: "Member", pending: "Waiting for approval", not_member: "Account only", suspended: "Suspended" };

type Person = {
  user_id: string; display_name: string; affiliation: string; membership_status: string; last_active_at: string;
  universities: { short_name: string } | null;
};
type Role = { id: string; user_id: string; role: keyof typeof roleLabels; status: string };

async function suspend(form: FormData) {
  "use server";
  const p = z.object({ id: z.string().uuid(), to: z.enum(["suspend", "reinstate"]) }).parse(Object.fromEntries(form));
  await adminRpc(PATH, "set_suspended", { p_user: p.id, p_suspended: p.to === "suspend" });
}

async function revoke(form: FormData) {
  "use server";
  await adminRpc(PATH, "revoke_role", { p_id: z.string().uuid().parse(form.get("id")) });
}

export default async function AdminMembers({ searchParams }: PageProps<"/admin/members">) {
  const me = await requireAdmin(PATH);
  const { q, error } = await searchParams;
  const term = typeof q === "string" ? q.trim().slice(0, 60) : "";
  const supabase = await createClient();
  let people: Person[] = [];
  if (term.length >= 2) {
    const safe = term.replace(/[%_,()]/g, " ");
    const { data } = await supabase.from("profiles")
      .select("user_id, display_name, affiliation, membership_status, last_active_at, universities(short_name)")
      .ilike("display_name", `%${safe}%`).order("display_name").limit(30).returns<Person[]>();
    people = data ?? [];
  } else {
    const { data } = await supabase.from("profiles")
      .select("user_id, display_name, affiliation, membership_status, last_active_at, universities(short_name)")
      .eq("membership_status", "suspended").order("display_name").returns<Person[]>();
    people = data ?? [];
  }
  const ids = people.map((p) => p.user_id);
  const { data: roles } = ids.length
    ? await supabase.from("user_roles").select("id, user_id, role, status").in("user_id", ids).eq("status", "approved").returns<Role[]>()
    : { data: [] as Role[] };

  return (
    <>
      <PageHeader title="Members" intro="Find someone to suspend or reinstate them, or remove a role. Every change is logged." />
      {error ? <div className="mb-6"><Notice tone="error">{String(error)}</Notice></div> : null}
      <form method="get" className="mb-6 flex items-end gap-3">
        <label className="text-sm">
          <span className="block font-semibold">Name</span>
          <input name="q" defaultValue={term} minLength={2} maxLength={60} className="rounded-md border border-line bg-surface px-3 py-2" />
        </label>
        <button type="submit" className="rounded-md border border-line px-4 py-2 text-sm font-semibold">Search</button>
      </form>
      {term.length < 2 ? <h2 className="mb-3 text-lg font-semibold">Suspended accounts</h2> : null}
      {people.length === 0 ? <p className="text-muted">{term.length >= 2 ? "No one found." : "None."}</p> : null}
      <ul className="space-y-3">
        {people.map((p) => (
          <li key={p.user_id}>
            <Card className="space-y-2">
              <p className="font-semibold">
                {p.display_name || "Unnamed"}{" "}
                <span className="font-normal text-muted">
                  · {p.universities?.short_name ?? "No university"} · {statusLabels[p.membership_status]} · last active{" "}
                  {new Date(p.last_active_at).toLocaleDateString("en-GB")}
                </span>
              </p>
              <ul className="flex flex-wrap gap-2 text-sm">
                {(roles ?? []).filter((r) => r.user_id === p.user_id).map((r) => (
                  <li key={r.id} className="flex items-center gap-2 rounded-md border border-line px-2 py-1">
                    {roleLabels[r.role]}
                    <form action={revoke}>
                      <input type="hidden" name="id" value={r.id} />
                      <button type="submit" className="text-muted underline" aria-label={`Remove ${roleLabels[r.role]} role`}>remove</button>
                    </form>
                  </li>
                ))}
              </ul>
              {p.user_id !== me.id ? (
                <form action={suspend}>
                  <input type="hidden" name="id" value={p.user_id} />
                  {p.membership_status === "suspended" ? (
                    <Button type="submit" name="to" value="reinstate" variant="secondary">Reinstate</Button>
                  ) : (
                    <Button type="submit" name="to" value="suspend" variant="secondary">Suspend</Button>
                  )}
                </form>
              ) : null}
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
