import type { Metadata } from "next";
import Link from "next/link";
import { Button, Card, Field, Notice, PageHeader, inputClass } from "@/components/ui";
import { requestById, startupRequests } from "@/config/requests";
import { lookingForLabels } from "@/lib/format";
import { founderStageLabels, matchingGaps, rankProfiles, skillAreaLabels, type RankedProfile } from "@/lib/matching";
import { PROFILE_COLUMNS, requireMember, type MemberProfile } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "People" };

const str = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().toLowerCase().slice(0, 40) : "");

function PersonCard({ p, uni, featured = false }: { p: RankedProfile<MemberProfile>; uni: string; featured?: boolean }) {
  return (
    <Card className={`h-full ${featured ? "border-2 border-ink" : ""}`}>
      <h3 className="text-lg font-semibold">
        <Link href={`/app/people/${p.user_id}`} className="hover:text-accent">{p.display_name || "Member"}</Link>
      </h3>
      <p className="text-sm text-muted">{[p.course_or_role, uni].filter(Boolean).join(" · ")}</p>
      <p className="mt-2 text-sm">
        {lookingForLabels[p.looking_for]}
        {p.founder_stage ? ` · ${founderStageLabels[p.founder_stage]?.split(":")[0]}` : ""}
      </p>
      {p.skill_areas?.length ? (
        <p className="mt-2 flex flex-wrap gap-1.5">
          {p.skill_areas.map((a) => <span key={a} className="rounded-full bg-accent-soft px-2 py-0.5 text-xs font-semibold">{skillAreaLabels[a]}</span>)}
          {p.hours_per_week ? <span className="rounded-full border border-line px-2 py-0.5 text-xs">{p.hours_per_week} hrs/week</span> : null}
        </p>
      ) : p.skills.length ? <p className="mt-2 text-sm text-muted">Skills: {p.skills.join(", ")}</p> : null}
      {p.reasons.length ? (
        <ul className="mt-3 space-y-1 text-sm">
          {p.reasons.slice(0, featured ? 4 : 3).map((r) => <li key={r}><span aria-hidden="true">✓ </span>{r}</li>)}
        </ul>
      ) : null}
      {p.blocked ? <p className="mt-2 text-sm text-muted"><span aria-hidden="true">! </span>{p.blocked}</p> : null}
    </Card>
  );
}

