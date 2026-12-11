/**
 * Studio pods: fixed-scope packages of student work, supervised by the CfE's
 * experts. A founder picks a pod instead of writing a brief from scratch, so
 * every piece of work has a known scope, length, team and supervisor.
 *
 * Inspired by venture builders' shared services: the network keeps the
 * specialist skills in one place and lends them to every venture.
 *
 * Pricing: free for ventures in the network. Fees for external startups and
 * spinouts are quoted at scoping and must not go live until the unpaid-work,
 * minimum-wage and IP terms are signed off (HANDOFF section A5 and A9g).
 * Students either earn credit (their module leader approves and marks) or are
 * paid through the roles board. Never unpaid work for a paying client.
 *
 * `id` will be stored on briefs, so keep ids stable once published.
 */
export type Pod = {
  id: string;
  name: string;
  /** One line: what the founder ends up with. */
  outcome: string;
  deliverables: string[];
  weeks: string;
  team: string;
  supervisor: string;
  /** Courses this pod can count towards (codes from src/config/courses.ts). */
  courseCodes: string[];
  /** Skill areas the student team needs (matching areas). */
  skillAreas: string[];
  goodFor: string;
  /** The brief type this pod starts from (keys of briefTypeLabels). */
  briefType: string;
};

export const pods: Pod[] = [
  {
    id: "customer-discovery",
    name: "Customer discovery",
    outcome: "Evidence of whether people have the problem and would pay to solve it.",
    deliverables: ["15 to 20 structured interviews", "A summary of what customers said, with quotes", "Go, change or stop: a clear recommendation"],
    weeks: "4 weeks",
    team: "2 to 3 students",
    supervisor: "Entrepreneur in Residence",
    courseCodes: ["BU21008", "BU52040", "RD52005"],
    skillAreas: ["research", "sales_marketing"],
    goodFor: "Spark and early Foundation ventures, and researchers testing a market before filing a patent.",
    briefType: "consultancy_report",
  },
  {
    id: "market-sizing",
    name: "Market sizing and competitors",
    outcome: "A defensible view of how big the opportunity is and who else is in it.",
    deliverables: ["Market size from the top down and the bottom up", "A map of competitors and alternatives", "A two-page summary for funders and grant forms"],
    weeks: "3 weeks",
    team: "2 students",
    supervisor: "Professor in Practice",
    courseCodes: ["BU21008", "BU31004", "BU52047"],
    skillAreas: ["research", "operations"],
    goodFor: "Grant and competition applications, and spinouts preparing for the Spin-out Academy.",
    briefType: "market_sizing",
  },
  {
    id: "financial-model",
    name: "Financial model",
    outcome: "A three-year model the founder understands and can update.",
    deliverables: ["Revenue, cost and cash-flow model", "Three scenarios with the key assumptions stated", "A walk-through session so the founder owns it"],
    weeks: "3 weeks",
    team: "2 students",
    supervisor: "Finance expert from the network",
    courseCodes: ["BU52040", "BU52047"],
    skillAreas: ["operations"],
    goodFor: "Foundation and Scale ventures getting ready for a first raise or a large grant.",
    briefType: "financial_model",
  },
  {
    id: "brand-landing",
    name: "Brand and landing page",
    outcome: "A name check, a simple brand and a live page that collects interest.",
    deliverables: ["Name and domain check", "Logo, colours and type", "A one-page site with a sign-up form, built on the founder's own account"],
    weeks: "4 weeks",
    team: "2 to 3 students",
    supervisor: "Design lead from the network",
    courseCodes: ["BU12008"],
    skillAreas: ["design", "sales_marketing"],
    goodFor: "Ventures about to test demand or launch a waiting list.",
    briefType: "brand_ux",
  },
  {
    id: "mvp-build",
    name: "Prototype or MVP build",
    outcome: "A working first version real users can try.",
    deliverables: ["Agreed scope for the smallest useful product", "A working prototype in the founder's own code repository", "Handover notes so the founder or a hire can carry on"],
    weeks: "6 to 8 weeks",
    team: "3 to 4 students",
    supervisor: "Technical lead from the network",
    courseCodes: ["BU12008", "BU51049"],
    skillAreas: ["engineering", "product", "design"],
    goodFor: "Ventures with customer evidence that now need something to put in front of users.",
    briefType: "software_prototype",
  },
  {
    id: "user-research",
    name: "User testing",
    outcome: "Clear findings on what works and what doesn't in the product.",
    deliverables: ["Five to eight moderated tests", "Findings ranked by how much they matter", "Suggested changes the team can act on next sprint"],
    weeks: "3 weeks",
    team: "2 students",
    supervisor: "Design lead from the network",
    courseCodes: ["BU12008", "RD52005"],
    skillAreas: ["design", "research"],
    goodFor: "Ventures with a prototype or early product.",
    briefType: "brand_ux",
  },
  {
    id: "grant-application",
    name: "Grant and competition application",
    outcome: "A stronger application, drafted with the founder, for a named fund or competition.",
    deliverables: ["Eligibility and fit check", "Draft answers and a budget, written with the founder", "A review against the funder's scoring criteria"],
    weeks: "2 to 4 weeks",
    team: "1 to 2 students",
    supervisor: "Research and Innovation Services or an Entrepreneur in Residence",
    courseCodes: ["BU31004", "RD52005"],
    skillAreas: ["research", "operations"],
    goodFor: "Any venture with a named call to apply for. The founder signs and submits.",
    briefType: "consultancy_report",
  },
  {
    id: "launch-content",
    name: "Launch and social content",
    outcome: "A month of content and a simple plan to reach the first customers.",
    deliverables: ["Channel plan for two or three platforms", "A month of posts and short videos", "A simple way to measure what's working"],
    weeks: "4 weeks",
    team: "2 students",
    supervisor: "Marketing expert from the network",
    courseCodes: ["BU12008", "BU52040"],
    skillAreas: ["sales_marketing", "design"],
    goodFor: "Ventures launching a product, a waiting list or a crowdfunding campaign.",
    briefType: "other",
  },
];

export const podById = (id: string) => pods.find((p) => p.id === id);
