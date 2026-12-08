import type { Metadata } from "next";
import { ButtonLink, Container } from "@/components/ui";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Account deleted", robots: { index: false } };

export default function AccountDeleted() {
  return (
    <>
      <PageHero tone="ink" title="Your account has been deleted" intro="We've deleted your account and the information linked to it. You're welcome back any time." />
      <Container className="pt-12">
      <ButtonLink href="/">Back to the home page</ButtonLink>
    </Container>
    </>
  );
}
