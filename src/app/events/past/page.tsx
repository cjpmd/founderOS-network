import type { Metadata } from "next";
import Link from "next/link";
import { EventRow } from "@/components/events/event-row";
import { Container } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { pastEvents } from "@/lib/public-data";

export const metadata: Metadata = { title: "Past events", description: "Events the network has run, with recordings for members." };

export default async function PastEvents() {
  const events = await pastEvents();
  return (
    <>
      <PageHero tone="ink" title="Past events" intro="What you missed. Members can watch recordings where we made them." />
      <Container wide className="pt-12">
      {events.length ? (
        <div className="grid gap-x-10 lg:grid-cols-2">{events.map((e) => <EventRow key={e.id} e={e} past />)}</div>
      ) : (
        <p className="text-muted">Nothing here yet.</p>
      )}
      <p className="mt-10"><Link href="/events" className="font-semibold text-accent underline underline-offset-4">See what&apos;s coming up</Link></p>
    </Container>
    </>
  );
}
