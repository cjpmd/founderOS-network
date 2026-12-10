/**
 * Spotlight series on What's on: masterclasses and seminar series run across the
 * University. Add a new series at the top; the first one with sessions still to
 * come is shown. Times and rooms appear once set.
 */
export type Session = {
  date: string; // YYYY-MM-DD
  title: string;
  speaker?: string;
  role?: string;
  alumni?: boolean;
  /** For weeks with no session, such as reading week. */
  off?: string;
};

export type Series = {
  id: string;
  name: string;
  host: string;
  blurb: string;
  /** Shown on every session, e.g. "Wednesdays, 5.00pm". Leave empty until confirmed. */
  when?: string;
  venue?: string;
  /** Where to book or find out more. */
  url?: string;
  sessions: Session[];
};

export const spotlightSeries: Series[] = [
  {
    id: "business-seminar-series-2027",
    name: "Business Seminar Series",
    host: "University of Dundee School of Business",
    blurb: "Founders, CEOs and alumni on how they built their careers and businesses. Open to every student.",
    sessions: [
      { date: "2027-01-20", title: "Getting into Tech with a Business Degree", speaker: "John Ellis", role: "Accelya", alumni: true },
      { date: "2027-01-27", title: "Working in a Global Organisation", speaker: "Enterprise Mobility", alumni: true },
      { date: "2027-02-03", title: "Setting up a Business in the Financial Sector", speaker: "Tom Ham", role: "CEO, Calton Finance" },
      { date: "2027-02-10", title: "How Sustainability Impacts Business", speaker: "Darragh Clear", role: "Sustainability ESG Consulting Partner, Tata Consultancy Services" },
      { date: "2027-02-17", title: "Running a Modern Accountancy Firm", speaker: "Alasdair McGill", role: "CEO, Ashton McGill" },
      { date: "2027-02-24", title: "Reading week", off: "No seminar this week" },
      { date: "2027-03-03", title: "Building a Business and Reaching Your Goals", speaker: "Kelly Fairweather", role: "Selkie Group" },
      { date: "2027-03-10", title: "Dundee Culture: lessons in entrepreneurship, social media and growing a digital platform", speaker: "Andrew Batchelor", role: "Dundee Culture" },
      { date: "2027-03-17", title: "From Studying at UDSB to Running an Award-Winning Business", speaker: "Andrew McCourt", role: "SourcedAI", alumni: true },
    ],
  },
];

const today = () => new Date().toISOString().slice(0, 10);

/** The series to spotlight now, with only its sessions still to come (past ones dropped). */
export function currentSpotlight(): (Series & { upcoming: Session[] }) | null {
  const t = today();
  for (const s of spotlightSeries) {
    const upcoming = s.sessions.filter((x) => x.date >= t);
    if (upcoming.some((x) => !x.off)) return { ...s, upcoming };
  }
  return null;
}
