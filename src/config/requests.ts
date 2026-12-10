/**
 * Tayside Requests for Startups: ideas the network would like founders to work
 * on, built on what the region is already strong in. Inspired by Y Combinator's
 * Requests for Startups. Refreshed each term by the CfE with researchers, the
 * NHS and partner firms. These are prompts, not limits: any good idea is welcome.
 *
 * `id` is stored on member profiles, so keep ids stable once published.
 */
export type StartupRequest = {
  id: string;
  title: string;
  sector: string;
  pitch: string;
  whyHere: string;
  ideas: string[];
  /** Skills a team for this request is likely to need (matching areas). */
  needs: string[];
};

export const requestsSeason = "Spring 2027";

export const startupRequests: StartupRequest[] = [
  {
    id: "research-cofounders",
    title: "A commercial co-founder for Dundee research",
    sector: "Spinouts",
    pitch: "Some of the best ideas in Tayside are sitting in labs, waiting for someone who wants to build the company around them.",
    whyHere: "Dundee's life sciences, computing and engineering research produces more promising technology than there are founders to take it on.",
    ideas: [
      "Business, law and design students pairing with researchers on a spinout",
      "Recent graduates taking a commercial role in a staff venture",
      "Tools that help researchers test whether there's a market before they file a patent",
    ],
    needs: ["sales_marketing", "operations", "product"],
  },
  {
    id: "drug-discovery-tools",
    title: "Faster, cheaper early drug discovery",
    sector: "Life sciences",
    pitch: "Software, automation and AI that cut the time and cost of finding a promising compound.",
    whyHere: "The University of Dundee's School of Life Sciences and its Drug Discovery Unit put world-class expertise a short walk away.",
    ideas: [
      "AI that helps scientists decide which experiments to run next",
      "Lab automation that small biotech teams can afford",
      "Data tools that make results easier to share and reuse",
    ],
    needs: ["research", "engineering", "product"],
  },
  {
    id: "care-closer-to-home",
    title: "Care closer to home",
    sector: "Health",
    pitch: "Products that help people stay well at home and out of hospital, and give clinicians time back.",
    whyHere: "Ninewells Hospital and the medical school are on the doorstep, with clinicians who know exactly where the system creaks.",
    ideas: [
      "Remote monitoring that's simple enough for older patients",
      "Tools that cut admin for nurses and GPs",
      "Better ways to support people waiting for treatment",
    ],
    needs: ["product", "engineering", "research"],
  },
  {
    id: "games-beyond-play",
    title: "Games technology beyond play",
    sector: "Games",
    pitch: "Use what Dundee knows about games to train, teach, heal and design.",
    whyHere: "Dundee helped create some of the world's best-known games, and Abertay is one of the UK's leading places to study them.",
    ideas: [
      "Training simulations for health, energy and the emergency services",
      "Tools and services that indie studios would pay for",
      "Games that help with learning, recovery or wellbeing",
    ],
    needs: ["engineering", "design", "product"],
  },
  {
    id: "offshore-energy",
    title: "The offshore energy transition",
    sector: "Energy",
    pitch: "Products for building, inspecting and maintaining offshore wind, and for the people who'll do the work.",
    whyHere: "The Port of Dundee is a base for offshore wind, with supply chain firms across the Tay looking for new ideas.",
    ideas: [
      "Inspection and maintenance using drones, robotics or AI",
      "Software for planning complex offshore work",
      "Faster ways to retrain oil and gas workers for renewables",
    ],
    needs: ["engineering", "operations", "sales_marketing"],
  },
  {
    id: "food-and-farming",
    title: "Food and farming for a changing climate",
    sector: "Agritech",
    pitch: "Help growers in Angus, Perthshire and beyond produce more with less: less water, less waste, fewer hands.",
    whyHere: "The James Hutton Institute at Invergowrie and the region's fruit and arable farms make Tayside a natural test bed.",
    ideas: [
      "Sensors and data that warn growers about disease or weather",
      "Tools that cut food waste between field and shop",
      "Automation for seasonal jobs that are hard to staff",
    ],
    needs: ["research", "engineering", "operations"],
  },
  {
    id: "cyber-for-small-firms",
    title: "Cyber security that small firms can use",
    sector: "Cyber",
    pitch: "Most small businesses can't afford a security team. Build what they'll actually use.",
    whyHere: "Abertay's cyber security teaching and research is among the strongest in the UK.",
    ideas: [
      "Plain-English security checks for small businesses and charities",
      "Training that stops phishing without boring people",
      "Security tools built for AI-era threats",
    ],
    needs: ["engineering", "sales_marketing", "product"],
  },
  {
    id: "design-led-products",
    title: "Design-led products and creative businesses",
    sector: "Design",
    pitch: "Products where design is the edge, and tools that help creative people earn a living.",
    whyHere: "Duncan of Jordanstone and V&A Dundee make the city a UNESCO City of Design with a deep pool of design talent.",
    ideas: [
      "Sustainable materials and products made in Scotland",
      "Tools that help makers and freelancers sell and get paid",
      "Accessible design for products used by everyone",
    ],
    needs: ["design", "sales_marketing", "product"],
  },
  {
    id: "warmer-homes",
    title: "Warmer, cheaper-to-heat homes",
    sector: "Climate",
    pitch: "Make Scotland's older homes, tenements included, warmer, greener and cheaper to run.",
    whyHere: "Dundee's tenements and older housing are exactly the hard cases that national solutions struggle with.",
    ideas: [
      "Retrofit planning that works for shared buildings",
      "Ways to finance upgrades for owners and landlords",
      "Smart heating that's easy for anyone to use",
    ],
    needs: ["engineering", "operations", "sales_marketing"],
  },
];

export const requestById = (id: string) => startupRequests.find((r) => r.id === id);
