import "server-only";
import { EVENT_COLUMNS, type EventItem } from "./events";
import { previewEvents, previewMode, previewOffers, previewStories, previewSupporters } from "./preview-data";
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

export type PublicRole = {
  id: string; title: string; description: string; type: string; commitment: string; pay: string; skills: string[];
  closes_on: string | null; created_at: string; venture_name: string; venture_one_liner: string; venture_stage: string;
  university: string | null;
};
export type PublicBrief = {
  id: string; title: string; problem: string; deliverable: string; brief_type: string; skills: string[]; min_level: string;
  hours: number; window_start: string; window_end: string; venture_name: string; venture_one_liner: string; university: string | null;
  course_codes?: string[]; credit_note?: string;
};
export type PublicModule = {
  id: string; code: string; title: string; university: string; credits: number; level: string; semester: string;
  student_hours: number; assessment_type: string; skills_students_bring: string[]; places: number;
  allow_cross_university: boolean; is_example: boolean;
};

async function rpcList<T>(fn: string, args: Record<string, unknown> = {}): Promise<T[]> {
  const supabase = await createPublicClient();
  if (!supabase) return [];
  const { data } = await supabase.rpc(fn, args);
  return (data ?? []) as T[];
}

export const publicRoles = () => rpcList<PublicRole>("public_roles");
export const publicBriefs = () => rpcList<PublicBrief>("public_briefs");
export const publicModules = () => rpcList<PublicModule>("public_modules");

export async function publicRole(id: string): Promise<PublicRole | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  return (await rpcList<PublicRole>("public_roles", { p_id: id }))[0] ?? null;
}
export async function publicBrief(id: string): Promise<PublicBrief | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  return (await rpcList<PublicBrief>("public_briefs", { p_id: id }))[0] ?? null;
}

// ---------------------------------------------------------------------------
// Give back: pro bono offers and the supporters wall
// ---------------------------------------------------------------------------
export type PublicOffer = {
  id: string; kind: string; title: string; description: string; pillar: string; stages: string[]; format: string;
  location: string; session_length: string; places_per_term: number; places_left: number;
  giver_name: string | null; giver_title: string | null; organisation: string; alumni_of: string | null;
  graduation_year: number | null; org_name: string | null;
};
export type PublicSupporter = { kind: "organisation" | "person"; name: string; detail: string; hours: number };

export async function publicOffers(): Promise<PublicOffer[]> {
  const supabase = await createPublicClient();
  if (!supabase) return previewMode() ? previewOffers : [];
  return rpcList<PublicOffer>("public_offers");
}

export async function publicOffer(id: string): Promise<PublicOffer | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const supabase = await createPublicClient();
  if (!supabase) return (previewMode() ? previewOffers : []).find((o) => o.id === id) ?? null;
  return (await rpcList<PublicOffer>("public_offers", { p_id: id }))[0] ?? null;
}

export async function publicSupporters(): Promise<PublicSupporter[]> {
  const supabase = await createPublicClient();
  if (!supabase) return previewMode() ? previewSupporters : [];
  return (await rpcList<PublicSupporter>("public_supporters")).map((s) => ({ ...s, hours: Number(s.hours) }));
}
