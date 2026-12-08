import type { Metadata } from "next";
import { ButtonLink, Card, Container } from "@/components/ui";
import { PageHero } from "@/components/page-hero";

export const metadata: Metadata = { title: "Members area", robots: { index: false } };

const features: [string, string][] = [
  ["Founders", "Find co-founders across campuses, post roles, run four-week trial sprints, post briefs for students, ask for an expert and get support."],
  ["Students", "Browse projects for credit that fit your module, apply with your module leader's approval, and claim a credential when you finish."],
  ["Module leaders", "Register modules, approve every placement, see check-ins, and keep all marking."],
  ["University contacts", "Approve staff and graduates, see your applied-learning register and figures, and download them."],
  ["Experts", "Offer a few hours a term, get matched to specific problems, and log the hours you give."],
  ["Network team", "Moderation, matching experts, events, stories, figures with small numbers hidden, and an audit log."],
];

export default function MembersPreview() {
  return (
    <>
      <PageHero tone="ink"
        title="The members area isn't in this preview"
        intro="Signing in and everything behind it is built and tested, and opens when the network launches. Here's what members will be able to do."
      />
      <Container className="pt-12">
      <ul className="grid gap-4 sm:grid-cols-2">
        {features.map(([who, what]) => (
          <li key={who}>
            <Card className="h-full">
              <h2 className="font-semibold">{who}</h2>
              <p className="mt-2 text-sm text-muted">{what}</p>
            </Card>
          </li>
        ))}
      </ul>
      <div className="mt-8"><ButtonLink href="/how-it-works">How it works</ButtonLink></div>
    </Container>
    </>
  );
}
