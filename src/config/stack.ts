/**
 * "The full stack": the network's core idea. Most founders get one slice of
 * support (a grant, a course, a mentor). co-fndr joins up every layer a
 * venture needs, from first idea to spin-out.
 *
 * Copy rules:
 * - Name capabilities, never partner organisations, until a partner has
 *   agreed in writing to be named (see HANDOFF A7 and A9).
 * - Capital means grants, competitions and introductions at events. Never
 *   investment listings (FCA guard).
 */

export type StackLayer = {
  id: string;
  name: string;
  /** One line, shown on the home page. */
  line: string;
  /** What a founder actually gets. */
  items: string[];
  links: [href: string, label: string][];
};

export const stackLayers: StackLayer[] = [
  {
    id: "talent",
    name: "Talent",
    line: "Co-founders, first hires and student teams working for credit, across three universities.",
    items: [
      "Co-founder matching across campuses, with introductions only when both people say yes",
      "Students on your brief as part of a course, approved and marked by their module leader",
      "A roles board for first hires and paid internships",
      "Founder wanted: research and staff ventures looking for someone to build the company",
    ],
    links: [["/co-founders", "Find a co-founder"], ["/projects", "Projects for credit"], ["/founder-wanted", "Founder wanted"], ["/inventions", "University inventions"]],
  },
  {
    id: "expertise",
    name: "Expertise",
    line: "Legal, finance, project, HR and design help, matched to the problem in front of you.",
    items: [
      "Five areas: Legal and IP, Finance and Funding, Project Management, HR and Operations, Commercialisation and Design",
      "Idea Surgery first, then Expert Sessions on one specific task, then Venture Mentoring",
      "Entrepreneurs in Residence and Professors in Practice",
      "Office hours, mentoring and pro bono work from alumni and firms",
    ],
    links: [["/experts", "Ask an expert"], ["/offers", "Free help from professionals"]],
  },
  {
    id: "customers",
    name: "Customers",
    line: "Real problems from industry, health and public-sector partners, and a route to a first pilot.",
    items: [
      "Requests for Startups drawn from Tayside's strengths",
      "Challenges set by partner organisations, open to teams across the network",
      "Solve a partner's problem well and you have a route to a first pilot",
      "Introductions to buyers who want to see what you've built",
    ],
    links: [["/requests", "Requests for Startups"], ["#partners", "How partners take part"]],
  },
  {
    id: "infrastructure",
    name: "Infrastructure",
    line: "Studio pods, playbooks, free tools and cloud and AI credits, so you build rather than set up.",
    items: [
      "Studio pods: fixed packages of supervised work, from customer discovery to a working prototype",
      "Playbooks that show every step, from Spark to spin-out",
      "Free tools and cloud and AI credits for students and startups",
      "Events, workshops and places to meet across the network",
    ],
    links: [["/studio", "What we build"], ["/playbook", "Playbooks"], ["/resources#tools", "Free tools"]],
  },
  {
    id: "capital",
    name: "Capital",
    line: "The right money at each stage: grants, competitions and introductions to funders.",
    items: [
      "Every grant, credit and competition you're eligible for, mapped at each check-in",
      "Help with grant applications, including a studio pod for it",
      "Competitions from VENTURE to Scottish EDGE, with pitching support",
      "Funders meet founders at events and through introductions. We never list ventures seeking investment",
    ],
    links: [["/resources", "Funding you can apply for"], ["/competitions", "Competitions"], ["/funders", "For funders"]],
  },
  {
    id: "network",
    name: "Network",
    line: "Alumni, professionals, funders and partner universities, all on the founder's side.",
    items: [
      "Alumni and firms giving their time each term",
      "Abertay, St Andrews and any university that plugs in its own programme",
      "Founder breakfasts, masterclasses, showcases and Demo Day",
      "Founder stories from behind the scenes",
    ],
    links: [["/give", "Give back"], ["/universities", "Plug in your programme"], ["/events", "What's on"]],
  },
];

/** Where ventures come in. Each door leads to the right part of the programme. */
export const stackDoors: { id: string; title: string; who: string; route: string; href: string; cta: string }[] = [
  {
    id: "students",
    title: "Student ventures",
    who: "Undergraduates, postgraduates and PhD students with an idea, or looking for one.",
    route: "Start with a course, a competition or Spark, then Idea Surgery when you're ready.",
    href: "/start",
    cta: "Start here",
  },
  {
    id: "alumni",
    title: "Alumni ventures",
    who: "Graduates of any network university, wherever they're building now.",
    route: "Join the network for expert help, student teams and funder events, and give back when you're ahead.",
    href: "/join",
    cta: "Join co-fndr",
  },
  {
    id: "staff",
    title: "Staff and research spin-outs",
    who: "Academics, researchers and staff with technology or know-how to commercialise.",
    route: "Innovation Forums and the Spin-out Academy, or find a founder to build the company with you.",
    href: "/founder-wanted",
    cta: "Founder wanted",
  },
];

/** For partner organisations. Capabilities only, no names. */
export const partnerGives: [string, string][] = [
  ["Set a challenge", "Bring a real problem. Teams across the network work on it, and the best go on to a pilot with you."],
  ["Run a pilot", "Be the first customer for something built to solve your problem, on terms you agree with the venture."],
  ["Give expertise", "Office hours, mentoring, masterclasses and pro bono work from your people."],
  ["Sponsor a founder", "Fund a founder scholarship, a fellowship place or a competition prize."],
  ["Provide tools and credits", "Software, cloud and AI credits for founders in the network."],
];

export const partnerGets: string[] = [
  "Early sight of what's being built in Tayside, and who's building it",
  "Graduates who've already worked on real ventures",
  "Fresh work on problems you care about",
  "A visible part in the region's founder community",
];
