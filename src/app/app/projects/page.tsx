import type { Metadata } from "next";
import Link from "next/link";
import { Button, Card, Field, Notice, PageHeader, inputClass } from "@/components/ui";
import { assessmentLabels, briefTypeLabels, formatDate, placementStatusLabels } from "@/lib/format";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { applyForBrief, joinModule } from "./actions";

export const metadata: Metadata = { title: "Projects for credit" };

type Module = { id: string; code: string; title: string; credits: number; level: string; assessment_type: string; allocation_mode: string; is_example: boolean };
type Enrolment = { module_id: string; confirmed_by_academic: boolean };
type Suggestion = {
  brief_id: string; module_id: string; reasons: string[];
  briefs: { id: string; title: string; problem: string; deliverable: string; brief_type: string; hours: number; window_start: string; window_end: string; ventures: { name: string } | null } | null;
};
type Placement = { id: string; status: string; brief_id: string; module_id: string; briefs: { title: string } | null };

export default async function ProjectsPage({ searchParams }: PageProps<"/app/projects">) {
  const user = await requireMember("/app/projects");
  const { error } = await searchParams;
  const supabase = await createClient();
  const [{ data: modules }, { data: enrolments }, { data: suggestions }, { data: placements }] = await Promise.all([
    supabase.from("modules").select("id, code, title, credits, level, assessment_type, allocation_mode, is_example")
      .eq("university_id", user.profile?.university_id ?? "").order("code").returns<Module[]>(),
    supabase.from("module_enrolments").select("module_id, confirmed_by_academic").eq("user_id", user.id).returns<Enrolment[]>(),
    supabase.from("match_suggestions")
      .select("brief_id, module_id, reasons, briefs(id, title, problem, deliverable, brief_type, hours, window_start, window_end, ventures(name))")
      .eq("status", "approved").returns<Suggestion[]>(),
    supabase.from("placements").select("id, status, brief_id, module_id, briefs(title)").eq("student_user_id", user.id)
      .order("created_at", { ascending: false }).returns<Placement[]>(),
  ]);

  const myModuleIds = new Set((enrolments ?? []).map((e) => e.module_id));
  const confirmed = new Set((enrolments ?? []).filter((e) => e.confirmed_by_academic).map((e) => e.module_id));
  const moduleById = (mid: string) => modules?.find((m) => m.id === mid);
  const appliedBriefs = new Set((placements ?? []).filter((p) => p.status !== "withdrawn").map((p) => p.brief_id));
  const openBriefs = (suggestions ?? []).filter((s) => confirmed.has(s.module_id) && s.briefs);
  const notJoined = (modules ?? []).filter((m) => !myModuleIds.has(m.id));

  return (
    <>
      <PageHeader
        title="Projects for credit"
        intro="Real briefs from network ventures that fit your credit-bearing modules. Your module leader approves every placement and does all the marking."
      />
      {error ? <Notice tone="error">{String(error)}</Notice> : null}

      <section aria-labelledby="modules-h">
        <h2 id="modules-h" className="text-xl font-semibold">My modules</h2>
        {(enrolments ?? []).length === 0 ? <p className="mt-2 text-muted">Add the modules you&apos;re taking. Your module leader confirms you.</p> : null}
        <ul className="mt-3 space-y-2">
          {(enrolments ?? []).map((e) => {
            const m = moduleById(e.module_id);
            return m ? (
              <li key={e.module_id}>
                <span className="font-semibold">{m.code}</span> {m.title}{" "}
                <span className="text-sm text-muted">· {e.confirmed_by_academic ? "confirmed" : "waiting for your module leader to confirm"}</span>
              </li>
            ) : null;
          })}
        </ul>
        {notJoined.length ? (
          <form action={joinModule} className="mt-4 flex max-w-xl flex-wrap items-end gap-3">
            <div className="min-w-0 flex-1">
              <Field label="Add a module" htmlFor="moduleId">
                <select id="moduleId" name="moduleId" required defaultValue="" className={inputClass}>
                  <option value="" disabled>Choose…</option>
                  {notJoined.map((m) => (
                    <option key={m.id} value={m.id}>{m.code} {m.title}{m.is_example ? " (example)" : ""}</option>
                  ))}
                </select>
              </Field>
            </div>
            <Button type="submit" variant="secondary">Add</Button>
          </form>
        ) : null}
      </section>

      <section aria-labelledby="briefs-h" className="mt-10">
        <h2 id="briefs-h" className="text-xl font-semibold">Briefs for your modules ({openBriefs.length})</h2>
        {openBriefs.length === 0 ? <p className="mt-2 text-muted">Nothing yet. Briefs appear here once your module leader approves them for your module.</p> : null}
        <ul className="mt-3 space-y-4">
          {openBriefs.map((s) => {
            const b = s.briefs!;
            const m = moduleById(s.module_id);
            return (
              <li key={`${s.brief_id}-${s.module_id}`}>
                <Card className="space-y-2">
                  <p className="text-sm font-semibold text-accent">{briefTypeLabels[b.brief_type]} · for {m?.code}</p>
                  <h3 className="text-lg font-semibold">{b.title}</h3>
                  <p className="text-sm text-muted">{b.ventures?.name} · about {b.hours} hours · {formatDate(b.window_start)} to {formatDate(b.window_end)}</p>
                  <p className="whitespace-pre-line">{b.problem}</p>
                  <p className="text-sm"><span className="font-semibold">Deliverable:</span> {b.deliverable}</p>
                  {m ? <p className="text-sm text-muted">Assessed as: {assessmentLabels[m.assessment_type]}</p> : null}
                  {appliedBriefs.has(b.id) ? (
                    <p className="text-sm font-semibold">You&apos;ve applied for this brief.</p>
                  ) : m?.allocation_mode === "student_applies" ? (
                    <form action={applyForBrief}>
                      <input type="hidden" name="briefId" value={b.id} />
                      <input type="hidden" name="moduleId" value={s.module_id} />
                      <Button type="submit">Apply through {m.code}</Button>
                    </form>
                  ) : (
                    <p className="text-sm text-muted">Your module leader allocates students to briefs on this module. Tell them if you&apos;re interested.</p>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="placements-h" className="mt-10">
        <h2 id="placements-h" className="text-xl font-semibold">My placements</h2>
        {(placements ?? []).length === 0 ? <p className="mt-2 text-muted">None yet.</p> : null}
        <ul className="mt-3 space-y-2">
          {(placements ?? []).map((p) => (
            <li key={p.id}>
              <Link href={`/app/placements/${p.id}`} className="font-semibold text-accent underline">{p.briefs?.title ?? "Placement"}</Link>{" "}
              <span className="text-sm text-muted">· {placementStatusLabels[p.status]}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
