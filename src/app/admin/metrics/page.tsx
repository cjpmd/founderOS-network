import type { Metadata } from "next";
import { MetricsTables } from "@/components/metrics-table";
import { ButtonLink, Notice, PageHeader } from "@/components/ui";
import { isUuid, requireAdmin } from "@/lib/members";
import type { MetricRow } from "@/lib/metrics";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Figures", robots: { index: false } };

export default async function AdminMetrics({ searchParams }: PageProps<"/admin/metrics">) {
  await requireAdmin("/admin/metrics");
  const { university } = await searchParams;
  const uni = typeof university === "string" && isUuid(university) ? university : null;
  const supabase = await createClient();
  const [{ data: unis }, { data, error }] = await Promise.all([
    supabase.from("universities").select("id, name").eq("is_member", true).order("name"),
    supabase.rpc("network_metrics", { p_university: uni }),
  ]);
  const csvHref = `/metrics-csv${uni ? `?university=${uni}` : ""}`;
  return (
    <>
      <PageHeader
        title="Figures"
        intro="Numbers from 1 to 4 are hidden so individuals can't be identified. Rates and averages are shown once there are at least 5 behind them."
      />
      <form className="mb-6 flex flex-wrap items-end gap-3" method="get">
        <label className="text-sm">
          <span className="block font-semibold">University</span>
          <select name="university" defaultValue={uni ?? ""} className="rounded-md border border-line bg-surface px-3 py-2">
            <option value="">Whole network</option>
            {(unis ?? []).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
          </select>
        </label>
        <button type="submit" className="rounded-md border border-line px-4 py-2 text-sm font-semibold">Show</button>
        <ButtonLink href={csvHref} variant="secondary" prefetch={false}>Download CSV</ButtonLink>
      </form>
      {error ? <Notice tone="error">{error.message}</Notice> : <MetricsTables rows={(data ?? []) as MetricRow[]} />}
    </>
  );
}
