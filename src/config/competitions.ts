/**
 * External competitions we promote. We're cautious: a competition appears here
 * only after the CfE has checked it against `checks` below. Facts come from the
 * organiser's own page; follow the link for the latest.
 */
export type Competition = {
  name: string;
  organiser: string;
  url: string;
  /** Shown as an example of a listing, not a recommendation. */
  example?: boolean;
  summary: string;
  whoCanEnter: string;
  whatYouSubmit: string[];
  cost: string;
  prizes: string;
  dates: [string, string][];
  /** Things to know before entering, from the organiser's own terms. */
  beforeYouEnter: string[];
  checked: string;
};

export const checks = [
  "Free to enter, with no paid extras you need to take part",
  "You keep the rights to your idea, and nobody takes equity for entering",
  "A real, named organiser with a way to contact them",
  "Clear about who sees your entry and where your data goes",
  "Prizes, dates and rules stated up front",
  "Suitable for students, with nothing that pressures you to sign up for more",
];

export const competitions: Competition[] = [
  {
    name: "YouthX 2027 Global Campus Innovation Challenge",
    organiser: "Unicorn Next Advisory & GTM LLP (Mumbai, India)",
    url: "https://unicornnext.com/youthx/challenge-entry/",
    example: true,
    summary:
      "An international challenge for university student teams. Shortlisted teams get a mentor clinic and a pitch sprint, and the top teams pitch at a grand finale in London or online.",
    whoCanEnter:
      "Teams of students from the same university, aged 18 to 25, or recent graduates of a university accelerator (within two years, up to age 28).",
    whatYouSubmit: [
      "A pitch deck as a PDF, 10 slides at most",
      "A product or service demo video, up to 3 minutes",
      "A founder and team video, up to 2 minutes",
      "Optional: a prototype or GitHub link",
    ],
    cost: "Free to apply",
    prizes: "Not stated on the entry page. Check with the organiser.",
    dates: [
      ["17 December 2026", "Express interest"],
      ["31 December 2026", "Entries close (11:59pm India time, 6:29pm UK time)"],
      ["4 January 2027", "Final 100 announced"],
      ["5 January to 12 February 2027", "Mentor clinic"],
      ["16 to 17 February 2027", "Pitch sprint"],
      ["9 April 2027", "Grand finale, London or online"],
    ],
    beforeYouEnter: [
      "The organiser says teams keep ownership of their ideas.",
      "Your entry and personal data may be processed in India and other countries, and shared with the jury, mentors, universities and service providers.",
      "Data is kept for up to 12 months if you're not selected, or up to 24 months after the finale if you are.",
      "Shortlisted teams must show proof of enrolment or recent graduation.",
      "The page gives different team sizes in different places, so check the limit with the organiser.",
    ],
    checked: "December 2026",
  },
];
