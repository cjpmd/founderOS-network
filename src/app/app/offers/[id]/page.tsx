import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, PageHeader } from "@/components/ui";
import { offerFormatLabels, offerKindLabels, type OfferKind } from "@/config/give";
import { pillarLabels } from "@/lib/format";
import { requireMember } from "@/lib/members";
import { publicOffer } from "@/lib/public-data";
import { createClient } from "@/lib/supabase/server";
import { AskForm } from "../ask-form";

export const metadata: Metadata = { title: "Ask for help", robots: { index: false } };

export default async function AskPage({ params }: PageProps<"/app/offers/[id]">) {
  const { id } = await params;
  const user = await requireMember(`/app/offers/${id}`);
  const offer = await publicOffer(id);
  if (!offer) notFound();
  const supabase = await createClient();
  const { data: rows } = await supabase.from("venture_members").select("ventures(id, name)").eq("user_id", user.id)
    .returns<{ ventures: { id: string; name: string } | null }[]>();
  const ventures = (rows ?? []).flatMap((r) => (r.ventures ? [r.ventures] : []));
  const giver = [offer.giver_name, offer.org_name ?? offer.organisation].filter(Boolean).join(", ");

  return (
    <>
      <PageHeader title={`Ask for: ${offer.title}`} intro={`${offerKindLabels[offer.kind as OfferKind]} with ${giver}.`} />
      <Card className="mb-8 max-w-2xl space-y-2">
        <p className="text-sm text-muted">{pillarLabels[offer.pillar]} · {offerFormatLabels[offer.format]}{offer.location ? `, ${offer.location}` : ""}{offer.session_length ? ` · ${offer.session_length}` : ""}</p>
        <p>{offer.description}</p>
        <p className="text-sm text-muted">{offer.places_left > 0 ? `${offer.places_left} of ${offer.places_per_term} places left this term.` : "Full this term."}</p>
      </Card>
      {offer.places_left > 0 ? (
        <AskForm offerId={offer.id} ventures={ventures} />
      ) : (
        <p className="text-muted">
          This one is full until next term. <Link href="/offers" className="text-accent underline">See other offers</Link> or{" "}
          <Link href="/app/support" className="text-accent underline">ask the Centre for Entrepreneurship</Link>.
        </p>
      )}
    </>
  );
}