export default async function PeoplePage({ searchParams }: PageProps<"/app/people">) {
  const user = await requireMember("/app/people");
  const sp = await searchParams;
  const filters = {
    skill: str(sp.skill), uni: str(sp.uni), sector: str(sp.sector), looking: str(sp.looking),
    area: str(sp.area), request: str(sp.request),
  };
  const filtered = Object.values(filters).some(Boolean);
  const supabase = await createClient();

  let query = supabase
    .from("profiles")
    .select(PROFILE_COLUMNS)
    .eq("visible_in_browse", true)
    .eq("membership_status", "approved")
    .neq("user_id", user.id)
    .limit(300);
  if (filters.skill) query = query.contains("skills", [filters.skill]);
  if (filters.sector) query = query.contains("sectors", [filters.sector]);
  if (filters.area in skillAreaLabels) query = query.contains("skill_areas", [filters.area]);
  if (requestById(filters.request)) query = query.contains("request_ids", [filters.request]);
  if (filters.looking && filters.looking in lookingForLabels) query = query.eq("looking_for", filters.looking);
  if (/^[0-9a-f-]{36}$/.test(filters.uni)) query = query.eq("university_id", filters.uni);

  const [{ data: people }, { data: me }, { data: unis }, { data: intros }] = await Promise.all([
    query.returns<MemberProfile[]>(),
    supabase.from("profiles").select(PROFILE_COLUMNS).eq("user_id", user.id).single<MemberProfile>(),
    supabase.from("universities").select("id, short_name").order("short_name"),
    supabase.from("intro_requests").select("from_user, to_user").returns<{ from_user: string; to_user: string }[]>(),
  ]);
  const ranked = me ? rankProfiles(me, people ?? []) : [];
  const uniName = (id: string | null) => unis?.find((u) => u.id === id)?.short_name ?? "";
  const gaps = me ? matchingGaps(me) : [];

  // This week's suggestions: the strongest fits you haven't already been introduced to.
  const known = new Set((intros ?? []).flatMap((i) => [i.from_user, i.to_user]));
  const suggested = filtered ? [] : ranked.filter((p) => !known.has(p.user_id) && !p.blocked && p.score >= 20).slice(0, 4);
  const shown = new Set(suggested.map((p) => p.user_id));
  const rest = ranked.filter((p) => !shown.has(p.user_id));

  return (
    <>
      <PageHeader
        title="People"
        intro="Find a co-founder or a teammate. Introductions happen only when both of you say yes."
      />
      <div className="space-y-3">
        {me && !me.visible_in_browse ? (
          <Notice tone="warn">
            Your own profile is hidden, so others can&apos;t find you or ask for an introduction.{" "}
            <Link href="/app/profile" className="underline">Show my profile</Link>
          </Notice>
        ) : null}
        {gaps.length ? (
          <Notice>
            Better matches need a little more: add {gaps.join(", ")}.{" "}
            <Link href="/app/profile#matching" className="font-semibold underline">Set your matching preferences</Link>
          </Notice>
        ) : null}
      </div>

      {suggested.length ? (
        <section aria-labelledby="sugg-h" className="mt-8">
          <h2 id="sugg-h" className="font-wide text-xl">Your best matches this week</h2>
          <p className="mt-1 text-sm text-muted">Chosen from what you bring, what you&apos;re looking for, time and shared interests.</p>
          <ul className="mt-4 grid gap-4 sm:grid-cols-2">
            {suggested.map((p) => <li key={p.user_id}><PersonCard p={p} uni={uniName(p.university_id)} featured /></li>)}
          </ul>
        </section>
      ) : null}

      <form method="get" className="mt-10 grid gap-4 rounded-xl border border-line bg-surface p-4 sm:grid-cols-3 lg:grid-cols-6" aria-label="Filter people">
        <Field label="Brings" htmlFor="area">
          <select id="area" name="area" defaultValue={filters.area} className={inputClass}>
            <option value="">Anything</option>
            {Object.entries(skillAreaLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Request for Startups" htmlFor="request">
          <select id="request" name="request" defaultValue={filters.request} className={inputClass}>
            <option value="">Any</option>
            {startupRequests.map((r) => <option key={r.id} value={r.id}>{r.title}</option>)}
          </select>
        </Field>
        <Field label="Skill" htmlFor="skill">
          <input id="skill" name="skill" defaultValue={filters.skill} className={inputClass} placeholder="e.g. react" />
        </Field>
        <Field label="University" htmlFor="uni">
          <select id="uni" name="uni" defaultValue={filters.uni} className={inputClass}>
            <option value="">Any</option>
            {unis?.map((u) => <option key={u.id} value={u.id}>{u.short_name}</option>)}
          </select>
        </Field>
        <Field label="Looking for" htmlFor="looking">
          <select id="looking" name="looking" defaultValue={filters.looking} className={inputClass}>
            <option value="">Anything</option>
            {Object.entries(lookingForLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <div className="flex items-end gap-2">
          <Button type="submit" variant="secondary" className="w-full">Filter</Button>
        </div>
        <input type="hidden" name="sector" value={filters.sector} />
      </form>

      <section aria-labelledby="all-h" className="mt-6">
        <h2 id="all-h" className="sr-only">{filtered ? "Results" : "Everyone else"}</h2>
        <p className="text-sm text-muted" role="status">
          {rest.length} {rest.length === 1 ? "person" : "people"}{filtered ? " match your filters" : suggested.length ? " more, best fit first" : ", best fit first"}
          {filtered ? <> · <Link href="/app/people" className="text-accent underline">Clear filters</Link></> : null}
        </p>
        <ul className="mt-3 grid gap-4 sm:grid-cols-2">
          {rest.map((p) => <li key={p.user_id}><PersonCard p={p} uni={uniName(p.university_id)} /></li>)}
        </ul>
      </section>

      <aside className="mt-12 rounded-lg border-2 border-ink bg-surface p-5">
        <h2 className="font-wide text-lg">How to find a co-founder</h2>
        <ul className="mt-2 space-y-1.5">
          <li>Write a specific profile: what you&apos;ve built, what you want to build, and the hours you can give.</li>
          <li>Send a short, personal note with every request. Say why them.</li>
          <li>Meet within a week of connecting. Most good matches meet quickly.</li>
          <li>Work together on a <Link href="/app/sprints" className="text-accent underline">trial sprint</Link> before committing.</li>
          <li>Agree the basics early with a <Link href="/co-founder-agreements" className="text-accent underline">co-founder agreement</Link>.</li>
        </ul>
      </aside>
    </>
  );
}
