import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/page-hero";
import { notFound } from "next/navigation";
import { RoleCard, Tag, VentureMark } from "@/components/jobs/cards";
import { ButtonLink, Container } from "@/components/ui";
import { ShareBar } from "@/components/share";
import { payLabels, roleTypeLabels, stageLabels } from "@/lib/format";
import { publicRole, publicRoles } from "@/lib/public-data";

export async function generateMetadata({ params }: PageProps<"/roles/[id]">): Promise<Metadata> {
  const r = await publicRole((await params).id);
  return r ? { title: `${r.title} at ${r.venture_name}`, description: r.venture_one_liner } : {};
}

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "Europe/London" });

export default async function RolePage({ params }: PageProps<"/roles/[id]">) {
  const { id } = await params;
  const r = await publicRole(id);
  if (!r) notFound();
  const more = (await publicRoles()).filter((x) => x.id !== r.id).slice(0, 4);
  return (
    <>
    <PageHero
      tone="estuary"
      size="md"
      title={r.title}
      above={<Link href="/co-founders#roles" className="label underline underline-offset-4">All open roles</Link>}
    >
      <div className="mt-5 flex items-center gap-4">
        <VentureMark name={r.venture_name} size="lg" />
        <p className="text-lg text-white/90">{r.venture_name}{r.university ? `, ${r.university}` : ""}</p>
      </div>
      <div className="mt-5 flex flex-wrap gap-1.5">
            <Tag strong>{roleTypeLabels[r.type] ?? r.type}</Tag>
            <Tag>{payLabels[r.pay] ?? r.pay}</Tag>
            {r.commitment ? <Tag>{r.commitment}</Tag> : null}
            <Tag>Stage: {stageLabels[r.venture_stage] ?? r.venture_stage}</Tag>
      </div>
    </PageHero>
    <Container wide>
      <div className="grid gap-10 py-10 lg:grid-cols-[1fr_22rem]">
        <div className="max-w-2xl">
          <section aria-labelledby="about-h">
            <h2 id="about-h" className="font-wide text-xl">About {r.venture_name}</h2>
            <p className="mt-2 text-lg">{r.venture_one_liner}</p>
          </section>
          <section aria-labelledby="role-h" className="mt-8">
            <h2 id="role-h" className="font-wide text-xl">The role</h2>
            <div className="prose mt-2 whitespace-pre-line">{r.description}</div>
          </section>
          {r.skills.length ? (
            <section aria-labelledby="skills-h" className="mt-8">
              <h2 id="skills-h" className="font-wide text-xl">Skills that help</h2>
              <ul className="mt-3 flex flex-wrap gap-1.5">{r.skills.map((s) => <li key={s}><Tag>{s}</Tag></li>)}</ul>
            </section>
          ) : null}
          {r.pay === "equity" ? (
            <p className="mt-8 rounded-lg bg-warn-soft p-4 text-[0.95rem]">
              This role is paid in equity only. Take independent advice before agreeing anything, and agree vesting and
              roles in writing. See <Link href="/co-founder-agreements" className="underline">co-founder agreements</Link>.
            </p>
          ) : null}
        </div>
        <aside aria-label="Apply">
          <div className="rounded-lg border-2 border-ink bg-surface p-6 shadow-[6px_6px_0_0_var(--color-ink)] lg:sticky lg:top-6">
            <p className="font-wide text-lg">Interested?</p>
            <p className="mt-2 text-muted">
              Apply with a short note in the members area. If the founder says yes, you both see each other&apos;s
              email. Open to students, staff and recent graduates of member universities.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <ButtonLink href={`/app/roles/${r.id}`}>Apply for this role</ButtonLink>
              <ButtonLink href="/join" variant="secondary">New here? Join first</ButtonLink>
            </div>
            <p className="mt-4 text-sm text-muted">{r.closes_on ? `Closes ${fmt(r.closes_on)}` : `Posted ${fmt(r.created_at)}`}</p>
            <ShareBar url={`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/roles/${r.id}`} title={`${r.title} at ${r.venture_name}`} kind="role" hint={false} className="mt-5 border-t border-line pt-4" />
          </div>
        </aside>
      </div>
      {more.length ? (
        <section aria-labelledby="more-h" className="border-t-2 border-ink py-10">
          <h2 id="more-h" className="font-display text-3xl">More open roles</h2>
          <div className="mt-6 grid gap-4 lg:grid-cols-2">{more.map((x) => <RoleCard key={x.id} r={x} />)}</div>
        </section>
      ) : null}
    </Container>
    </>
  );
}
