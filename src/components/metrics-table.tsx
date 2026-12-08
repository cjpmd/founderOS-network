import { groupMetrics, metricValue, type MetricRow } from "@/lib/metrics";

export function MetricsTables({ rows, level = 2, idPrefix = "m" }: { rows: MetricRow[]; level?: 2 | 4; idPrefix?: string }) {
  const sections = groupMetrics(rows);
  const H = level === 2 ? "h2" : "h4";
  const slug = (t: string) => `${idPrefix}-${t.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return (
    <div className="space-y-8">
      {[...sections].map(([section, measures]) => (
        <section key={section} aria-labelledby={slug(section)}>
          <H id={slug(section)} className={level === 2 ? "text-xl font-semibold" : "font-semibold"}>{section}</H>
          <table className="mt-3 w-full max-w-3xl border-collapse text-sm">
            <caption className="sr-only">{section}</caption>
            <thead>
              <tr className="border-b border-line text-left">
                <th scope="col" className="py-2 pr-4">Measure</th>
                <th scope="col" className="py-2 pr-4">Breakdown</th>
                <th scope="col" className="py-2 text-right">Value</th>
              </tr>
            </thead>
            <tbody>
              {[...measures].flatMap(([metric, list]) =>
                list.map((r, i) => (
                  <tr key={`${metric}-${r.breakdown}`} className="border-b border-line">
                    {i === 0 ? <th scope="row" rowSpan={list.length} className="py-2 pr-4 text-left align-top font-normal">{metric}</th> : null}
                    <td className="py-2 pr-4 text-muted">{r.breakdown || "All"}</td>
                    <td className={`py-2 text-right ${r.suppressed ? "text-muted" : "font-semibold"}`}>{metricValue(r)}</td>
                  </tr>
                )),
              )}
            </tbody>
          </table>
        </section>
      ))}
    </div>
  );
}
