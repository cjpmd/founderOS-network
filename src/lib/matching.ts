/**
 * Co-founder matching. Simple and explainable, after Y Combinator's model:
 * complementary skill areas first, then time commitment, where each person is
 * with an idea, shared Requests for Startups and sectors, and a boost for
 * other universities. Every point comes with a reason we can show.
 */
import { requestById } from "@/config/requests";

export const skillAreaLabels: Record<string, string> = {
  product: "Product",
  design: "Design",
  engineering: "Engineering",
  sales_marketing: "Sales and marketing",
  operations: "Operations and finance",
  research: "Research and science",
};

export const founderStageLabels: Record<string, string> = {
  no_idea: "No idea yet: I want to join someone else's",
  exploring: "Exploring a few ideas",
  idea: "I have an idea I'm committed to",
  building: "I'm already building a venture",
};

export type MatchProfile = {
  user_id: string;
  university_id: string | null;
  skills: string[];
  sectors: string[];
  looking_for: string;
  hours_per_week: number | null;
  skill_areas?: string[];
  wants_skill_areas?: string[];
  founder_stage?: string | null;
  min_partner_hours?: number | null;
  request_ids?: string[];
};

export type RankedProfile<T extends MatchProfile> = T & { score: number; reasons: string[]; blocked: string | null };

const compatibleGoals: Record<string, string[]> = {
  co_founder: ["co_founder", "join_venture"],
  join_venture: ["co_founder"],
  early_hire: ["co_founder"],
  internship: ["co_founder"],
  none: [],
};

const list = (xs: string[]) => (xs.length > 1 ? `${xs.slice(0, -1).join(", ")} and ${xs.at(-1)}` : xs[0] ?? "");
const area = (a: string) => (skillAreaLabels[a] ?? a).toLowerCase();

export function scoreMatch(me: MatchProfile, other: MatchProfile): { score: number; reasons: string[]; blocked: string | null } {
  const reasons: string[] = [];
  let score = 0;
  let blocked: string | null = null;

  // What they bring that I want, and what I bring that they want.
  const theyBring = (other.skill_areas ?? []).filter((a) => (me.wants_skill_areas ?? []).includes(a));
  if (theyBring.length) {
    score += 20 + 5 * Math.min(theyBring.length - 1, 2);
    reasons.push(`Brings ${list(theyBring.map(area))}, which you're looking for`);
  }
  const iBring = (me.skill_areas ?? []).filter((a) => (other.wants_skill_areas ?? []).includes(a));
  if (iBring.length) {
    score += 12;
    reasons.push(`Is looking for your ${list(iBring.map(area))}`);
  }

  // Free-text skills still count when nobody has chosen skill areas.
  const mine = new Set(me.skills.map((s) => s.toLowerCase()));
  const newSkills = other.skills.filter((s) => !mine.has(s.toLowerCase()));
  if (newSkills.length > 0) {
    score += Math.min(newSkills.length, 3) * (theyBring.length ? 3 : 8);
    if (!theyBring.length) reasons.push(`Brings skills you don't list: ${newSkills.slice(0, 3).join(", ")}`);
  }

  // Time: a soft filter both ways. Most founders want a co-founder who can commit set hours.
  const theirHours = other.hours_per_week ?? null;
  const myHours = me.hours_per_week ?? null;
  if (me.min_partner_hours && theirHours !== null && theirHours < me.min_partner_hours) {
    score -= 25;
    blocked = `Can give ${theirHours} hours a week; you asked for ${me.min_partner_hours} or more`;
  } else if (other.min_partner_hours && myHours !== null && myHours < other.min_partner_hours) {
    score -= 15;
    blocked = `Wants a co-founder who can give ${other.min_partner_hours}+ hours a week`;
  } else if (theirHours && theirHours >= Math.max(me.min_partner_hours ?? 10, 1)) {
    score += 8;
    reasons.push(`Can give ${theirHours} hours a week`);
  }

  // Ideas meet people: someone with an idea plus someone who wants to join one.
  const hasIdea = (s?: string | null) => s === "idea" || s === "building";
  const wantsIdea = (s?: string | null) => s === "no_idea" || s === "exploring";
  if (hasIdea(me.founder_stage) && wantsIdea(other.founder_stage)) {
    score += 10;
    reasons.push("Wants to join someone else's idea");
  } else if (wantsIdea(me.founder_stage) && hasIdea(other.founder_stage)) {
    score += 10;
    reasons.push(other.founder_stage === "building" ? "Already building a venture" : "Has an idea and is looking for people");
  }

  const myGoals = compatibleGoals[me.looking_for] ?? [];
  if (myGoals.includes(other.looking_for)) {
    score += 12;
    reasons.push(other.looking_for === "co_founder" ? "Also looking for a co-founder" : "Wants to join a venture");
  }

  const sharedRequests = (other.request_ids ?? []).filter((r) => (me.request_ids ?? []).includes(r));
  if (sharedRequests.length) {
    score += 10 + 4 * Math.min(sharedRequests.length - 1, 2);
    reasons.push(`Also interested in "${requestById(sharedRequests[0])?.title ?? sharedRequests[0]}"`);
  }

  const mySectors = me.sectors.map((x) => x.toLowerCase());
  const sharedSectors = other.sectors.filter((s) => mySectors.includes(s.toLowerCase()));
  if (sharedSectors.length > 0) {
    score += Math.min(sharedSectors.length, 2) * 6;
    reasons.push(`Shares your interest in ${sharedSectors.slice(0, 2).join(" and ")}`);
  }

  if (me.university_id && other.university_id && me.university_id !== other.university_id) {
    score += 8;
    reasons.push("At another university");
  }

  return { score, reasons, blocked };
}

export function rankProfiles<T extends MatchProfile>(me: MatchProfile, others: T[]): RankedProfile<T>[] {
  return others
    .filter((o) => o.user_id !== me.user_id)
    .map((o) => ({ ...o, ...scoreMatch(me, o) }))
    .sort((a, b) => b.score - a.score || a.user_id.localeCompare(b.user_id));
}

/** How complete someone's matching preferences are, for prompts. */
export function matchingGaps(p: MatchProfile): string[] {
  const gaps: string[] = [];
  if (!p.skill_areas?.length) gaps.push("what you bring");
  if (!p.wants_skill_areas?.length) gaps.push("what you're looking for");
  if (!p.founder_stage) gaps.push("where you are with an idea");
  if (p.hours_per_week == null) gaps.push("your hours a week");
  return gaps;
}
