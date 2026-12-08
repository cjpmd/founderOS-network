import type { Metadata } from "next";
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
          funders. Request the role that fits you and the network team will review it.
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
            <ButtonLink href="/app/roles" variant="secondary">Request a role</ButtonLink>
          </div>
        </Card>
        <Card>
          <h2 className="font-semibold">Coming next</h2>
          <p className="mt-2 text-sm text-muted">
            Your profile, co-founder matching, the roles board and projects for credit arrive in the next phases of the
            build.
          </p>
        </Card>
      </div>
    </>
  );
}
