import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, PageHeader } from "@/components/ui";
import { FunderInterestForm } from "@/components/funder-interest/form";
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
  return (
    <Container>
      <PageHeader title={content.title} intro={content.intro} />
      <div className="prose" dangerouslySetInnerHTML={{ __html: content.html }} />
      {page === "funders" ? (
        <section aria-labelledby="interest-h" className="mt-10">
          <h2 id="interest-h" className="mb-4 text-2xl font-semibold">Register interest</h2>
          <FunderInterestForm />
        </section>
      ) : null}
    </Container>
  );
}
