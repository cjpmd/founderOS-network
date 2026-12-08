import type { Metadata } from "next";
import Link from "next/link";
import { Card, PageHeader } from "@/components/ui";
import { stageLabels } from "@/lib/format";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { VentureForm } from "./venture-form";

export const metadata: Metadata = { title: "My ventures" };

type Row = { venture_id: string; role_title: string; ventures: { id: string; name: string; one_liner: string; stage: string } | null };

export default async function VenturesPage() {
  const user = await requireMember("/app/ventures");
  const supabase = await createClient();
  const { data } = await supabase
    .from("venture_members")
    .select("venture_id, role_title, ventures(id, name, one_liner, stage)")
    .eq("user_id", user.id)
    .returns<Row[]>();

  return (
    <>
      <PageHeader title="My ventures" intro="Add your venture to post roles, and later briefs for students on credit-bearing modules." />
      {(data ?? []).length ? (
        <ul className="mb-10 grid gap-4 sm:grid-cols-2">
          {(data ?? []).map((r) =>
            r.ventures ? (
              <li key={r.venture_id}>
                <Card>
                  <h2 className="text-lg font-semibold">
                    <Link href={`/app/ventures/${r.ventures.id}`} className="hover:text-accent">{r.ventures.name}</Link>
                  </h2>
                  <p className="text-sm text-muted">{stageLabels[r.ventures.stage]} · {r.role_title}</p>
                  {r.ventures.one_liner ? <p className="mt-2 text-sm">{r.ventures.one_liner}</p> : null}
                </Card>
              </li>
            ) : null,
          )}
        </ul>
      ) : null}
      <h2 className="mb-4 text-xl font-semibold">Add a venture</h2>
      <VentureForm isStaff={user.profile?.affiliation === "staff"} />
    </>
  );
}
