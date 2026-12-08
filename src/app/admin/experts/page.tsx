import type { Metadata } from "next";
import { z } from "zod";
import { Button, Card, Notice, PageHeader, inputClass } from "@/components/ui";
import { adminRpc } from "@/lib/admin";
import { expertFormatLabels, formatDate, pillarLabels } from "@/lib/format";
import { requireAdmin } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Experts", robots: { index: false } };

const PATH = "/admin/experts";

type Expert = {
  id: string; user_id: string; organisation: string; expertise_tags: string[]; formats: string[]; hours_per_term: number;
  coi_declaration: string; status: string; created_at: string; universities: { name: string } | null;
};
type Req = { id: string; need: string; pillar: string; created_at: string; ventures: { name: string } | null };
type Ledger = { university: string; hours_given: number; hours_received: number };

async function decide(form: FormData) {
  "use server";
  const p = z.object({ id: z.string().uuid(), decision: z.enum(["approve", "decline"]) }).parse(Object.fromEntries(form));
  await adminRpc(PATH, "decide_expert", { p_id: p.id, p_approve: p.decision === "approve" });
}

async function assign(form: FormData) {
  "use server";
  const p = z.object({ request: z.string().uuid(), expert: z.string().uuid() }).safeParse(Object.fromEntries(form));
  if (!p.success) return;
  await adminRpc(PATH, "assign_expert", { p_request: p.data.request, p_expert: p.data.expert });
}

export default async function AdminExperts({ searchParams }: PageProps<"/admin/experts">) {
  await requireAdmin(PATH);
  const { error } = await searchParams;
  const supabase = await createClient();
  const [{ data: experts }, { data: open }, { data: ledger }] = await Promise.all([
    supabase.from("experts").select("id, user_id, organisation, expertise_tags, formats, hours_per_term, coi_declaration, status, created_at, universities(name)")
      .order("created_at").returns<Expert[]>(),
    supabase.from("expert_requests").select("id, need, pillar, created_at, ventures(name)").eq("status", "open").order("created_at").returns<Req[]>(),
    supabase.rpc("expert_hours_ledger"),
  ]);
  const ids = (experts ?? []).map((e) => e.user_id);
  const { data: names } = ids.length
    ? await supabase.from("profiles").select("user_id, display_name").in("user_id", ids)
    : { data: [] as { user_id: string; display_name: string }[] };
  const nameOf = (uid: string) => names?.find((n) => n.user_id === uid)?.display_name || "Expert";
  const pending = (experts ?? []).filter((e) => e.status === "pending");
  const approved = (experts ?? []).filter((e) => e.status === "approved");

  return (
    <>
      <PageHeader title="Experts" intro="Approve experts, match them to founders' requests, and see the hours each university gives and receives." />
      {error ? <div className="mb-6"><Notice tone="error">{String(error)}</Notice></div> : null}

      <h2 className="text-xl font-semibold">Applications</h2>
      {pending.length === 0 ? <p className="mt-2 text-muted">None waiting.</p> : null}
      <ul className="mt-3 space-y-3">
        {pending.map((e) => (
          <li key={e.id}>
            <Card className="space-y-2">
              <p className="font-semibold">{nameOf(e.user_id)} <span className="font-normal text-muted">· {e.organisation}{e.universities ? ` · ${e.universities.name}` : ""}</span></p>
              <p className="text-sm">{e.expertise_tags.map((t) => pillarLabels[t]).join(", ")} · {e.formats.map((f) => expertFormatLabels[f]).join(", ")} · {e.hours_per_term} hours a term</p>
              <p className="text-sm"><span className="font-semibold">Conflicts declared:</span> {e.coi_declaration || "None"}</p>
              <form action={decide} className="flex gap-2">
                <input type="hidden" name="id" value={e.id} />
                <Button type="submit" name="decision" value="approve">Approve</Button>
                <Button type="submit" name="decision" value="decline" variant="secondary">Decline</Button>
              </form>
            </Card>
          </li>
        ))}
      </ul>

      <h2 className="mt-10 text-xl font-semibold">Founders waiting for an expert</h2>
      {(open ?? []).length === 0 ? <p className="mt-2 text-muted">No open requests.</p> : null}
      <ul className="mt-3 space-y-3">
        {(open ?? []).map((r) => {
          const fits = approved.filter((e) => e.expertise_tags.includes(r.pillar));
          const options = fits.length ? fits : approved;
          return (
            <li key={r.id}>
              <Card className="space-y-2">
                <p className="font-semibold">{r.ventures?.name} <span className="font-normal text-muted">· {pillarLabels[r.pillar]} · {formatDate(r.created_at)}</span></p>
                <p className="whitespace-pre-line text-sm">{r.need}</p>
                {options.length ? (
                  <form action={assign} className="flex flex-wrap items-end gap-2">
                    <input type="hidden" name="request" value={r.id} />
                    <label className="text-sm">
                      <span className="block font-semibold">Expert{fits.length ? "" : " (none list this area)"}</span>
                      <select name="expert" required className={inputClass}>
                        {options.map((e) => <option key={e.id} value={e.id}>{nameOf(e.user_id)}, {e.organisation}</option>)}
                      </select>
                    </label>
                    <Button type="submit">Assign</Button>
                  </form>
                ) : <p className="text-sm text-muted">No approved experts yet.</p>}
              </Card>
            </li>
          );
        })}
      </ul>

      <h2 className="mt-10 text-xl font-semibold">Hours ledger</h2>
      <p className="mt-1 text-muted">Hours given by each university&apos;s experts, and received by its founders. Hours from partner firms aren&apos;t counted against a university.</p>
      <table className="mt-3 w-full max-w-xl text-left text-sm">
        <thead><tr className="border-b border-line"><th scope="col" className="py-2">University</th><th scope="col">Given</th><th scope="col">Received</th></tr></thead>
        <tbody>
          {((ledger ?? []) as Ledger[]).map((l) => (
            <tr key={l.university} className="border-b border-line"><td className="py-2">{l.university}</td><td>{Number(l.hours_given)}</td><td>{Number(l.hours_received)}</td></tr>
          ))}
        </tbody>
      </table>
    </>
  );
}
