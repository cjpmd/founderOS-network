import type { Metadata } from "next";
import Link from "next/link";
import { EventRow } from "@/components/events/event-row";
import { PerkLogo } from "@/components/perks";
import { Notice } from "@/components/ui";
import { perks } from "@/config/perks";
import { requireUser } from "@/lib/auth";
import { roleLabels } from "@/lib/labels";
import { upcomingEvents } from "@/lib/public-data";
import { createClient } from "@/lib/supabase/server";
import { checkinsDue, type Checkin } from "@/lib/checkins";
import { matchingGaps, rankProfiles } from "@/lib/matching";
import { PROFILE_COLUMNS, type MemberProfile } from "@/lib/members";

export const metadata: Metadata = { title: "Home" };

type MyProfile = { bio: string; skills: string[]; course_or_role: string; looking_for: string; visible_in_browse: boolean };

export default async function Dashboard() {
  const user = await requireUser();
  const status = user.profile?.membership_status;
  const supabase = await createClient();
  const now = new Date().toISOString();
  const canApprove = user.isAdmin || user.universityAdminFor.length > 0;

  const count = async (q: PromiseLike<{ count: number | null }>) => (await q).count ?? 0;
  const [profileRes, ventureRes, introsWaiting, applicationsWaiting, placementsActive, approvalsWaiting, events] = await Promise.all([
    supabase.from("profiles").select("bio, skills, course_or_role, looking_for, visible_in_browse").eq("user_id", user.id).maybeSingle<MyProfile>(),
    supabase.from("venture_members").select("ventures(id, name)").eq("user_id", user.id).returns<{ ventures: { id: string; name: string } | null }[]>(),
    count(supabase.from("intro_requests").select("id", { count: "exact", head: true }).eq("to_user", user.id).eq("status", "pending").gt("expires_at", now)),
    count(supabase.from("role_applications").select("id", { count: "exact", head: true }).eq("status", "pending").neq("user_id", user.id)),
    count(supabase.from("placements").select("id", { count: "exact", head: true }).eq("student_user_id", user.id).in("status", ["agreement_pending", "live"])),
    canApprove ? count(supabase.from("user_roles").select("id", { count: "exact", head: true }).eq("status", "pending")) : Promise.resolve(0),
    upcomingEvents(3),
  ]);
  const p = profileRes.data;

  // Co-founder matching: check-ins due and this week's top suggestions.
  let checkinCount = 0;
  let topMatches: { user_id: string; display_name: string; reasons: string[] }[] = [];
  let gaps: string[] = [];
  if (user.isMember) {
    const [{ data: me }, { data: intros }, { data: checkins }, { data: others }] = await Promise.all([
      supabase.from("profiles").select(PROFILE_COLUMNS).eq("user_id", user.id).maybeSingle<MemberProfile>(),
      supabase.from("intro_requests").select("id, from_user, to_user, status, responded_at, created_at")
        .returns<{ id: string; from_user: string; to_user: string; status: string; responded_at: string | null; created_at: string }[]>(),
      supabase.from("intro_checkins").select("intro_id, outcome, updated_at").eq("user_id", user.id).returns<Checkin[]>(),
      supabase.from("profiles").select(PROFILE_COLUMNS).eq("visible_in_browse", true).eq("membership_status", "approved")
        .neq("user_id", user.id).limit(300).returns<MemberProfile[]>(),
    ]);
    checkinCount = checkinsDue(intros ?? [], checkins ?? []).length;
    if (me) {
      gaps = matchingGaps(me);
      const known = new Set((intros ?? []).flatMap((i) => [i.from_user, i.to_user]));
      topMatches = rankProfiles(me, others ?? []).filter((o) => !known.has(o.user_id) && !o.blocked && o.score >= 20).slice(0, 3);
    }
  }
  const ventures = (ventureRes.data ?? []).flatMap((r) => (r.ventures ? [r.ventures] : []));

  const checklist: [boolean, string, string][] = [
    [!!p?.course_or_role, "Add your course or role", "/app/profile"],
    [!!p?.bio && p.bio.length > 40, "Write a short bio", "/app/profile"],
    [(p?.skills?.length ?? 0) >= 3, "List three or more skills", "/app/profile"],
    [!!p && p.looking_for !== "none", "Say what you're looking for", "/app/profile"],
    [!!p?.visible_in_browse, "Let other members find you", "/app/profile"],
  ];
  const done = checklist.filter(([d]) => d).length;

  const todo: [number, string, string][] = (
    [
      [introsWaiting, introsWaiting === 1 ? "introduction request waiting for you" : "introduction requests waiting for you", "/app/intros"],
      [checkinCount, checkinCount === 1 ? "introduction to check in on: did you meet?" : "introductions to check in on: did you meet?", "/app/intros#checkin-h"],
      [applicationsWaiting, applicationsWaiting === 1 ? "application to one of your roles" : "applications to your roles", "/app/ventures"],
      [placementsActive, placementsActive === 1 ? "placement in progress" : "placements in progress", "/app/projects"],
      [approvalsWaiting, approvalsWaiting === 1 ? "role request to approve" : "role requests to approve", "/app/approvals"],
    ] as [number, string, string][]
  ).filter(([n]) => n > 0);

  const actions: [string, string, string][] = user.isMember
    ? [
        ["/app/people", "Find people", "Co-founders and teammates"],
        ["/app/roles", "Browse roles", "Paid roles and internships"],
        ["/app/projects", "Projects for credit", "Briefs that fit your course"],
        [ventures.length ? `/app/briefs/new?venture=${ventures[0].id}` : "/app/ventures", "Post a brief", "Students work on it for credit"],
        ["/studio", "Request a pod", "A fixed package of supervised student work"],
        [ventures.length ? `/app/roles/new` : "/app/ventures", "Post a role", "Hire or find a co-founder"],
        ["/app/support", "Ask for support", "An expert for one problem"],
        ["/offers", "Free help", "Office hours and mentoring from professionals"],
      ]
    : [["/app/give", "Give back", "Office hours, mentoring or pro bono work"], ["/app/expert", "Offer expertise", "Help founders with one problem"], ["/events", "What's on", "Masterclasses and events"], ["/resources", "Free tools", "Credits and funding"]];

  const forMe = perks.filter((x) => (user.profile?.affiliation === "student" ? x.for === "students" : x.for === "startups" || ventures.length === 0)).slice(0, 4);

  return (
    <>
      <header className="mb-8 border-b-2 border-ink pb-6">
        <h1 className="font-display text-4xl sm:text-5xl">Hello{user.profile?.display_name ? `, ${user.profile.display_name}` : ""}</h1>
        {user.roles.length ? (
          <p className="mt-2 text-muted">
            {user.roles.map((r) => `${roleLabels[r.role]}${r.status === "approved" ? "" : ` (${r.status})`}`).join(" · ")}
          </p>
        ) : null}
      </header>

      <div className="space-y-4">
        {status === "pending" ? (
          <Notice tone="warn">Your graduate membership is waiting for your university to approve it. We&apos;ll email you.</Notice>
        ) : null}
        {status === "not_member" && user.profile?.affiliation === "partner" ? (
          <Notice>
            You&apos;re signed in as a partner. Experts can <Link href="/app/expert" className="text-accent underline">offer expertise</Link>;
            funders can <Link href="/funders" className="text-accent underline">register interest</Link>.
          </Notice>
        ) : null}
        {status === "not_member" && user.profile?.affiliation !== "partner" ? (
          <Notice tone="warn">We couldn&apos;t confirm your membership. Use a partner university email and confirm you&apos;re 18 or over.</Notice>
        ) : null}
      </div>

      {todo.length ? (
        <section aria-labelledby="todo-h" className="mt-8">
          <h2 id="todo-h" className="font-wide text-xl">Needs your attention</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {todo.map(([n, label, href]) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-4 rounded-lg border-2 border-ink bg-jute/30 p-4 hover:bg-jute/50">
                  <span className="font-display tabular text-4xl">{n}</span>
                  <span className="font-semibold">{label}</span>
                  <span aria-hidden="true" className="ml-auto">→</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="do-h" className="mt-10">
        <h2 id="do-h" className="font-wide text-xl">What do you want to do?</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {actions.map(([href, title, sub]) => (
            <li key={title}>
              <Link href={href} className="group flex h-full flex-col rounded-lg border-2 border-line bg-surface p-4 hover:border-ink">
                <span className="font-wide text-lg group-hover:underline group-hover:underline-offset-4">{title}</span>
                <span className="text-sm text-muted">{sub}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {user.isMember && (topMatches.length || gaps.length) ? (
        <section aria-labelledby="match-h" className="mt-10">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="match-h" className="font-wide text-xl">Your best matches this week</h2>
            <Link href="/app/people" className="text-sm font-semibold text-accent underline">All people</Link>
          </div>
          {gaps.length ? (
            <p className="mt-2 text-muted">
              Add {gaps.join(", ")} for better suggestions.{" "}
              <Link href="/app/profile#matching" className="font-semibold text-accent underline">Matching preferences</Link>
            </p>
          ) : null}
          {topMatches.length ? (
            <ul className="mt-3 grid gap-3 sm:grid-cols-3">
              {topMatches.map((m) => (
                <li key={m.user_id}>
                  <Link href={`/app/people/${m.user_id}`} className="flex h-full flex-col rounded-lg border-2 border-line bg-surface p-4 hover:border-ink">
                    <span className="font-wide text-lg">{m.display_name || "Member"}</span>
                    <span className="mt-1 text-sm text-muted">{m.reasons[0]}</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ) : null}

      <div className="mt-10 grid gap-8 xl:grid-cols-2">
        {user.isMember ? (
          <section aria-labelledby="prof-h" className="rounded-lg border-2 border-ink p-5">
            <div className="flex items-baseline justify-between gap-4">
              <h2 id="prof-h" className="font-wide text-xl">Your profile</h2>
              <p className="tabular text-sm text-muted">{done} of {checklist.length} done</p>
            </div>
            <div className="mt-3 h-2 overflow-hidden rounded-full bg-line" aria-hidden="true">
              <div className="h-full bg-accent" style={{ width: `${(done / checklist.length) * 100}%` }} />
            </div>
            <ul className="mt-4 space-y-1.5">
              {checklist.map(([ok, label, href]) => (
                <li key={label} className="flex items-center gap-2">
                  <span aria-hidden="true" className={`flex size-5 items-center justify-center rounded-full text-xs ${ok ? "bg-accent text-white" : "border-2 border-line"}`}>{ok ? "✓" : ""}</span>
                  {ok ? <span className="text-muted">{label}<span className="sr-only"> (done)</span></span> : <Link href={href} className="text-accent underline underline-offset-4">{label}</Link>}
                </li>
              ))}
            </ul>
            {ventures.length ? (
              <p className="mt-4 border-t border-line pt-3 text-sm">
                Your ventures: {ventures.map((v, i) => <span key={v.id}>{i ? ", " : ""}<Link href={`/app/ventures/${v.id}`} className="font-semibold text-accent underline">{v.name}</Link></span>)}
              </p>
            ) : null}
          </section>
        ) : null}

        <section aria-labelledby="ev-h">
          <div className="flex items-baseline justify-between gap-4">
            <h2 id="ev-h" className="font-wide text-xl">Coming up</h2>
            <Link href="/events" className="text-sm font-semibold text-accent underline">All events</Link>
          </div>
          {events.length ? events.map((e) => <EventRow key={e.id} e={e} />) : <p className="mt-3 text-muted">Nothing booked in yet.</p>}
        </section>
      </div>

      <section aria-labelledby="perk-h" className="mt-10">
        <div className="flex items-baseline justify-between gap-4">
          <h2 id="perk-h" className="font-wide text-xl">Free tools for you</h2>
          <Link href="/resources#tools" className="text-sm font-semibold text-accent underline">All free tools</Link>
        </div>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {forMe.map((x) => (
            <li key={x.id}>
              <a href={x.url} rel="noopener" target="_blank" className="flex h-full items-center gap-3 rounded-lg border-2 border-line bg-surface p-3 hover:border-ink">
                <span className="flex size-11 shrink-0 items-center justify-center rounded text-white [&_span]:text-base" style={{ backgroundColor: x.color }}>
                  <PerkLogo p={x} className="size-6" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-semibold">{x.name}</span>
                  <span className="block text-sm text-muted">{x.value}</span>
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </a>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
