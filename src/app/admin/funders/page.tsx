import type { Metadata } from "next";
import { z } from "zod";
import { Button, Card, Notice, PageHeader, inputClass } from "@/components/ui";
import { adminWrite } from "@/lib/admin";
import { formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Funder interest", robots: { index: false } };

const PATH = "/admin/funders";
const statusLabels: Record<string, string> = { new: "New", contacted: "Contacted", approved: "Invited to events", declined: "Declined" };
const typeLabels: Record<string, string> = { angel: "Angel", vc: "Venture capital", fund: "Fund", corporate: "Corporate", other: "Other" };

type Row = { id: string; name: string; organisation: string; email: string; type: string; message: string; status: string; created_at: string };

async function setStatus(form: FormData) {
  "use server";
  const p = z.object({ id: z.string().uuid(), status: z.enum(["new", "contacted", "approved", "declined"]) }).parse(Object.fromEntries(form));
  await adminWrite(PATH, (s) => s.from("funder_interest").update({ status: p.status }).eq("id", p.id));
}

export default async function AdminFunders({ searchParams }: PageProps<"/admin/funders">) {
  await requireAdmin(PATH);
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase.from("funder_interest").select("id, name, organisation, email, type, message, status, created_at")
    .order("created_at", { ascending: false }).returns<Row[]>();
  return (
    <>
      <PageHeader title="Funder interest" intro="People who'd like to meet founders at network events. Talk to them before inviting anyone. Funders meet founders at events and through introductions only." />
      {error ? <div className="mb-6"><Notice tone="error">{String(error)}</Notice></div> : null}
      {(data ?? []).length === 0 ? <p className="text-muted">No one yet.</p> : null}
      <ul className="space-y-3">
        {(data ?? []).map((f) => (
          <li key={f.id}>
            <Card className="space-y-2">
              <p className="font-semibold">{f.name} <span className="font-normal text-muted">· {f.organisation} · {typeLabels[f.type]} · {formatDate(f.created_at)}</span></p>
              <p className="text-sm"><a className="text-accent underline" href={`mailto:${f.email}`}>{f.email}</a></p>
              {f.message ? <p className="whitespace-pre-line text-sm">{f.message}</p> : null}
              <form action={setStatus} className="flex flex-wrap items-end gap-2">
                <input type="hidden" name="id" value={f.id} />
                <label className="text-sm">
                  <span className="block font-semibold">Status</span>
                  <select name="status" defaultValue={f.status} className={inputClass}>
                    {Object.entries(statusLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                  </select>
                </label>
                <Button type="submit" variant="secondary">Save</Button>
              </form>
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
