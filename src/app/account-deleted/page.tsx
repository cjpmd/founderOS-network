import type { Metadata } from "next";
import { ButtonLink, Container, PageHeader } from "@/components/ui";

export const metadata: Metadata = { title: "Account deleted", robots: { index: false } };

export default function AccountDeleted() {
  return (
    <Container>
      <PageHeader title="Your account has been deleted" intro="We've deleted your account and the information linked to it. You're welcome back any time." />
      <ButtonLink href="/">Back to the home page</ButtonLink>
    </Container>
  );
}
