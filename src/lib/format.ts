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
  open_session: "Open session",
  idea_surgery: "Idea Surgery",
  masterclass: "Masterclass",
  breakfast: "Business breakfast",
  demo_day: "Demo Day",
  competition: "Competition",
  innovation_forum: "Innovation Forum",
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

export const briefTypeLabels: Record<string, string> = {
  financial_model: "Financial model review",
  market_sizing: "Market sizing",
  legal_research: "Legal research",
  brand_ux: "Brand or UX design",
  software_prototype: "Software prototype",
  regulatory_pathway: "Regulatory pathway",
  consultancy_report: "Consultancy report",
  internship: "Internship",
  other: "Other",
};

export const assessmentLabels: Record<string, string> = {
  report: "Report",
  consultancy: "Consultancy deliverable",
  design_output: "Design output",
  reflective_log: "Reflective log",
  software: "Software",
  other: "Other",
};

export const levelLabels: Record<string, string> = {
  UG1: "Undergraduate year 1",
  UG2: "Undergraduate year 2",
  UG3: "Undergraduate year 3",
  UG4: "Undergraduate year 4",
  PG: "Postgraduate",
};

export const briefStatusLabels: Record<string, string> = {
  draft: "Draft",
  awaiting_ip_check: "Waiting for the university's IP check",
  open: "Open",
  placed: "Has a student placed",
  closed: "Closed",
};

export const placementStatusLabels: Record<string, string> = {
  proposed: "Waiting for the module leader",
  approved: "Approved",
  agreement_pending: "Waiting for everyone to accept the agreement",
  live: "Live",
  completed: "Completed",
  withdrawn: "Withdrawn",
};

export const credentialLabels: Record<string, string> = {
  startup_financial_analysis: "Startup Financial Analysis",
  market_research: "Market Research in Practice",
  legal_research: "Legal Research for Business",
  design_thinking: "Design Thinking in Practice",
  startup_consulting: "Startup Consulting",
  entrepreneurship_placement: "Entrepreneurship Placement",
};

/** Mirrors public.credential_options in the database. */
export function credentialOptions(briefType: string): string[] {
  const map: Record<string, string[]> = {
    financial_model: ["startup_financial_analysis"],
    market_sizing: ["market_research"],
    legal_research: ["legal_research"],
    brand_ux: ["design_thinking"],
    consultancy_report: ["startup_consulting"],
    regulatory_pathway: ["startup_consulting"],
  };
  return [...(map[briefType] ?? []), "entrepreneurship_placement"];
}

export const pillarLabels: Record<string, string> = {
  legal_ip: "Legal and intellectual property",
  finance_funding: "Finance and funding",
  project_management: "Project management",
  hr_operations: "HR and operations",
  commercialisation_design: "Commercialisation and design",
};

export const expertFormatLabels: Record<string, string> = {
  one_off: "One-off session",
  mentor_team: "Part of a small mentor team",
  workshop: "Workshop for a group",
};

/** Turns a datetime-local value ("2027-01-20T18:00"), read as UK time, into an ISO timestamp. */
export function ukLocalToIso(local: string): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(local);
  if (!m) return null;
  const [y, mo, d, h, mi] = m.slice(1).map(Number);
  const guess = Date.UTC(y, mo - 1, d, h, mi);
  const offsetAt = (t: number) => {
    const p = Object.fromEntries(
      new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/London", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
        .formatToParts(new Date(t)).map((x) => [x.type, x.value]),
    );
    return Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) - t;
  };
  const t = guess - offsetAt(guess);
  return new Date(guess - offsetAt(t)).toISOString();
}
