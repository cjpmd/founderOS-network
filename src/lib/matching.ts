/**
 * Ranks other members for the browse page. Simple and explainable:
 * complementary skills first, then other universities, shared sectors and
 * compatible goals. Every point comes with a reason we can show.
 */
export type MatchProfile = {
  user_id: string;
  university_id: string | null;
  skills: string[];
  sectors: string[];
  looking_for: string;
  hours_per_week: number | null;
};

export type RankedProfile<T extends MatchProfile> = T & { score: number; reasons: string[] };

const compatibleGoals: Record<string, string[]> = {
  co_founder: ["co_founder", "join_venture"],
  join_venture: ["co_founder"],
  early_hire: ["co_founder"],
  internship: ["co_founder"],
  none: [],
};

export function scoreMatch(me: MatchProfile, other: MatchProfile): { score: number; reasons: string[] } {
  const reasons: string[] = [];
  let score = 0;

  const mine = new Set(me.skills.map((s) => s.toLowerCase()));
  const newSkills = other.skills.filter((s) => !mine.has(s.toLowerCase()));
  if (newSkills.length > 0) {
    score += Math.min(newSkills.length, 4) * 10;
    reasons.push(`Brings skills you don't list: ${newSkills.slice(0, 3).join(", ")}`);
  }

  if (me.university_id && other.university_id && me.university_id !== other.university_id) {
    score += 12;
    reasons.push("At another university");
  }

  const myGoals = compatibleGoals[me.looking_for] ?? [];
  if (myGoals.includes(other.looking_for)) {
    score += 15;
    reasons.push(other.looking_for === "co_founder" ? "Also looking for a co-founder" : "Wants to join a venture");
  }

  const sharedSectors = other.sectors.filter((s) => me.sectors.map((x) => x.toLowerCase()).includes(s.toLowerCase()));
  if (sharedSectors.length > 0) {
    score += Math.min(sharedSectors.length, 2) * 8;
    reasons.push(`Shares your interest in ${sharedSectors.slice(0, 2).join(" and ")}`);
  }

  if ((other.hours_per_week ?? 0) >= 10) {
    score += 3;
  }

  return { score, reasons };
}

export function rankProfiles<T extends MatchProfile>(me: MatchProfile, others: T[]): RankedProfile<T>[] {
  return others
    .filter((o) => o.user_id !== me.user_id)
    .map((o) => ({ ...o, ...scoreMatch(me, o) }))
    .sort((a, b) => b.score - a.score || a.user_id.localeCompare(b.user_id));
}
