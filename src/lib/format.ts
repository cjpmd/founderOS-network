const tz = "Europe/London";

export function formatDateTime(iso: string): string {
  return new Date(iso).toLocaleString("en-GB", {
    timeZone: tz,
    weekday: "short",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", { timeZone: tz, day: "numeric", month: "long", year: "numeric" });
}

export const eventTypeLabels: Record<string, string> = {
  matching_night: "Matching night",
  founder_trek: "Founder trek",
  showcase: "Showcase",
  workshop: "Workshop",
};

export const lookingForLabels: Record<string, string> = {
  co_founder: "Looking for a co-founder",
  join_venture: "Wants to join a venture",
  early_hire: "Open to an early-stage job",
  internship: "Looking for an internship",
  none: "Just exploring",
};

export const roleTypeLabels: Record<string, string> = {
  co_founder: "Co-founder",
  early_hire: "Early hire",
  internship: "Internship",
  project: "Short project",
};

export const payLabels: Record<string, string> = { paid: "Paid", unpaid: "Unpaid", equity: "Equity only" };

export const stageLabels: Record<string, string> = {
  idea: "Idea",
  validating: "Testing the idea",
  building: "Building",
  launched: "Launched",
  trading: "Trading",
};

/** Comma- or newline-separated text to a clean, de-duplicated tag list. */
export function parseTags(input: string, max = 12): string[] {
  const seen = new Set<string>();
  for (const raw of input.split(/[,\n]/)) {
    const tag = raw.trim().toLowerCase().replace(/\s+/g, " ").slice(0, 40);
    if (tag) seen.add(tag);
    if (seen.size >= max) break;
  }
  return [...seen];
}
