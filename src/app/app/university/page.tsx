import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { MetricsTables } from "@/components/metrics-table";
import { ButtonLink, Card, PageHeader } from "@/components/ui";
import type { MetricRow } from "@/lib/metrics";
import { requireUser } from "@/lib/auth";
import { credentialLabels, formatDate, placementStatusLabels } from "@/lib/format";
import { suppress, type RegisterRow } from "@/lib/register";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "My university" };

export default async function UniversityPage() {
  const user = await requireUser("/app/university");
  if (!user.universityAdminFor.length) redirect("/app");
  const supabase = await createClient();
  const { data: unis } = await supabase.from("universities").select("id, name").in("id", user.universityAdminFor);

  const registers = await Promise.all(
    (unis ?? []).map(async (u) => {
      const [{ data }, { data: m }] = await Promise.all([
        supabase.rpc("applied_learning_register", { p_university: u.id }),
        supabase.rpc("network_metrics", { p_university: u.id }),
      ]);
      return { uni: u, rows: (data ?? []) as RegisterRow[], metrics: (m ?? []) as MetricRow[] };
    }),
  );

  return (
    <>
      <PageHeader title="My university" intro="Your applied-learning register: every placement on your university's modules. Useful evidence for accreditation, such as AACSB." />
      {registers.map(({ uni, rows, metrics }) => {
        const by = (s: string) => rows.filter((r) => r.status === s).length;
        const credits = rows.filter((r) => r.status === "completed").reduce((t, r) => t + r.credits, 0);
        const rated = rows.filter((r) => r.founder_rating != null);
        const avg = rated.length >= 5 ? (rated.reduce((t, r) => t + (r.founder_rating ?? 0), 0) / rated.length).toFixed(1) : null;
        return (
          <section key={uni.id} aria-labelledby={`u-${uni.id}`} className="mb-12">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 id={`u-${uni.id}`} className="text-xl font-semibold">{uni.name}</h2>
              <ButtonLink href={`/app/university/register/${uni.id}`} variant="secondary" prefetch={false}>Download register (CSV)</ButtonLink>
            </div>
            <ul className="mt-4 grid gap-3 sm:grid-cols-4">
              {([
                ["Live placements", suppress(by("live"))],
                ["Completed", suppress(by("completed"))],
                ["Credits supported", by("completed") >= 5 ? String(credits) : "shown at 5 or more"],
                ["Average founder rating", avg ?? "shown at 5 or more"],
              ] as const).map(([label, value]) => (
                <li key={label}><Card><p className="text-2xl font-semibold">{value}</p><p className="text-sm text-muted">{label}</p></Card></li>
              ))}
            </ul>
            <div className="mt-6 overflow-x-auto">
              <table className="w-full min-w-[48rem] border-collapse text-sm">
                <caption className="sr-only">Applied-learning register for {uni.name}</caption>
                <thead>
                  <tr className="border-b border-line text-left">
                    <th scope="col" className="py-2 pr-3">Module</th>
                    <th scope="col" className="py-2 pr-3">Brief</th>
                    <th scope="col" className="py-2 pr-3">Student</th>
                    <th scope="col" className="py-2 pr-3">Status</th>
                    <th scope="col" className="py-2 pr-3">Completed</th>
                    <th scope="col" className="py-2">Credentials</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.placement_id} className="border-b border-line align-top">
                      <td className="py-2 pr-3">{r.module_code}</td>
                      <td className="py-2 pr-3">{r.brief_title}<span className="block text-muted">{r.venture_name}{r.cross_university ? " (another university)" : ""}</span></td>
                      <td className="py-2 pr-3">{r.student_name}</td>
                      <td className="py-2 pr-3">{placementStatusLabels[r.status]}</td>
                      <td className="py-2 pr-3">{r.completed_at ? formatDate(r.completed_at) : ""}</td>
                      <td className="py-2">{r.credentials.map((c) => credentialLabels[c]).join(", ")}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="mt-10 flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-lg font-semibold">Figures for {uni.name}</h3>
              <ButtonLink href={`/metrics-csv?university=${uni.id}`} variant="secondary" prefetch={false}>Download figures (CSV)</ButtonLink>
            </div>
            <p className="mb-4 mt-1 text-sm text-muted">Numbers from 1 to 4 are hidden so individuals can&apos;t be identified.</p>
            <MetricsTables rows={metrics} level={4} idPrefix={`m-${uni.id}`} />
          </section>
        );
      })}
    </>
  );
}
