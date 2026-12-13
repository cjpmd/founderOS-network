/**
 * Give back: pro bono help from professionals (mostly alumni, not only) and
 * the organisations they work for. Labels and copy shared by the public pages,
 * the members' area and the admin screens. Database values are the keys.
 *
 * The shape follows long-running programmes: the MIT Venture Mentoring Service
 * (screened volunteers, team mentoring, a strict code of conduct), university
 * office hours (LBS, Oxford, LSE) and professional pro bono clinics.
 */

export type OfferKind = "office_hours" | "mentoring" | "masterclass" | "pro_bono" | "clinic";

export const offerKinds: Record<OfferKind, { label: string; plural: string; commitment: string; what: string }> = {
  office_hours: {
    label: "Office hours",
    plural: "Office hours",
    commitment: "30 to 60 minutes, a few times a term",
    what: "Short one-to-one sessions on a specific question. The easiest way to start.",
  },
  mentoring: {
    label: "Mentoring",
    plural: "Mentoring",
    commitment: "An hour a month for three to six months",
    what: "Regular sessions with one venture, usually alongside a second mentor so founders hear more than one view.",
  },
  masterclass: {
    label: "Private masterclass",
    plural: "Private masterclasses",
    commitment: "One to two hours, once or twice a year",
    what: "A session for a small group of founders on something you know well, at your office or online.",
  },
  pro_bono: {
    label: "Pro bono project",
    plural: "Pro bono projects",
    commitment: "A fixed piece of work, agreed up front",
    what: "A defined piece of professional work: reviewing a shareholders' agreement, setting up a payroll, a brand audit.",
  },
  clinic: {
    label: "Clinic",
    plural: "Clinics",
    commitment: "A half-day, once a term",
    what: "Back-to-back short sessions for several founders on one subject, often run by a firm.",
  },
};

export const offerKindLabels = Object.fromEntries(Object.entries(offerKinds).map(([k, v]) => [k, v.label])) as Record<OfferKind, string>;

export const offerFormatLabels: Record<string, string> = {
  online: "Online",
  in_person: "In person",
  either: "Online or in person",
};

export const stageLabels: Record<string, string> = {
  spark: "Spark: early idea",
  foundation: "Foundation: building",
  scale: "Scale: first customers",
};

export const sectorLabels: Record<string, string> = {
  legal: "Legal",
  accounting: "Accounting",
  finance: "Finance",
  consulting: "Consulting",
  technology: "Technology",
  design_marketing: "Design and marketing",
  property: "Property",
  other: "Other",
};

export const offerRequestStatusLabels: Record<string, string> = {
  requested: "Waiting for the giver",
  accepted: "Accepted",
  declined: "Declined",
  done: "Done",
  withdrawn: "Withdrawn",
};

/** The code every giver agrees to. Based on the MIT Venture Mentoring Service's ethics and the network's own rules. */
export const giverCode: [string, string][] = [
  ["Advice, not sales", "Don't pitch your paid services while you're helping. If a founder later asks to become a client, that's their choice: tell the network team."],
  ["No backing ventures you advise", "Don't put your own money into, or arrange funding for, a venture while you're helping it. co-fndr never lists ventures for funding."],
  ["Say if there's a conflict", "Declare anything that could affect your advice before you start, and step back if in doubt."],
  ["Keep it confidential", "What founders tell you stays between you, them and the network team."],
  ["The founder decides", "You advise; the founder does the work and makes the calls. Point them to a professional on a paid basis where they need formal advice."],
  ["Be kind and be professional", "Meet in professional settings or online. Students and early founders are learning; the network's code of conduct applies."],
];

/** Why professionals give, and what the network gives back. */
export const giverBenefits: [string, string][] = [
  ["Recognition", "A place on the supporters wall, an Enterprise Expert credential for CPD, and a yearly note of the hours you gave."],
  ["Stay close to your university", "Meet the founders and researchers coming through Dundee, Abertay and St Andrews."],
  ["Your firm, visible", "Supporting organisations are listed by name, with the hours their people gave, and invited to showcases."],
  ["On your terms", "You set what you offer and how many places each term, and you can pause at any time."],
];
