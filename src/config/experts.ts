/**
 * Expert showcase on /experts. Everyone here holds a public role that their
 * university lists on its own website, and each card links to that page.
 * Bios are short summaries in our own words, checked December 2026.
 *
 * Before launch, confirm each person is happy to be listed (see HANDOFF.md).
 * We use initials, not photos: photos of real people need their permission.
 * When someone sends a photo they're happy for us to use, add `photo` with a
 * local path under /public/experts/.
 */
export type ShowcaseExpert = {
  name: string;
  role: string;
  university: "University of Dundee" | "Abertay University" | "University of St Andrews";
  bio: string;
  helpsWith: string[];
  url: string;
  source: string;
  photo?: string;
};

export const showcaseGroups: { id: string; title: string; intro: string; people: ShowcaseExpert[] }[] = [
  {
    id: "eir",
    title: "Entrepreneurs in Residence",
    intro: "Founders who have built and sold businesses, based in the universities to mentor students and staff.",
    people: [
      {
        name: "Alasdair McGill",
        role: "Entrepreneur in Residence",
        university: "University of Dundee",
        bio: "Chartered accountant and founder of Dundee firm Ashton McGill. Led the University's enterprise and entrepreneurship strategy from 2014, and has decades of experience running and advising businesses.",
        helpsWith: ["Finance", "Business models", "Creative businesses"],
        url: "https://mi-cnx.com/news/ashton-mcgill-founder-and-university-of-dundee-entrepreneur-in-residence-alasdair-mcgill-joins-the-miconex-board",
        source: "Miconex interview",
      },
      {
        name: "Kenny Fraser",
        role: "Royal Society Entrepreneur in Residence, School of Medicine (appointed 2021)",
        university: "University of Dundee",
        bio: "Chief executive of Triscribe, which uses prescription data to help hospitals use medicines better. Brings three decades of business experience to health data science ventures.",
        helpsWith: ["Health and life sciences", "Data ventures", "Spinouts"],
        url: "https://www.dundee.ac.uk/press-release/university-welcome-entrepreneur-residence",
        source: "University announcement",
      },
    ],
  },
  {
    id: "pip",
    title: "Professors in Practice",
    intro: "Industry leaders who teach and mentor in the University of Dundee School of Business.",
    people: [
      {
        name: "Kirsty Thomson",
        role: "Professor in Practice, School of Business",
        university: "University of Dundee",
        bio: "Social entrepreneur with over 20 years in the third sector, who has raised more than £15m. Founded two community interest companies and leads The Big House, a Dundee charity.",
        helpsWith: ["Social enterprise", "Fundraising", "Charities"],
        url: "https://www.dundee.ac.uk/business/professors-practice",
        source: "School of Business",
      },
      {
        name: "Carol Clark",
        role: "Professor in Practice, School of Business",
        university: "University of Dundee",
        bio: "Games industry operations leader with almost two decades of experience, most of it in Dundee. Worked on the Xbox One launch and produced a BAFTA-winning title at Rare.",
        helpsWith: ["Games", "Operations", "Scaling a studio"],
        url: "https://www.dundee.ac.uk/business/professors-practice",
        source: "School of Business",
      },
      {
        name: "Graham Shapiro",
        role: "School of Business",
        university: "University of Dundee",
        bio: "Award-winning inventor and digital entrepreneur. Runs a design business, chairs Arcet Global and backs young founders through his foundation's enterprise challenge.",
        helpsWith: ["Invention and product", "Digital", "Design"],
        url: "https://www.dundee.ac.uk/business/professors-practice",
        source: "School of Business",
      },
    ],
  },
  {
    id: "teams",
    title: "Enterprise teams at Abertay and St Andrews",
    intro: "Neither university lists Entrepreneurs in Residence publicly yet. These are the people who run their founder support.",
    people: [
      {
        name: "Keith Millican",
        role: "Director of Enterprise, St Andrews Innovation",
        university: "University of St Andrews",
        bio: "Chartered accountant and chartered director who leads the Entrepreneurship Centre at Eden Campus, helping students and staff turn early ideas into companies.",
        helpsWith: ["Spinouts", "Company set-up", "Investment readiness"],
        url: "https://innovation.st-andrews.ac.uk/enterprise-services/",
        source: "St Andrews Innovation",
      },
      {
        name: "Bell Street Ventures",
        role: "Abertay's start-up hub",
        university: "Abertay University",
        bio: "Abertay's co-working space and enterprise support for students, graduates and local founders, with access to the University's games and cyber expertise.",
        helpsWith: ["Games", "Cybersecurity", "Co-working"],
        url: "https://www.abertay.ac.uk/business/bell-street-ventures/",
        source: "Abertay University",
      },
    ],
  },
];
