import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ButtonLink, Container } from "@/components/ui";
import { ShareBar } from "@/components/share";
import { PageHero } from "@/components/page-hero";
import { formatDate } from "@/lib/format";
import { previewMode, previewStories } from "@/lib/preview-data";
import { createPublicClient } from "@/lib/supabase/public";

type Story = {
  slug: string; title: string; type: string; youtube_id: string | null; summary: string;
  body: string; transcript: string; published_at: string;
};

async function loadStory(slug: string): Promise<Story | null> {
  if (!/^[a-z0-9-]+$/.test(slug)) return null;
  const supabase = await createPublicClient();
  if (!supabase) return previewMode() ? previewStories.find((s) => s.slug === slug) ?? null : null;
  const { data } = await supabase
    .from("stories")
    .select("slug, title, type, youtube_id, summary, body, transcript, published_at")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle<Story>();
  return data;
}

export async function generateMetadata({ params }: PageProps<"/stories/[slug]">): Promise<Metadata> {
  const story = await loadStory((await params).slug);
  return story ? { title: story.title, description: story.summary } : {};
}

export default async function StoryPage({ params }: PageProps<"/stories/[slug]">) {
  const story = await loadStory((await params).slug);
  if (!story) notFound();
  const videoId = story.youtube_id && /^[A-Za-z0-9_-]{6,20}$/.test(story.youtube_id) ? story.youtube_id : null;

  return (
    <>
      <PageHero tone="sky" size="md" title={story.title} intro={story.summary} />
      <Container className="pt-12">
      <p className="-mt-4 mb-6 text-sm text-muted">Published {formatDate(story.published_at)}</p>
      {videoId ? (
        <div className="aspect-video w-full max-w-3xl overflow-hidden rounded-xl border border-line bg-ink">
          {/* Privacy-enhanced embed: no YouTube cookies until the visitor presses play. */}
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${videoId}?cc_load_policy=1`}
            title={story.title}
            className="h-full w-full"
            allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
            loading="lazy"
          />
        </div>
      ) : null}
      {story.body ? <div className="prose mt-8 whitespace-pre-line">{story.body}</div> : null}
      {story.transcript ? (
        <details className="mt-8 max-w-3xl">
          <summary className="cursor-pointer font-semibold">Transcript</summary>
          <div className="prose mt-3 whitespace-pre-line">{story.transcript}</div>
        </details>
      ) : null}
      <ShareBar url={`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/stories/${story.slug}`} title={story.title} kind="story" className="mt-10" />
      <div className="mt-8">
        <ButtonLink href="/join">Join the network</ButtonLink>
      </div>
    </Container>
    </>
  );
}
