import type { Metadata } from "next";
import { ButtonLink, Notice, PageHeader } from "@/components/ui";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { BriefForm } from "./brief-form";

export const metadata: Metadata = { title: "Post a brief" };

export default async function NewBriefPage({ searchParams }: PageProps<"/app/briefs/new">) {
  const user = await requireMember("/app/briefs/new");
  const { venture } = await searchParams;
  const supabase = await createClient();
  const { data } = await supabase
    .from("venture_members")
    .select("ventures(id, name)")
    .eq("user_id", user.id)
    .returns<{ ventures: { id: string; name: string } | null }[]>();
  const ventures = (data ?? []).flatMap((r) => (r.ventures ? [r.ventures] : []));

  return (
    <>
      <PageHeader
        title="Post a brief for students"
        intro="Students on credit-bearing modules can work on it as part of their degree. Module leaders decide whether it fits their module, and nobody contacts you until they approve."
      />
      {ventures.length === 0 ? (
        <>
          <Notice>Add your venture first.</Notice>
          <div className="mt-4"><ButtonLink href="/app/ventures">Add a venture</ButtonLink></div>
        </>
      ) : (
        <BriefForm ventures={ventures} defaultVenture={typeof venture === "string" ? venture : ventures[0].id} />
      )}
    </>
  );
}
