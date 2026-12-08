import type { Metadata } from "next";
import Link from "next/link";
import { Button, Card, Field, Notice, PageHeader, inputClass } from "@/components/ui";
import { lookingForLabels } from "@/lib/format";
import { rankProfiles } from "@/lib/matching";
import { PROFILE_COLUMNS, requireMember, type MemberProfile } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "People" };

const str = (v: string | string[] | undefined) => (typeof v === "string" ? v.trim().toLowerCase().slice(0, 40) : "");

export default async function PeoplePage({ searchParams }: PageProps<"/app/people">) {
  const user = await requireMember("/app/people");
  const sp = await searchParams;
  const filters = { skill: str(sp.skill), uni: str(sp.uni), sector: str(sp.sector), looking: str(sp.looking) };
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
  if (filters.looking && filters.looking in lookingForLabels) query = query.eq("looking_for", filters.looking);
  if (/^[0-9a-f-]{36}$/.test(filters.uni)) query = query.eq("university_id", filters.uni);

  const [{ data: people }, { data: me }, { data: unis }] = await Promise.all([
    query.returns<MemberProfile[]>(),
    supabase.from("profiles").select(PROFILE_COLUMNS).eq("user_id", user.id).single<MemberProfile>(),
    supabase.from("universities").select("id, short_name").order("short_name"),
  ]);
  const ranked = me ? rankProfiles(me, people ?? []) : [];
  const uniName = (id: string | null) => unis?.find((u) => u.id === id)?.short_name ?? "";

  return (
    <>
      <PageHeader
        title="People"
        intro="Members who've chosen to be visible. People who complement your skills come first, with a boost for other universities."
      />
      {me && !me.visible_in_browse ? (
        <Notice tone="warn">
          Your own profile is hidden, so others can&apos;t find you or reply with an introduction of their own.{" "}
          <Link href="/app/profile" className="underline">Show my profile</Link>
        </Notice>
      ) : null}

      <form method="get" className="mt-6 grid gap-4 rounded-xl border border-line bg-surface p-4 sm:grid-cols-5" aria-label="Filter people">
        <Field label="Skill" htmlFor="skill">
          <input id="skill" name="skill" defaultValue={filters.skill} className={inputClass} placeholder="e.g. react" />
        </Field>
        <Field label="Sector" htmlFor="sector">
          <input id="sector" name="sector" defaultValue={filters.sector} className={inputClass} placeholder="e.g. health" />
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
        <div className="flex items-end">
          <Button type="submit" variant="secondary" className="w-full">Filter</Button>
        </div>
      </form>

      <p className="mt-6 text-sm text-muted" role="status">{ranked.length} {ranked.length === 1 ? "person" : "people"}</p>
      <ul className="mt-3 grid gap-4 sm:grid-cols-2">
        {ranked.map((p) => (
          <li key={p.user_id}>
            <Card className="h-full">
              <h2 className="text-lg font-semibold">
                <Link href={`/app/people/${p.user_id}`} className="hover:text-accent">{p.display_name || "Member"}</Link>
              </h2>
              <p className="text-sm text-muted">{[p.course_or_role, uniName(p.university_id)].filter(Boolean).join(" · ")}</p>
              <p className="mt-2 text-sm">{lookingForLabels[p.looking_for]}</p>
              {p.skills.length ? <p className="mt-2 text-sm text-muted">Skills: {p.skills.join(", ")}</p> : null}
              {p.reasons.length ? (
                <ul className="mt-3 space-y-1 text-sm">
                  {p.reasons.slice(0, 3).map((r) => <li key={r}>• {r}</li>)}
                </ul>
              ) : null}
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
