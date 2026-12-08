import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, PageHeader } from "@/components/ui";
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
    </Container>
  );
}
