import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Button, ButtonLink, Card, Notice, PageHeader, inputClass } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { assessmentLabels, briefTypeLabels, formatDate, placementStatusLabels } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { allocateStudent, decideEnrolment, decidePlacement, decideSuggestion } from "./actions";

export const metadata: Metadata = { title: "Module leader" };

type Module = { id: string; code: string; title: string; places: number; allocation_mode: string; assessment_type: string; is_example: boolean; owner_academic_id: string | null };
type Enrolment = { module_id: string; user_id: string; confirmed_by_academic: boolean };
type BriefLite = { id: string; title: string; problem: string; deliverable: string; brief_type: string; hours: number; window_start: string; window_end: string; ventures: { name: string } | null } | null;
type Suggestion = { id: string; brief_id: string; module_id: string; score: number; reasons: string[]; status: string; briefs: BriefLite };
type Placement = { id: string; module_id: string; brief_id: string; student_user_id: string; status: string; flagged: boolean; flag_reason: string; briefs: { title: string } | null };

export default async function AcademicPage({ searchParams }: PageProps<"/app/academic">) {
  const user = await requireUser("/app/academic");
  if (!user.has("academic") && !user.universityAdminFor.length && !user.isAdmin) redirect("/app");
  const { error } = await searchParams;
  const supabase = await createClient();

  // Module leaders see the modules they own; university contacts see their university's.
  let moduleQuery = supabase.from("modules").select("id, code, title, places, allocation_mode, assessment_type, is_example, owner_academic_id").order("code");
  moduleQuery = user.universityAdminFor.length && !user.isAdmin
    ? moduleQuery.or(`owner_academic_id.eq.${user.id},university_id.in.(${user.universityAdminFor.join(",")})`)
    : user.isAdmin ? moduleQuery : moduleQuery.eq("owner_academic_id", user.id);
  const { data: modules } = await moduleQuery.returns<Module[]>();
  const moduleIds = (modules ?? []).map((m) => m.id);
  const none = ["00000000-0000-0000-0000-000000000000"];
  const ids = moduleIds.length ? moduleIds : none;

  const [{ data: enrolments }, { data: suggestions }, { data: placements }] = await Promise.all([
    supabase.from("module_enrolments").select("module_id, user_id, confirmed_by_academic").in("module_id", ids).returns<Enrolment[]>(),
    supabase.from("match_suggestions")
      .select("id, brief_id, module_id, score, reasons, status, briefs(id, title, problem, deliverable, brief_type, hours, window_start, window_end, ventures(name))")
      .in("module_id", ids).in("status", ["suggested", "approved"]).order("score", { ascending: false }).returns<Suggestion[]>(),
    supabase.from("placements").select("id, module_id, brief_id, student_user_id, status, flagged, flag_reason, briefs(title)")
      .in("module_id", ids).neq("status", "withdrawn").order("created_at", { ascending: false }).returns<Placement[]>(),
  ]);

  const studentIds = [...new Set([...(enrolments ?? []).map((e) => e.user_id), ...(placements ?? []).map((p) => p.student_user_id)])];
  const { data: names } = studentIds.length
    ? await supabase.from("profiles").select("user_id, display_name, course_or_role").in("user_id", studentIds)
    : { data: [] as { user_id: string; display_name: string; course_or_role: string }[] };
  const name = (id: string) => names?.find((n) => n.user_id === id)?.display_name || "Student";
  const mod = (id: string) => modules?.find((m) => m.id === id);

  const pendingEnrolments = (enrolments ?? []).filter((e) => !e.confirmed_by_academic);
  const toDecide = (suggestions ?? []).filter((s) => s.status === "suggested" && s.briefs);
  const approved = (suggestions ?? []).filter((s) => s.status === "approved" && s.briefs);
  const proposed = (placements ?? []).filter((p) => p.status === "proposed");
  const active = (placements ?? []).filter((p) => p.status !== "proposed");
  const placedOn = (briefId: string, moduleId: string) =>
    new Set((placements ?? []).filter((p) => p.brief_id === briefId && p.module_id === moduleId).map((p) => p.student_user_id));

  return (
    <>
      <PageHeader title="Module leader" intro="You approve every placement and do all the marking. Nobody at a venture is contacted until you approve." />
      {error ? <div className="mb-6"><Notice tone="error">{String(error)}</Notice></div> : null}

      <section aria-labelledby="mods-h">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="mods-h" className="text-xl font-semibold">My modules</h2>
          <ButtonLink href="/app/academic/modules/new" variant="secondary">Register a module</ButtonLink>
        </div>
        {(modules ?? []).length === 0 ? <p className="mt-2 text-muted">Register a module to start receiving suggested briefs.</p> : null}
        <ul className="mt-3 space-y-1">
          {(modules ?? []).map((m) => {
            const used = (placements ?? []).filter((p) => p.module_id === m.id && p.status !== "proposed").length;
            return (
              <li key={m.id}>
                <span className="font-semibold">{m.code}</span> {m.title}{m.is_example ? " (example)" : ""}{" "}
                <span className="text-sm text-muted">· {assessmentLabels[m.assessment_type]} · {used} of {m.places} places used · {m.allocation_mode === "student_applies" ? "students apply" : "you allocate"}</span>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="enrol-h" className="mt-10">
        <h2 id="enrol-h" className="text-xl font-semibold">Students to confirm ({pendingEnrolments.length})</h2>
        <ul className="mt-3 space-y-2">
          {pendingEnrolments.map((e) => (
            <li key={`${e.module_id}-${e.user_id}`} className="flex flex-wrap items-center gap-3">
              <span><span className="font-semibold">{name(e.user_id)}</span> says they&apos;re on {mod(e.module_id)?.code}</span>
              <form action={decideEnrolment} className="flex gap-2">
                <input type="hidden" name="moduleId" value={e.module_id} />
                <input type="hidden" name="userId" value={e.user_id} />
                <Button name="decision" value="confirm" type="submit" variant="secondary">Confirm</Button>
                <Button name="decision" value="remove" type="submit" variant="danger">Not on my module</Button>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="sug-h" className="mt-10">
        <h2 id="sug-h" className="text-xl font-semibold">Suggested briefs ({toDecide.length})</h2>
        <p className="mt-1 text-sm text-muted">Approving a brief shows it to students confirmed on that module. The venture isn&apos;t told.</p>
        <ul className="mt-3 space-y-4">
          {toDecide.map((s) => (
            <li key={s.id}>
              <Card className="space-y-2">
                <p className="text-sm font-semibold text-accent">For {mod(s.module_id)?.code} · match {s.score}/100</p>
                <h3 className="text-lg font-semibold">{s.briefs!.title}</h3>
                <p className="text-sm text-muted">
                  {s.briefs!.ventures?.name} · {briefTypeLabels[s.briefs!.brief_type]} · {s.briefs!.hours} hours · {formatDate(s.briefs!.window_start)} to {formatDate(s.briefs!.window_end)}
                </p>
                <p className="whitespace-pre-line text-sm">{s.briefs!.problem}</p>
                <p className="text-sm"><span className="font-semibold">Deliverable:</span> {s.briefs!.deliverable}</p>
                {s.reasons.length ? <ul className="text-sm">{s.reasons.map((r) => <li key={r}>• {r}</li>)}</ul> : null}
                <form action={decideSuggestion} className="flex gap-2">
                  <input type="hidden" name="id" value={s.id} />
                  <Button name="decision" value="approve" type="submit">Approve for my module</Button>
                  <Button name="decision" value="dismiss" type="submit" variant="secondary">Not a fit</Button>
                </form>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="apps-h" className="mt-10">
        <h2 id="apps-h" className="text-xl font-semibold">Student applications ({proposed.length})</h2>
        <ul className="mt-3 space-y-3">
          {proposed.map((p) => (
            <li key={p.id}>
              <Card className="flex flex-wrap items-center justify-between gap-3">
                <p><span className="font-semibold">{name(p.student_user_id)}</span> applied for &ldquo;{p.briefs?.title}&rdquo; through {mod(p.module_id)?.code}</p>
                <form action={decidePlacement} className="flex gap-2">
                  <input type="hidden" name="id" value={p.id} />
                  <Button name="decision" value="approve" type="submit">Approve placement</Button>
                  <Button name="decision" value="decline" type="submit" variant="secondary">Decline</Button>
                </form>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="alloc-h" className="mt-10">
        <h2 id="alloc-h" className="text-xl font-semibold">Allocate students</h2>
        <p className="mt-1 text-sm text-muted">For approved briefs. Only students you&apos;ve confirmed on the module are listed.</p>
        <ul className="mt-3 space-y-3">
          {approved.map((s) => {
            const already = placedOn(s.brief_id, s.module_id);
            const candidates = (enrolments ?? []).filter((e) => e.module_id === s.module_id && e.confirmed_by_academic && !already.has(e.user_id));
            return (
              <li key={s.id}>
                <Card className="space-y-2">
                  <p><span className="font-semibold">{s.briefs!.title}</span> <span className="text-sm text-muted">· {s.briefs!.ventures?.name} · {mod(s.module_id)?.code}</span></p>
                  {candidates.length ? (
                    <form action={allocateStudent} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="briefId" value={s.brief_id} />
                      <input type="hidden" name="moduleId" value={s.module_id} />
                      <label htmlFor={`student-${s.id}`} className="sr-only">Student</label>
                      <select id={`student-${s.id}`} name="studentId" className={`${inputClass} max-w-xs`}>
                        {candidates.map((c) => <option key={c.user_id} value={c.user_id}>{name(c.user_id)}</option>)}
                      </select>
                      <Button type="submit" variant="secondary">Allocate</Button>
                    </form>
                  ) : (
                    <p className="text-sm text-muted">No confirmed students left to allocate.</p>
                  )}
                </Card>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="active-h" className="mt-10">
        <h2 id="active-h" className="text-xl font-semibold">Placements</h2>
        <ul className="mt-3 space-y-2">
          {active.map((p) => (
            <li key={p.id} className={p.flagged ? "rounded-lg border border-warn/40 bg-warn-soft p-3" : ""}>
              <Link href={`/app/placements/${p.id}`} className="font-semibold text-accent underline">{name(p.student_user_id)}: {p.briefs?.title}</Link>{" "}
              <span className="text-sm text-muted">· {mod(p.module_id)?.code} · {placementStatusLabels[p.status]}</span>
              {p.flagged ? <p className="text-sm font-semibold text-warn">Needs attention: {p.flag_reason}</p> : null}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
