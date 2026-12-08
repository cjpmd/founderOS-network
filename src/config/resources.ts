/**
 * The Resource Map: grants, competitions, credits and support founders are
 * eligible for. From the CfE operating model (Appendix A) and the signposting in
 * the CfE relaunch proposal (27 July 2026). Figures change: always check the
 * programme's own site.
 */
export type Resource = { name: string; value: string; who: string; stage: ("idea" | "foundation" | "scale")[] };

export const resourceGroups: { id: string; title: string; intro: string; items: Resource[] }[] = [
  {
    id: "funding",
    title: "Scottish and UK funding",
    intro: "Grants and competitions. None of these take equity.",
    items: [
      { name: "Scottish EDGE", value: "£10k to £100k awards", who: "Scottish-based entrepreneurs. Quarterly rounds.", stage: ["foundation", "scale"] },
      { name: "Converge Challenge", value: "Up to £60k, equity-free", who: "Scottish university staff, students and graduates. Annual. The University of Dundee can no longer fund its part of Converge, so check eligibility first.", stage: ["idea", "foundation"] },
      { name: "Techscaler", value: "Five-month programme", who: "Open to founders from all Scottish universities.", stage: ["foundation", "scale"] },
      { name: "Innovate UK Smart Grants", value: "£25k to £500k", who: "Competitive. Expressions of interest year-round.", stage: ["foundation", "scale"] },
      { name: "HMRC R&D tax credits", value: "Up to 33% of qualifying R&D costs back", who: "Companies doing qualifying R&D. Often missed by university founders.", stage: ["foundation", "scale"] },
      { name: "Santander Universities", value: "Annual awards and mentoring", who: "The University of Dundee is a Santander Universities partner.", stage: ["idea", "foundation"] },
      { name: "Tay Cities Deal", value: "Regional innovation fund", who: "Through Dundee City Council's economic development team.", stage: ["scale"] },
      { name: "Carnegie Trust", value: "Grants", who: "Scottish university-linked research commercialisation.", stage: ["foundation"] },
    ],
  },
  {
    id: "credits",
    title: "Credits and tools",
    intro: "Free credits and services that most founders never claim.",
    items: [
      { name: "Microsoft for Startups Founders Hub", value: "Up to $120k Azure credits, plus GitHub and LinkedIn Premium", who: "No investor backing needed.", stage: ["idea", "foundation"] },
      { name: "Google for Startups Cloud", value: "Up to $140k Google Cloud credits", who: "Early-stage startups, seed to Series A.", stage: ["foundation", "scale"] },
      { name: "AWS Activate", value: "Up to $100k AWS credits", who: "Usually through an accelerator nomination.", stage: ["foundation", "scale"] },
      { name: "SeedLegals or Vestd", value: "UK legal documents and share management", who: "Recommended at the Foundations stage.", stage: ["foundation"] },
      { name: "Companies House", value: "Company formation", who: "The coordinator can help you through it.", stage: ["foundation"] },
    ],
  },
  {
    id: "people",
    title: "Networks and partners",
    intro: "People and places beyond the network.",
    items: [
      { name: "EIE Investor Showcase", value: "Over 200 investors, annual", who: "A warm introduction makes a real difference to your chances.", stage: ["scale"] },
      { name: "Archangels and Par Equity", value: "Scotland's active angel and early-stage investors", who: "Warm introductions through Entrepreneurs in Residence.", stage: ["scale"] },
      { name: "Bell Street Ventures", value: "Co-working, hot-desking, Abertay expertise", who: "A cross-referral partner.", stage: ["idea", "foundation", "scale"] },
      { name: "Business Gateway Dundee", value: "Free expert advice, mentoring, workshops and networking", who: "Anyone starting or growing a business in Dundee and Tayside. Supported by Elevator.", stage: ["idea", "foundation"] },
      { name: "Entrepreneurial Scotland", value: "Programmes, mentoring and Scottish Entrepreneurship Week", who: "Aspiring entrepreneurs, staff and students across Scotland.", stage: ["idea", "foundation", "scale"] },
      { name: "Saltire Scholars", value: "Entrepreneurial internships and leadership development", who: "Students, in Scotland and internationally.", stage: ["idea"] },
      { name: "Help to Grow: Management", value: "A 12-week management programme", who: "Delivered by the School of Business for growing small businesses.", stage: ["scale"] },
    ],
  },
];

export const stageLabels = { idea: "Ideas", foundation: "Building", scale: "Selling" } as const;
