import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container } from "@/components/ui";
import { PageHero, type HeroTone } from "@/components/page-hero";
import { FunderInterestForm } from "@/components/funder-interest/form";
import { ExpertShowcase } from "@/components/expert-showcase";
import { photos, type PhotoKey } from "@/config/photos";
import { contentSlugs, getContentPage } from "@/lib/content";

export const dynamicParams = false;

/** Each content page gets its own colour band, so neighbouring pages look different. */
const toneFor: Record<string, HeroTone> = {
  about: "estuary", universities: "accent", academics: "sky", experts: "ink", founders: "accent",
  funders: "estuary", "how-it-works": "sky", programmes: "accent", credentials: "ink",
  "co-founder-agreements": "sky", privacy: "ink", terms: "ink", accessibility: "ink",
};

export function generateStaticParams() {
  return contentSlugs().map((page) => ({ page }));
}

export async function generateMetadata({ params }: PageProps<"/[page]">): Promise<Metadata> {
  const { page } = await params;
  const content = getContentPage(page);
  return content ? { title: content.title, description: content.intro } : {};
}

export default async function PublicPage({ params }: PageProps<"/[page]">) {
  const { page } = await params;
  const content = getContentPage(page);
  if (!content) notFound();
  const photo = content.photo in photos ? photos[content.photo as PhotoKey] : null;
  return (
    <>
      <PageHero title={content.title} intro={content.intro} tone={toneFor[page] ?? "estuary"} photo={photo} />
      <Container className="pt-12">
        {page === "experts" ? <ExpertShowcase /> : null}
        <div className="prose" dangerouslySetInnerHTML={{ __html: content.html }} />
        {page === "funders" ? (
          <section aria-labelledby="interest-h" className="mt-10">
            <h2 id="interest-h" className="font-wide mb-4 text-2xl">Register interest</h2>
            <FunderInterestForm />
          </section>
        ) : null}
      </Container>
    </>
  );
}
