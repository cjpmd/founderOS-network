import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Network admin", robots: { index: false } };

export default async function AdminHome() {
  const supabase = await createClient();
  const count = async (table: string, filter?: [string, string]) => {
    let q = supabase.from(table).select("*", { count: "exact", head: true });
    if (filter) q = q.eq(filter[0], filter[1]);
    return (await q).count ?? 0;
  };
  const [posts, briefs, reports, roles, members, experts, requests, referrals, funders] = await Promise.all([
    count("roles_posts", ["moderation_status", "pending"]),
    supabase.from("briefs").select("*", { count: "exact", head: true }).eq("moderation_status", "pending").neq("status", "draft").then((r) => r.count ?? 0),
    count("reports", ["status", "open"]),
    count("user_roles", ["status", "pending"]),
    count("profiles", ["membership_status", "pending"]),
    count("experts", ["status", "pending"]),
    count("expert_requests", ["status", "open"]),
    count("support_referrals", ["status", "new"]),
    count("funder_interest", ["status", "new"]),
  ]);
  const tiles: [string, number, string][] = [
    ["Role posts to check", posts, "/admin/moderation"],
    ["Briefs to check", briefs, "/admin/moderation"],
    ["Open reports", reports, "/admin/moderation"],
    ["Role requests", roles, "/app/approvals"],
    ["Graduates to approve", members, "/app/approvals"],
    ["Expert applications", experts, "/admin/experts"],
    ["Founders waiting for an expert", requests, "/admin/experts"],
    ["Support requests to route", referrals, "/admin/support"],
    ["New funder interest", funders, "/admin/funders"],
  ];
  return (
    <>
      <PageHeader title="Network admin" intro="What needs attention. See Figures for the network's numbers." />
      <ul className="grid gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {tiles.map(([label, n, href]) => (
          <li key={label}>
            <Link href={href}>
              <Card className="hover:border-accent">
                <p className="text-3xl font-semibold">{n}</p>
                <p className="mt-1 text-sm text-muted">{label}</p>
              </Card>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
