import { csvCell } from "./register";

export type MetricRow = { section: string; metric: string; breakdown: string; value: number | string | null; suppressed: boolean };

export function metricValue(r: MetricRow): string {
  if (r.suppressed) return "fewer than 5";
  return r.value == null ? "0" : String(Number(r.value));
}

export function metricsToCsv(rows: MetricRow[]): string {
  const header = ["Section", "Measure", "Breakdown", "Value"].map(csvCell).join(",");
  const lines = rows.map((r) => [r.section, r.metric, r.breakdown || "All", metricValue(r)].map(csvCell).join(","));
  return [header, ...lines].join("\r\n") + "\r\n";
}

/** Groups rows by section, then by measure, keeping the database's order. */
export function groupMetrics(rows: MetricRow[]) {
  const sections = new Map<string, Map<string, MetricRow[]>>();
  for (const r of rows) {
    if (!sections.has(r.section)) sections.set(r.section, new Map());
    const m = sections.get(r.section)!;
    if (!m.has(r.metric)) m.set(r.metric, []);
    m.get(r.metric)!.push(r);
  }
  return sections;
}
