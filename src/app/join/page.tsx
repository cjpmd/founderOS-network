import type { Metadata } from "next";
import { Container } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { site } from "@/config/site";
import { universities } from "@/config/universities";
import { JoinForm } from "./join-form";

export const metadata: Metadata = { title: "Join or sign in" };

export default async function JoinPage({ searchParams }: PageProps<"/join">) {
  const { next } = await searchParams;
  return (
    <>
      <PageHero tone="estuary"
        title="Join or sign in"
        intro={`${site.name} is open to students, staff and recent graduates of ${universities
          .map((u) => u.name)
          .join(", ")
          .replace(/, ([^,]*)$/, " and $1")}. We'll email you a sign-in link.`}
      />
      <Container className="pt-12">
      <JoinForm universities={universities.map((u) => ({ slug: u.slug, name: u.name }))} next={typeof next === "string" ? next : undefined} />
    </Container>
    </>
  );
}
