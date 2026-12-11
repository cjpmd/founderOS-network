/**
 * Founder wanted: university ventures (usually built on research) that have the
 * technology but need a founder to build the company. The reverse of a venture
 * builder: here the university has the idea and the network finds the founder.
 *
 * Every real listing is approved by Research and Innovation Services first and
 * shows only non-confidential information. Candidates sign a confidentiality
 * agreement before they see more. Listings marked `example` are fictional and
 * must be removed before launch (HANDOFF A9h).
 *
 * `id` will be stored on applications, so keep ids stable once published.
 */
export type FounderWanted = {
  id: string;
  title: string;
  field: string;
  university: string;
  /** Where the technology is now, in plain words. */
  stage: string;
  ip: string;
  role: string;
  pitch: string;
  whatYoudDo: string[];
  whatYouGet: string[];
  /** Skill areas the founder should bring (matching areas). */
  needs: string[];
  /** The Request for Startups this sits under, if any. */
  requestId?: string;
  example?: boolean;
};

export const founderWanted: FounderWanted[] = [
  {
    id: "example-soil-sensor",
    title: "Low-cost soil sensors for small farms",
    field: "Agritech",
    university: "University of Dundee",
    stage: "Working lab prototype, field-tested on two farms",
    ip: "University-owned. A licence is available to a new company.",
    role: "Commercial co-founder (CEO)",
    pitch: "A research team has a sensor that reads soil moisture and nutrients for a fraction of today's price. They need someone to find the first customers and build the company.",
    whatYoudDo: ["Talk to farmers and co-ops to find the first paying customers", "Lead the licence and company set-up with Research and Innovation Services", "Apply for early grants with the research team"],
    whatYouGet: ["Founder equity in the new company, agreed with the University", "A place in the Foundation programme and the Spin-out Academy", "Studio pods for customer discovery and a financial model"],
    needs: ["sales_marketing", "operations"],
    requestId: "research-cofounders",
    example: true,
  },
  {
    id: "example-rehab-game",
    title: "A game that makes stroke rehab exercises stick",
    field: "Health and games",
    university: "Abertay University",
    stage: "Playable prototype, tested with a small patient group",
    ip: "Owned by the university and a clinical partner. Licence terms to be agreed.",
    role: "Commercial or product co-founder",
    pitch: "Games researchers and physiotherapists have built a game that gets patients doing their home exercises. It needs a founder to take it to the NHS and private clinics.",
    whatYoudDo: ["Work out who buys it: the NHS, clinics or patients", "Lead product decisions with the clinical team", "Plan the route through medical device regulation"],
    whatYouGet: ["Founder equity, agreed with the universities", "Expert help on regulation from the network", "Studio pods for user testing and market sizing"],
    needs: ["product", "sales_marketing"],
    requestId: "research-cofounders",
    example: true,
  },
  {
    id: "example-lab-scheduler",
    title: "Scheduling software for shared research labs",
    field: "Software",
    university: "University of St Andrews",
    stage: "In daily use in two departments",
    ip: "Written by staff. The university is open to a licence or spin-out.",
    role: "Founder to run it as a business",
    pitch: "A tool built inside the university already saves lab managers hours a week. Other universities have asked for it. It needs someone to turn it into a product.",
    whatYoudDo: ["Turn an internal tool into a product other universities can buy", "Set prices and win the first three customers", "Hire or partner for engineering"],
    whatYouGet: ["Founder equity, agreed with the University", "Introductions to lab managers across the network", "Studio pods for an MVP rebuild and launch content"],
    needs: ["sales_marketing", "product", "engineering"],
    example: true,
  },
];
