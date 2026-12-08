/**
 * Member universities and their email domains.
 *
 * PLACEHOLDER DOMAINS: these use the reserved `.example` TLD so nothing real
 * can be emailed during development. Replace with the real staff and student
 * domains at handoff (see HANDOFF.md) and keep supabase/seed.sql in step,
 * because the database `universities` table is what sign-up actually checks.
 */
export type University = {
  slug: string;
  name: string;
  shortName: string;
  staffDomains: string[];
  studentDomains: string[];
};

export const universities: University[] = [
  {
    slug: "dundee",
    name: "University of Dundee",
    shortName: "Dundee",
    staffDomains: ["dundee.example"],
    studentDomains: ["students.dundee.example"],
  },
  {
    slug: "abertay",
    name: "Abertay University",
    shortName: "Abertay",
    staffDomains: ["abertay.example"],
    studentDomains: ["students.abertay.example"],
  },
  {
    slug: "st-andrews",
    name: "University of St Andrews",
    shortName: "St Andrews",
    staffDomains: ["st-andrews.example"],
    studentDomains: ["students.st-andrews.example"],
  },
];

/** Graduates can join for this many years after graduating (admin-approved). */
export const GRADUATE_ELIGIBILITY_YEARS = 3;
