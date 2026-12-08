import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink, Card, Notice, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { roleLabels } from "@/lib/labels";

export const metadata: Metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const user = await requireUser();
  const status = user.profile?.membership_status;

  return (
    <>
      <PageHeader title={`Hello${user.profile?.display_name ? `, ${user.profile.display_name}` : ""}`} />

      {status === "pending" ? (
        <Notice tone="warn">
          Your graduate membership is waiting for approval from your university&apos;s team. We&apos;ll email you when
          it&apos;s done.
        </Notice>
      ) : null}
      {status === "not_member" && user.profile?.affiliation === "partner" ? (
        <Notice>
          You have an account but aren&apos;t a university member, which is normal for experts from partner firms and
          funders. Experts can <Link href="/app/expert" className="text-accent underline">apply to offer expertise</Link>.
          Funders, <Link href="/funders" className="text-accent underline">register interest</Link> and the network team will be in touch.
        </Notice>
      ) : null}
      {status === "not_member" && user.profile?.affiliation !== "partner" ? (
        <Notice tone="warn">
          We couldn&apos;t confirm your membership. You need to be 18 or over and use a member university email. Contact
          us if you think that&apos;s wrong.
        </Notice>
      ) : null}

      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        <Card>
          <h2 className="font-semibold">Your roles</h2>
          {user.roles.length === 0 ? (
            <p className="mt-2 text-sm text-muted">
              {user.isMember ? "Member" : "No roles yet"}. Experts, module leaders and university contacts can request
              a role.
            </p>
          ) : (
            <ul className="mt-2 space-y-1 text-sm">
              {user.roles.map((r) => (
                <li key={r.id}>
                  {roleLabels[r.role]} <span className="text-muted">({r.status})</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-4">
            <ButtonLink href="/app/request-role" variant="secondary">Request a role</ButtonLink>
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold">Get started</h2>
          {user.isMember ? (
            <ul className="mt-2 space-y-1 text-sm">
              <li><Link className="text-accent underline" href="/app/profile">Complete your profile</Link> and choose whether to be visible</li>
              <li><Link className="text-accent underline" href="/app/people">Find people</Link> who complement you</li>
              <li><Link className="text-accent underline" href="/app/roles">Browse the roles board</Link></li>
              <li><Link className="text-accent underline" href="/events">Come to a matching night</Link></li>
            </ul>
          ) : (
            <p className="mt-2 text-sm text-muted">Member features open once your membership is confirmed.</p>
          )}
        </Card>
      </div>
    </>
  );
}
