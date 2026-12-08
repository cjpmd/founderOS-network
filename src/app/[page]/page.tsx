import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, PageHeader } from "@/components/ui";
import { FunderInterestForm } from "@/components/funder-interest/form";
import { Photo } from "@/components/photo";
import { ExpertShowcase } from "@/components/expert-showcase";
import { photos, type PhotoKey } from "@/config/photos";
import { contentSlugs, getContentPage } from "@/lib/content";

export const dynamicParams = false;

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
    {photo ? (
      <div className="-mt-10 mb-10">
        <Photo photo={photo} priority sizes="100vw" className="h-48 sm:h-64" />
      </div>
    ) : null}
    <Container>
      <PageHeader title={content.title} intro={content.intro} />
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
