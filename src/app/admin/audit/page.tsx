import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/ui";
import { requireAdmin } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Audit log", robots: { index: false } };

const PAGE = 100;
type Entry = { id: number; actor: string | null; action: string; target_type: string; target_id: string | null; meta: Record<string, unknown>; created_at: string };

export default async function AuditLog({ searchParams }: PageProps<"/admin/audit">) {
  await requireAdmin("/admin/audit");
  const { action, before } = await searchParams;
  const supabase = await createClient();
  let q = supabase.from("audit_log").select("id, actor, action, target_type, target_id, meta, created_at").order("id", { ascending: false }).limit(PAGE);
  if (typeof action === "string" && /^[a-z_.]{1,60}$/.test(action)) q = q.like("action", `${action}%`);
  if (typeof before === "string" && /^\d+$/.test(before)) q = q.lt("id", Number(before));
  const { data } = await q.returns<Entry[]>();
  const ids = [...new Set((data ?? []).map((e) => e.actor).filter((x): x is string => !!x))];
  const { data: names } = ids.length
    ? await supabase.from("profiles").select("user_id, display_name").in("user_id", ids)
    : { data: [] as { user_id: string; display_name: string }[] };
  const nameOf = (id: string | null) => (id ? names?.find((n) => n.user_id === id)?.display_name || "Deleted or unnamed account" : "System");
  const last = data?.at(-1);

  return (
    <>
      <PageHeader title="Audit log" intro="Every decision and sensitive action, newest first. Only the network team can see this." />
      <form method="get" className="mb-6 flex items-end gap-3">
        <label className="text-sm">
          <span className="block font-semibold">Action starts with</span>
          <input name="action" defaultValue={typeof action === "string" ? action : ""} placeholder="for example placement." className="rounded-md border border-line bg-surface px-3 py-2" />
        </label>
        <button type="submit" className="rounded-md border border-line px-4 py-2 text-sm font-semibold">Filter</button>
      </form>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[44rem] border-collapse text-sm">
          <caption className="sr-only">Audit log entries</caption>
          <thead>
            <tr className="border-b border-line text-left">
              <th scope="col" className="py-2 pr-3">When</th>
              <th scope="col" className="py-2 pr-3">Who</th>
              <th scope="col" className="py-2 pr-3">Action</th>
              <th scope="col" className="py-2 pr-3">On</th>
              <th scope="col" className="py-2">Details</th>
            </tr>
          </thead>
          <tbody>
            {(data ?? []).map((e) => (
              <tr key={e.id} className="border-b border-line align-top">
                <td className="py-2 pr-3 whitespace-nowrap">{new Date(e.created_at).toLocaleString("en-GB", { timeZone: "Europe/London" })}</td>
                <td className="py-2 pr-3">{nameOf(e.actor)}</td>
                <td className="py-2 pr-3 font-mono text-xs">{e.action}</td>
                <td className="py-2 pr-3">{e.target_type}<span className="block font-mono text-xs text-muted">{e.target_id?.slice(0, 8)}</span></td>
                <td className="py-2 font-mono text-xs break-all">{Object.keys(e.meta ?? {}).length ? JSON.stringify(e.meta) : ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {data && data.length === PAGE && last ? (
        <p className="mt-4">
          <Link className="text-accent underline" href={`/admin/audit?before=${last.id}${typeof action === "string" ? `&action=${encodeURIComponent(action)}` : ""}`}>Older entries</Link>
        </p>
      ) : null}
    </>
  );
}
