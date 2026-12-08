import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink, Container, Notice, PageHeader } from "@/components/ui";

/**
 * Temporary public pages so every link works during Phases 1–2.
 * Phase 3 replaces these with full content from /content.
 */
const pages: Record<string, { title: string; intro: string }> = {
  "how-it-works": { title: "How it works", intro: "Six services, one network, shared across member universities." },
  "co-founders": { title: "Co-founders and roles", intro: "Cross-campus co-founder matching, matching nights, trial sprints and a roles board." },
  projects: { title: "Projects for credit", intro: "Students on credit-bearing modules work on real venture briefs. Module leaders approve every placement and do all the marking." },
  academics: { title: "For module leaders", intro: "Register a module, review suggested briefs, approve placements and export an applied-learning register." },
  experts: { title: "Experts", intro: "Offer a few hours a term to founders anywhere in the network." },
  events: { title: "Events", intro: "Matching nights, founder treks, workshops and showcases." },
  stories: { title: "Founder stories", intro: "Behind-the-scenes episodes, clips and profiles of network founders." },
  founders: { title: "For founders", intro: "What you get from the network and how to join." },
  universities: { title: "For universities", intro: "What membership involves and how the network complements your own enterprise support." },
  funders: { title: "For funders", intro: "Meet founders at events and on founder treks. We don't list ventures seeking investment." },
  about: { title: "About and governance", intro: "Who runs the network, how decisions are made, and how conflicts of interest are handled." },
  privacy: { title: "Privacy notice", intro: "TODO-LEGAL: privacy notice to be supplied before launch." },
  accessibility: { title: "Accessibility statement", intro: "We aim to meet WCAG 2.2 AA. TODO-LEGAL: full statement before launch." },
  terms: { title: "Terms of use", intro: "TODO-LEGAL: terms to be supplied before launch." },
};

export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(pages).map((page) => ({ page }));
}

export async function generateMetadata({ params }: PageProps<"/[page]">): Promise<Metadata> {
  const { page } = await params;
  return { title: pages[page]?.title };
}

export default async function PublicPage({ params }: PageProps<"/[page]">) {
  const { page } = await params;
  const content = pages[page];
  if (!content) notFound();
  return (
    <Container>
      <PageHeader title={content.title} intro={content.intro} />
      <Notice>This page is a placeholder. Its full content arrives in Phase 3 of the build.</Notice>
      <div className="mt-8">
        <ButtonLink href="/join">Join the network</ButtonLink>
      </div>
    </Container>
  );
}
