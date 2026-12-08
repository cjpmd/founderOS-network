/**
 * The Resource Map: grants, competitions, credits and support founders are
 * eligible for. From the CfE operating model (Appendix A) and the signposting in
 * the CfE relaunch proposal (27 July 2026). Figures change: always check the
 * programme's own site.
 */
export type Resource = { name: string; url: string; value: string; who: string; stage: ("idea" | "foundation" | "scale")[] };

export const resourceGroups: { id: string; title: string; intro: string; items: Resource[] }[] = [
  {
    id: "funding",
    title: "Scottish and UK funding",
    intro: "Grants and competitions. None of these take equity.",
    items: [
      { name: "Scottish EDGE", url: "https://www.scottishedge.com", value: "£10k to £100k awards", who: "Early-stage Scottish businesses and social enterprises. Rounds open twice a year, plus Regional EDGE (up to £50k) for Tayside.", stage: ["foundation", "scale"] },
      { name: "Converge Challenge", url: "https://www.convergechallenge.com", value: "Up to £60k, equity-free", who: "Scottish university staff, students and graduates. Annual. The University of Dundee can no longer fund its part of Converge, so check eligibility first.", stage: ["idea", "foundation"] },
      { name: "Techscaler", url: "https://www.techscaler.co.uk", value: "Five-month programme", who: "Open to founders from all Scottish universities.", stage: ["foundation", "scale"] },
      { name: "Innovate UK competitions", url: "https://apply-for-innovation-funding.service.gov.uk/competition/search", value: "Themed grants for innovation projects", who: "UK businesses. Smart Grants have been paused since January 2025, so check the open competitions list.", stage: ["foundation", "scale"] },
      { name: "HMRC R&D tax relief", url: "https://www.gov.uk/guidance/corporation-tax-research-and-development-rd-relief", value: "Up to 33% of qualifying R&D costs back", who: "Companies doing qualifying R&D. Often missed by university founders.", stage: ["foundation", "scale"] },
      { name: "Santander Universities", url: "https://www.santander.co.uk/universities", value: "Annual awards and mentoring", who: "The University of Dundee is a Santander Universities partner.", stage: ["idea", "foundation"] },
      { name: "Tay Cities Deal", url: "https://www.taycities.co.uk", value: "Regional innovation fund", who: "Through Dundee City Council's economic development team.", stage: ["scale"] },
      { name: "Carnegie Trust", url: "https://www.carnegie-trust.org", value: "Grants", who: "Scottish university-linked research commercialisation.", stage: ["foundation"] },
    ],
  },
  {
    id: "credits",
    title: "Credits and tools",
    intro: "Free credits and services that most founders never claim.",
    items: [
      { name: "Microsoft for Startups Founders Hub", url: "https://www.microsoft.com/en-us/startups", value: "Up to $120k Azure credits, plus GitHub and LinkedIn Premium", who: "No investor backing needed.", stage: ["idea", "foundation"] },
      { name: "Google for Startups Cloud", url: "https://cloud.google.com/startup", value: "Up to $140k Google Cloud credits", who: "Early-stage startups, seed to Series A.", stage: ["foundation", "scale"] },
      { name: "AWS Activate", url: "https://aws.amazon.com/activate/", value: "Up to $100k AWS credits", who: "Usually through an accelerator nomination.", stage: ["foundation", "scale"] },
      { name: "SeedLegals", url: "https://seedlegals.com", value: "UK legal documents, funding rounds and share options", who: "Recommended at the Foundations stage.", stage: ["foundation"] },
      { name: "Vestd", url: "https://www.vestd.com", value: "Share management and employee share schemes", who: "An alternative to SeedLegals for cap tables and options.", stage: ["foundation"] },
      { name: "Companies House", url: "https://www.gov.uk/limited-company-formation", value: "Company formation", who: "The coordinator can help you through it.", stage: ["foundation"] },
    ],
  },
  {
    id: "people",
    title: "Networks and partners",
    intro: "People and places beyond the network.",
    items: [
      { name: "EIE Investor Showcase", url: "https://www.eie-invest.com", value: "Over 200 investors, annual", who: "A warm introduction makes a real difference to your chances.", stage: ["scale"] },
      { name: "Archangels", url: "https://www.archangelsonline.com", value: "Scotland's longest-running angel syndicate", who: "Tech and life sciences companies based in Scotland. Warm introductions through Entrepreneurs in Residence.", stage: ["scale"] },
      { name: "Par Equity", url: "https://www.parequity.com", value: "Early-stage venture investor in the north of the UK", who: "Warm introductions through Entrepreneurs in Residence.", stage: ["scale"] },
      { name: "Bell Street Ventures", url: "https://www.abertay.ac.uk/business/bell-street-ventures/", value: "Co-working, hot-desking, Abertay expertise", who: "A cross-referral partner.", stage: ["idea", "foundation", "scale"] },
      { name: "Business Gateway Dundee", url: "https://www.bgateway.com/local-offices/dundee", value: "Free expert advice, mentoring, workshops and networking", who: "Anyone starting or growing a business in Dundee and Tayside. Supported by Elevator.", stage: ["idea", "foundation"] },
      { name: "Entrepreneurial Scotland", url: "https://www.entrepreneurialscotland.com", value: "Programmes, mentoring and Scottish Entrepreneurship Week", who: "Aspiring entrepreneurs, staff and students across Scotland.", stage: ["idea", "foundation", "scale"] },
      { name: "Saltire Scholars", url: "https://www.entrepreneurialscotland.com/programmes/saltire-scholar-programme", value: "Entrepreneurial internships and leadership development", who: "Students, in Scotland and internationally.", stage: ["idea"] },
      { name: "Help to Grow: Management", url: "https://www.dundee.ac.uk/short/help-grow-management", value: "A 12-week management programme", who: "Delivered by the School of Business for growing small businesses.", stage: ["scale"] },
    ],
  },
];

export const stageLabels = { idea: "Ideas", foundation: "Building", scale: "Selling" } as const;
