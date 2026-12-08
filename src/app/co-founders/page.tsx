import type { Metadata } from "next";
import Link from "next/link";
import { RoleCard } from "@/components/jobs/cards";
import { Photo } from "@/components/photo";
import { ButtonLink, Container } from "@/components/ui";
import { photos } from "@/config/photos";
import { roleTypeLabels } from "@/lib/format";
import { publicRoles, upcomingEvents } from "@/lib/public-data";
import { DateBlock } from "@/components/events/date-block";

export const metadata: Metadata = {
  title: "Co-founders and roles",
  description: "Open co-founder roles, early hires and paid internships at ventures across Tayside's universities.",
};

function chip(active: boolean) {
  return `inline-flex min-h-10 items-center rounded-full border-2 px-3.5 text-sm font-semibold ${active ? "border-ink bg-ink text-canvas" : "border-line bg-surface hover:border-ink"}`;
}

export default async function CoFounders({ searchParams }: PageProps<"/co-founders">) {
  const sp = await searchParams;
  const type = typeof sp.type === "string" && sp.type in roleTypeLabels ? sp.type : undefined;
  const uni = typeof sp.uni === "string" ? sp.uni : undefined;
  const [all, events] = await Promise.all([publicRoles(), upcomingEvents(20, { type: "matching_night" })]);
  const unis = [...new Set(all.map((r) => r.university).filter((u): u is string => !!u))].sort();
  const roles = all.filter((r) => (!type || r.type === type) && (!uni || r.university === uni));
  const href = (t?: string, u?: string) => {
    const q = new URLSearchParams();
    if (t) q.set("type", t);
    if (u) q.set("uni", u);
    return `/co-founders${q.toString() ? `?${q}` : ""}#roles`;
  };
  const matching = events[0];

  return (
    <>
      <section className="-mt-10 border-b-2 border-ink bg-estuary text-white">
        <Container wide className="grid gap-10 py-14 lg:grid-cols-[1.2fr_1fr] lg:items-center">
          <div>
            <h1 className="font-display text-[clamp(2.5rem,6vw,4.75rem)]">Find the people to build it with.</h1>
            <p className="mt-5 max-w-xl text-xl text-[#d7e1e4]">
              Co-founders, first hires and paid internships at ventures across the University of Dundee, Abertay and
              St Andrews. Or put yourself forward and let founders find you.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="#roles" className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-on-jute hover:bg-white">
                Browse {all.length ? `${all.length} open roles` : "open roles"}
              </Link>
              <Link href="/app/roles/new" className="inline-flex min-h-11 items-center rounded-full border-2 border-white px-5 font-semibold hover:bg-white hover:text-on-jute">
                Post a role
              </Link>
            </div>
          </div>
          <Photo photo={photos.laptops} priority sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] rounded-lg" />
        </Container>
      </section>

      <Container wide>
        <section id="roles" aria-labelledby="roles-h" className="scroll-mt-6 py-14">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="roles-h" className="font-display text-4xl">Open roles</h2>
            <p className="text-muted">Every role is checked by the network team before it appears.</p>
          </div>
          <nav aria-label="Filter roles" className="mt-6 space-y-3">
            <ul className="flex flex-wrap gap-2">
              <li><Link href={href(undefined, uni)} className={chip(!type)} aria-current={!type ? "page" : undefined}>All roles</Link></li>
              {Object.entries(roleTypeLabels).map(([k, l]) => (
                <li key={k}><Link href={href(k, uni)} className={chip(type === k)} aria-current={type === k ? "page" : undefined}>{l}</Link></li>
              ))}
            </ul>
            {unis.length > 1 ? (
              <ul className="flex flex-wrap gap-2">
                {unis.map((u) => (
                  <li key={u}><Link href={href(type, uni === u ? undefined : u)} className={chip(uni === u)} aria-current={uni === u ? "page" : undefined}>{u}</Link></li>
                ))}
              </ul>
            ) : null}
          </nav>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">
            {roles.length ? roles.map((r) => <RoleCard key={r.id} r={r} />) : (
              <p className="text-lg text-muted lg:col-span-2">
                No public roles of that kind right now. Members see every role on the{" "}
                <Link href="/app/roles" className="text-accent underline">members&apos; board</Link>.
              </p>
            )}
          </div>
          <p className="mt-6 text-sm text-muted">
            Some founders show their roles to members only. <Link href="/join" className="text-accent underline">Join</Link> to see them all.
            Equity-only roles: take independent advice before agreeing anything. Unpaid internships must follow UK minimum wage rules.
          </p>
        </section>
      </Container>

      <section aria-labelledby="how-h" className="border-y-2 border-ink bg-surface py-14">
        <Container wide>
          <h2 id="how-h" className="font-display text-4xl">Looking for a co-founder?</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-4">
            {[
              ["Make a profile", "Your skills, what you're looking for and your hours. It stays hidden until you choose to show it to members. Never public, never on search engines."],
              ["Browse people", "People who complement you come first: a designer sees developers. People at other universities get a boost, because that's who you haven't met."],
              ["Ask for an introduction", "Add a short note. Only if they say yes do you both see each other's email."],
              ["Try a sprint first", "Work together for two to four weeks before committing. Then agree roles and equity in writing."],
            ].map(([t, d], i) => (
              <li key={t} className="border-t-2 border-ink pt-3">
                <p className="font-display text-3xl text-accent">{i + 1}</p>
                <h3 className="font-wide mt-1 text-xl">{t}</h3>
                <p className="mt-2 text-muted">{d}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/join">Make your profile</ButtonLink>
            <ButtonLink href="/co-founder-agreements" variant="secondary">How to agree it in writing</ButtonLink>
          </div>
        </Container>
      </section>

      {matching ? (
        <section className="py-14">
          <Container wide>
            <Link href={`/events/${matching.id}`} className="group flex flex-wrap items-center gap-6 rounded-lg border-2 border-ink p-6 hover:bg-surface">
              <DateBlock iso={matching.starts_at} size="lg" />
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-accent">Next matching night</p>
                <h2 className="font-display mt-1 text-3xl group-hover:underline group-hover:underline-offset-4">{matching.title}</h2>
                <p className="mt-1 text-muted">Pitch your idea or your skills, then meet people in structured conversations.</p>
              </div>
            </Link>
          </Container>
        </section>
      ) : null}
    </>
  );
}
