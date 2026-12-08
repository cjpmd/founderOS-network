import { GRADUATE_ELIGIBILITY_YEARS, type University } from "@/config/universities";

export type Affiliation = "student" | "staff" | "graduate" | "partner";

export type EligibilityInput = {
  email: string;
  affiliation: Affiliation;
  adultConfirmed: boolean;
  /** Required for graduates. */
  universitySlug?: string;
  /** Required for graduates. */
  graduationYear?: number;
  /** For testing. Defaults to today. */
  now?: Date;
};

export type EligibilityResult =
  | { ok: true; university: University | null; affiliation: Affiliation; needsApproval: boolean }
  | { ok: false; reason: string };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function emailDomain(email: string): string {
  return email.trim().toLowerCase().split("@")[1] ?? "";
}

/** True when `domain` is `base` or a subdomain of it. */
export function domainMatches(domain: string, base: string): boolean {
  const d = domain.toLowerCase();
  const b = base.toLowerCase();
  return d === b || d.endsWith(`.${b}`);
}

/**
 * Finds the university and affiliation for an email address.
 * The longest matching domain wins, so `students.dundee.example`
 * counts as a student address even though it also ends in `dundee.example`.
 */
export function matchUniversity(
  email: string,
  list: University[],
): { university: University; affiliation: "student" | "staff" } | null {
  const domain = emailDomain(email);
  let best: { university: University; affiliation: "student" | "staff"; len: number } | null = null;
  for (const university of list) {
    for (const [affiliation, domains] of [
      ["staff", university.staffDomains],
      ["student", university.studentDomains],
    ] as const) {
      for (const base of domains) {
        if (domainMatches(domain, base) && (!best || base.length > best.len)) {
          best = { university, affiliation, len: base.length };
        }
      }
    }
  }
  return best ? { university: best.university, affiliation: best.affiliation } : null;
}

/** Mirrors the checks in the `handle_new_user` database trigger. */
export function checkEligibility(input: EligibilityInput, list: University[]): EligibilityResult {
  const email = input.email.trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return { ok: false, reason: "Enter a valid email address." };
  if (!input.adultConfirmed) {
    return { ok: false, reason: "You need to be 18 or over to join the network." };
  }

  if (input.affiliation === "partner") {
    // Experts from partner firms and funders: an account, not a membership.
    // The network team approves the role they ask for.
    return { ok: true, university: null, affiliation: "partner", needsApproval: true };
  }

  if (input.affiliation === "graduate") {
    const university = list.find((u) => u.slug === input.universitySlug);
    if (!university) return { ok: false, reason: "Choose the university you graduated from." };
    const year = input.graduationYear;
    const thisYear = (input.now ?? new Date()).getFullYear();
    if (!year || !Number.isInteger(year)) {
      return { ok: false, reason: "Enter the year you graduated." };
    }
    if (year > thisYear || year < thisYear - GRADUATE_ELIGIBILITY_YEARS) {
      return {
        ok: false,
        reason: `Graduates can join for up to ${GRADUATE_ELIGIBILITY_YEARS} years after graduating.`,
      };
    }
    return { ok: true, university, affiliation: "graduate", needsApproval: true };
  }

  const match = matchUniversity(email, list);
  if (!match) {
    return {
      ok: false,
      reason:
        "Use your university email address. If you've graduated, choose 'Graduate' instead.",
    };
  }
  if (match.affiliation !== input.affiliation) {
    return {
      ok: false,
      reason:
        input.affiliation === "staff"
          ? "That looks like a student address. Choose 'Student', or use your staff address."
          : "That looks like a staff address. Choose 'Staff', or use your student address.",
    };
  }
  return { ok: true, university: match.university, affiliation: match.affiliation, needsApproval: false };
}
