/**
 * Playbooks: how each stage of the founder journey is run, written so any
 * university in the network can run it under its own name. The University of
 * Dundee Centre for Entrepreneurship runs the reference version; partners copy
 * the steps and measures and keep their own programme names.
 *
 * `version` goes up when the CfE changes a playbook, so partners can see what's new.
 */
export type PlaybookStep = { when: string; title: string; detail: string };

export type Playbook = {
  id: string;
  name: string;
  who: string;
  summary: string;
  entry: string[];
  steps: PlaybookStep[];
  /** Studio pods that usually fit this stage (ids from src/config/pods.ts). */
  pods: string[];
  measures: string[];
  /** How a partner university runs this under its own name. */
  partnerNotes: string;
  next: string;
};

export const playbookVersion = "1.0 (Spring 2027)";

export const playbooks: Playbook[] = [
  {
    id: "spark",
    name: "Spark",
    who: "Anyone with an idea, or who wants one.",
    summary: "Open, low-commitment sessions that turn interest into a problem worth working on.",
    entry: ["No application", "Open to students, staff and recent graduates of any network university"],
    steps: [
      { when: "Monthly", title: "Open session", detail: "A short talk, then problem–solution work in small groups. Anyone can turn up." },
      { when: "On request", title: "Idea Clinic", detail: "Thirty minutes one-to-one with an Entrepreneur in Residence to test the idea and pick one next step." },
      { when: "Any time", title: "Find a team", detail: "Set up a co-fndr profile, browse Requests for Startups and get weekly co-founder suggestions." },
      { when: "Weeks 2 to 6", title: "Test the problem", detail: "Run a customer discovery pod or do the interviews yourself with the template." },
    ],
    pods: ["customer-discovery"],
    measures: ["People attending each month, and how many come back", "Idea Clinics held", "Ventures moving on to Foundation"],
    partnerNotes: "Run the open sessions under your own name and on your own campus. List them on co-fndr so students from other universities can come.",
    next: "Foundation, once there's evidence that the problem is real.",
  },
  {
    id: "foundation",
    name: "Foundation",
    who: "Founders with a formed idea, an early grant or first evidence from customers.",
    summary: "Up to 18 months of structured support, from Idea Surgery to Demo Day.",
    entry: ["Evidence that customers have the problem", "At least one founder who can give the time the venture needs", "An Idea Surgery with the CfE"],
    steps: [
      { when: "Week 0", title: "Idea Surgery", detail: "A structured session that sets the venture's next 90 days and draws up its Service Map: who helps with what." },
      { when: "Weeks 1 to 12", title: "First 90 days", detail: "Pods and experts from the five expert areas, matched to the Service Map. One clear goal for the period." },
      { when: "Every 6 weeks", title: "Check-in", detail: "Progress against the goal, what's blocking it, and continue, change or stop." },
      { when: "Each term", title: "Co-founders and talent", detail: "Fill gaps through co-founder matching, the roles board and projects for credit." },
      { when: "End", title: "Demo Day", detail: "Present to the network, partners and funders at the termly showcase." },
    ],
    pods: ["market-sizing", "brand-landing", "mvp-build", "user-research", "grant-application"],
    measures: ["Ventures with customer revenue or a signed pilot", "Funding raised, including grants", "Six-week check-ins kept", "Ventures that stop, and why: stopping early is a good outcome"],
    partnerNotes: "Use your own cohort name and intake dates. Your experts join the shared pool; your ventures can use any expert or pod in the network.",
    next: "Scale, once there's a product and first customers.",
  },
  {
    id: "scale",
    name: "Scale",
    who: "Ventures with a product and first paying customers.",
    summary: "A 90-day push on go-to-market, investor readiness and first hires.",
    entry: ["A product in use", "First paying customers or a signed contract"],
    steps: [
      { when: "Weeks 1 to 2", title: "Go-to-market plan", detail: "A 90-day plan: one target market, one channel, one sales goal." },
      { when: "Weeks 3 to 10", title: "Investor readiness", detail: "Financial model, data room checklist and a pitch reviewed by experts. Never an investment listing." },
      { when: "Weeks 6 to 12", title: "First team", detail: "Paid roles on the roles board, contracts and hiring advice from the expert pool." },
      { when: "End", title: "Showcase", detail: "An invitation to the Tayside Investment Showcase and introductions to funders who ask to meet." },
    ],
    pods: ["financial-model", "launch-content"],
    measures: ["Revenue growth over the 90 days", "First hires made", "Funder meetings that founders asked for"],
    partnerNotes: "Scale works best shared: one cohort across the network gives funders more to see. Nominate your ventures and send an expert.",
    next: "Outside help: Techscaler, Scottish Enterprise and private funders.",
  },
  {
    id: "founder-wanted",
    name: "Founder wanted",
    who: "Research and staff ventures that need a founder, and people who want to found one.",
    summary: "Matching university technology with a founder, through a short trial before anyone commits.",
    entry: ["Research and Innovation Services approves the listing", "A public summary with nothing confidential in it"],
    steps: [
      { when: "Week 0", title: "List", detail: "Agree the public summary, the role and the IP position with the research team." },
      { when: "Weeks 1 to 4", title: "Applications", detail: "Open to the whole network. People with no idea of their own are shown these first." },
      { when: "Weeks 4 to 6", title: "Shortlist and meet", detail: "Shortlisted people sign a confidentiality agreement and meet the team with the CfE." },
      { when: "Weeks 6 to 10", title: "Trial sprint", detail: "Two to four weeks working together on a real task, often a customer discovery pod." },
      { when: "Week 10", title: "Decide", detail: "Carry on and start the spin-out process, or stop. Either way, record the outcome." },
    ],
    pods: ["customer-discovery", "market-sizing"],
    measures: ["Listings that find a founder", "Trial sprints that carry on", "Spin-outs formed with a founder from the network"],
    partnerNotes: "List your own university's ventures through your own technology transfer office. Candidates can come from anywhere in the network.",
    next: "Foundation and the Spin-out Academy.",
  },
];

export const playbookById = (id: string) => playbooks.find((p) => p.id === id);
