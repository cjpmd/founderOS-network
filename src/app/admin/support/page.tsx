import type { Metadata } from "next";
import { z } from "zod";
import { Button, Card, Notice, PageHeader, inputClass } from "@/components/ui";
import { adminRpc, adminWrite } from "@/lib/admin";
import { formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Support referrals", robots: { index: false } };

const PATH = "/admin/support";
const destinations = [
  "the Centre for Entrepreneurship",
  "the Legal Collaborative",
  "Business Gateway",
] as const;

type Referral = { id: string; user_id: string; need: string; status: string; routed_to: string; created_at: string; ventures: { name: string } | null };

async function route(form: FormData) {
  "use server";
  const p = z.object({ id: z.string().uuid(), to: z.string().trim().min(2).max(120) }).safeParse({
    id: form.get("id"),
    to: form.get("other") ? form.get("other") : form.get("to"),
  });
  if (!p.success) return;
  await adminRpc(PATH, "route_referral", { p_id: p.data.id, p_routed_to: p.data.to });
}

async function close(form: FormData) {
  "use server";
  const id = z.string().uuid().parse(form.get("id"));
  await adminWrite(PATH, (s) => s.from("support_referrals").update({ status: "closed" }).eq("id", id));
}

export default async function AdminSupport({ searchParams }: PageProps<"/admin/support">) {
  await requireAdmin(PATH);
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("support_referrals").select("id, user_id, need, status, routed_to, created_at, ventures(name)")
    .neq("status", "closed").order("created_at").returns<Referral[]>();
  const ids = [...new Set((data ?? []).map((r) => r.user_id))];
  const { data: names } = ids.length
    ? await supabase.from("profiles").select("user_id, display_name").in("user_id", ids)
    : { data: [] as { user_id: string; display_name: string }[] };

  return (
    <>
      <PageHeader title="Support referrals" intro="Pass each request to the right team. The member gets an email saying who will be in touch." />
      {error ? <div className="mb-6"><Notice tone="error">{String(error)}</Notice></div> : null}
      {(data ?? []).length === 0 ? <p className="text-muted">Nothing waiting.</p> : null}
      <ul className="space-y-3">
        {(data ?? []).map((r) => (
          <li key={r.id}>
            <Card className="space-y-2">
              <p className="font-semibold">
                {names?.find((n) => n.user_id === r.user_id)?.display_name || "Member"}
                <span className="font-normal text-muted">{r.ventures ? ` · ${r.ventures.name}` : ""} · {formatDate(r.created_at)}{r.status === "routed" ? ` · passed to ${r.routed_to}` : ""}</span>
              </p>
              <p className="whitespace-pre-line text-sm">{r.need}</p>
              <div className="flex flex-wrap items-end gap-3">
                {r.status === "new" ? (
                  <form action={route} className="flex flex-wrap items-end gap-2">
                    <input type="hidden" name="id" value={r.id} />
                    <label className="text-sm">
                      <span className="block font-semibold">Pass to</span>
                      <select name="to" className={inputClass}>{destinations.map((d) => <option key={d} value={d}>{d}</option>)}</select>
                    </label>
                    <label className="text-sm">
                      <span className="block font-semibold">Or someone else</span>
                      <input name="other" maxLength={120} className={inputClass} />
                    </label>
                    <Button type="submit">Pass on</Button>
                  </form>
                ) : null}
                <form action={close}>
                  <input type="hidden" name="id" value={r.id} />
                  <Button type="submit" variant="secondary">Close</Button>
                </form>
              </div>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
