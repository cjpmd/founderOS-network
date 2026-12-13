import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Button, ButtonLink, Card, PageHeader } from "@/components/ui";
import { sectorLabels } from "@/config/give";
import { requireUser } from "@/lib/auth";
import { isUuid } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { joinOrganisation } from "../../actions";

export const metadata: Metadata = { title: "Join your organisation", robots: { index: false } };

export default async function JoinOrganisation({ params }: PageProps<"/app/give/join/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) notFound();
  const user = await requireUser(`/app/give/join/${id}`);
  const supabase = await createClient();
  const [{ data: org }, { data: expert }] = await Promise.all([
    supabase.from("supporter_orgs").select("id, name, sector").eq("id", id).eq("status", "approved").maybeSingle(),
    supabase.from("experts").select("id, supporter_org_id").eq("user_id", user.id).maybeSingle(),
  ]);
  if (!org) notFound();

  return (
    <>
      <PageHeader title={`Join ${org.name}`} intro={`${sectorLabels[org.sector]}. Your offers and hours will appear under your organisation's name.`} />
      <Card className="max-w-2xl space-y-3">
        {!expert ? (
          <>
            <p>First, join as an expert. Then come back to this link.</p>
            <ButtonLink href="/app/expert">Join as an expert</ButtonLink>
          </>
        ) : expert.supporter_org_id === org.id ? (
          <>
            <p>You&apos;re already part of {org.name}.</p>
            <ButtonLink href="/app/give">Go to Give back</ButtonLink>
          </>
        ) : (
          <form action={joinOrganisation} className="space-y-3">
            <input type="hidden" name="id" value={org.id} />
            <p>Give on behalf of {org.name}? You can still post offers in your own name too.</p>
            <Button type="submit">Join {org.name}</Button>
          </form>
        )}
      </Card>
    </>
  );
}
