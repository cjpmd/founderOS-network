import "server-only";
import { EVENT_COLUMNS, type EventItem } from "./events";
import { previewEvents, previewMode, previewStories } from "./preview-data";
import { createPublicClient } from "./supabase/public";

export type StoryCard = { slug: string; title: string; type: string; summary: string; published_at: string };

export type EventFilters = { type?: string; audience?: string };

export async function upcomingEvents(limit = 50, filters: EventFilters = {}): Promise<EventItem[]> {
  const supabase = await createPublicClient();
  if (!supabase) {
    const all = previewMode() ? previewEvents : [];
    return all
      .filter((e) => (!filters.type || e.type === filters.type) && (!filters.audience || e.audiences.includes(filters.audience)))
      .slice(0, limit);
  }
  let q = supabase.from("events").select(EVENT_COLUMNS).gte("starts_at", new Date().toISOString()).order("starts_at").limit(limit);
  if (filters.type) q = q.eq("type", filters.type);
  if (filters.audience) q = q.contains("audiences", [filters.audience]);
  const { data } = await q.returns<EventItem[]>();
  return data ?? [];
}

export async function pastEvents(limit = 40): Promise<EventItem[]> {
  const supabase = await createPublicClient();
  if (!supabase) return [];
  const { data } = await supabase
    .from("events")
    .select(EVENT_COLUMNS)
    .lt("starts_at", new Date().toISOString())
    .order("starts_at", { ascending: false })
    .limit(limit)
    .returns<EventItem[]>();
  return data ?? [];
}

export async function findEvent(id: string): Promise<EventItem | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const supabase = await createPublicClient();
  if (!supabase) return previewMode() ? previewEvents.find((e) => e.id === id) ?? null : null;
  const { data } = await supabase.from("events").select(EVENT_COLUMNS).eq("id", id).maybeSingle<EventItem>();
  return data;
}

/** Places left for each event with a capacity. */
export async function placesLeft(events: EventItem[]): Promise<Record<string, number | null>> {
  const supabase = await createPublicClient();
  const limited = events.filter((e) => e.capacity != null);
  if (!supabase) return Object.fromEntries(limited.map((e) => [e.id, e.capacity]));
  const pairs = await Promise.all(
    limited.map(async (e) => [e.id, ((await supabase.rpc("event_places_left", { p_event: e.id })).data as number | null) ?? null] as const),
  );
  return Object.fromEntries(pairs);
}

export async function publishedStories(limit = 30): Promise<StoryCard[]> {
  const supabase = await createPublicClient();
  if (!supabase) return (previewMode() ? previewStories : []).slice(0, limit);
  const { data } = await supabase
    .from("stories")
    .select("slug, title, type, summary, published_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .limit(limit)
    .returns<StoryCard[]>();
  return data ?? [];
}

/** Network-wide figures, with small numbers hidden. Empty without a database. */
export async function publicCounters(): Promise<Record<string, number | null>> {
  const supabase = await createPublicClient();
  if (!supabase) return {};
  const { data } = await supabase.rpc("public_counters");
  return Object.fromEntries(((data ?? []) as { metric: string; value: number | null }[]).map((r) => [r.metric, r.value == null ? null : Number(r.value)]));
}
