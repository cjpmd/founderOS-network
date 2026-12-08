import type { Metadata } from "next";
import Link from "next/link";
import { Button, Card, Field, Notice, PageHeader, inputClass } from "@/components/ui";
import { formatDate, payLabels, roleTypeLabels } from "@/lib/format";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Roles board" };

type Post = {
  id: string; title: string; type: string; pay: string; commitment: string; skills: string[];
  closes_on: string | null; ventures: { name: string } | null;
};

export default async function RolesBoard({ searchParams }: PageProps<"/app/roles">) {
  await requireMember("/app/roles");
  const sp = await searchParams;
  const type = typeof sp.type === "string" && sp.type in roleTypeLabels ? sp.type : "";
  const pay = typeof sp.pay === "string" && sp.pay in payLabels ? sp.pay : "";
  const supabase = await createClient();
  let query = supabase
    .from("roles_posts")
    .select("id, title, type, pay, commitment, skills, closes_on, ventures(name)")
    .eq("moderation_status", "approved")
    .or(`closes_on.is.null,closes_on.gte.${new Date().toISOString().slice(0, 10)}`)
    .order("created_at", { ascending: false });
  if (type) query = query.eq("type", type);
  if (pay) query = query.eq("pay", pay);
  const { data } = await query.returns<Post[]>();

  return (
    <>
      <PageHeader title="Roles board" intro="Co-founder, early hire, internship and project roles from network ventures. Every post is checked by the network team." />
      <form method="get" className="mb-6 grid gap-4 rounded-xl border border-line bg-surface p-4 sm:grid-cols-3" aria-label="Filter roles">
        <Field label="Type" htmlFor="type">
          <select id="type" name="type" defaultValue={type} className={inputClass}>
            <option value="">Any</option>
            {Object.entries(roleTypeLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <Field label="Pay" htmlFor="pay">
          <select id="pay" name="pay" defaultValue={pay} className={inputClass}>
            <option value="">Any</option>
            {Object.entries(payLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
        </Field>
        <div className="flex items-end"><Button type="submit" variant="secondary" className="w-full">Filter</Button></div>
      </form>
      {(data ?? []).length === 0 ? <Notice>No open roles match. Try another filter.</Notice> : null}
      <ul className="grid gap-4 sm:grid-cols-2">
        {(data ?? []).map((p) => (
          <li key={p.id}>
            <Card className="h-full">
              <p className="text-sm font-semibold text-accent">{roleTypeLabels[p.type]} · {payLabels[p.pay]}</p>
              <h2 className="mt-1 text-lg font-semibold">
                <Link href={`/app/roles/${p.id}`} className="hover:text-accent">{p.title}</Link>
              </h2>
              <p className="text-sm text-muted">{p.ventures?.name}</p>
              {p.commitment ? <p className="mt-2 text-sm">{p.commitment}</p> : null}
              {p.skills.length ? <p className="mt-1 text-sm text-muted">Skills: {p.skills.join(", ")}</p> : null}
              {p.closes_on ? <p className="mt-1 text-sm text-muted">Closes {formatDate(p.closes_on)}</p> : null}
            </Card>
          </li>
        ))}
      </ul>
    </>
  );
}
