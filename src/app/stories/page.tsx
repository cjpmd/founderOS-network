import type { Metadata } from "next";
import Link from "next/link";
import { Card, Container, Notice } from "@/components/ui";
import { PageHero } from "@/components/page-hero";
import { formatDate } from "@/lib/format";
import { previewMode, previewStories } from "@/lib/preview-data";
import { createPublicClient } from "@/lib/supabase/public";

export const metadata: Metadata = {
  title: "Founder stories",
  description: "Behind-the-scenes episodes, clips and profiles of network founders.",
};

type StoryRow = { slug: string; title: string; type: string; summary: string; published_at: string };
const typeLabels: Record<string, string> = { episode: "Episode", clip: "Clip", written: "Profile" };

export default async function StoriesPage() {
  const supabase = await createPublicClient();
  const { data } = supabase
    ? await supabase
        .from("stories")
        .select("slug, title, type, summary, published_at")
        .eq("status", "published")
        .order("published_at", { ascending: false })
        .returns<StoryRow[]>()
    : { data: (previewMode() ? previewStories : []) as StoryRow[] };

  return (
    <>
      <PageHero tone="sky"
        title="Founder stories"
        intro="What network founders are building, what's working and what isn't. Every founder approves their story before it's published."
      />
      <Container className="pt-12">
      {(data ?? []).length === 0 ? <Notice>No stories published yet.</Notice> : null}
      <ul className="grid gap-4 sm:grid-cols-2">
        {(data ?? []).map((s) => (
          <li key={s.slug}>
            <Card className="h-full">
              <p className="text-sm font-semibold text-accent">{typeLabels[s.type] ?? s.type}</p>
              <h2 className="mt-1 text-lg font-semibold">
                <Link href={`/stories/${s.slug}`} className="hover:text-accent">{s.title}</Link>
              </h2>
              <p className="mt-2 text-sm text-muted">{s.summary}</p>
              <p className="mt-2 text-sm text-muted">{formatDate(s.published_at)}</p>
            </Card>
          </li>
        ))}
      </ul>
    </Container>
    </>
  );
}
