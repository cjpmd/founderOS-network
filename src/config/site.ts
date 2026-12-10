/**
 * Site-wide settings. The network's name lives here and only here,
 * so renaming the network is a one-line change.
 */
/** The Centre for Entrepreneurship's shared inbox, as published on dundee.ac.uk/entrepreneurship. */
const CFE_EMAIL = "entrepreneurship@dundee.ac.uk";

export const site = {
  name: "co-fndr",
  /** Shown under the wordmark and in page titles. */
  subtitle: "Tayside Founder Network",
  shortName: "co-fndr",
  tagline: "Find co-founders, real projects and the right expert. Built and run by the University of Dundee, with our partners.",
  /** The University of Dundee builds and runs co-fndr; Abertay and St Andrews take part as partners. */
  lead: "University of Dundee",
  promise: "We build it. We run it.",
  /** Public contact for the network: the CfE runs it day to day. */
  contactEmail: CFE_EMAIL,
  /** Mirrors FOUNDEROS_INTEGRATION_ENABLED. Off by default. */
  founderOSIntegration: process.env.FOUNDEROS_INTEGRATION_ENABLED === "true",
  /** Demo site with fictional data: one-click sign-in as each type of user at /demo. Never on a real site. */
  demoMode: process.env.DEMO_MODE === "true",
  /** Public preview without a database: fictional events and stories, sign-in closed. */
  previewMode: process.env.PREVIEW_MODE === "true",
  /** No university logos until permission is confirmed. */
  showPartnerLogos: process.env.SHOW_PARTNER_LOGOS === "true",
} as const;

export const nav = [
  { href: "/start", label: "Start here" },
  { href: "/events", label: "What's on" },
  { href: "/competitions", label: "Competitions" },
  { href: "/co-founders", label: "Co-founders" },
  { href: "/requests", label: "Requests" },
  { href: "/projects", label: "Projects for credit" },
  { href: "/experts", label: "Experts" },
  { href: "/resources", label: "Resources" },
  { href: "/stories", label: "Stories" },
] as const;

/**
 * The University of Dundee Centre for Entrepreneurship runs the founder
 * programme (Spark, Idea Surgery, the cohort). The network points people to it.
 */
export const cfe = {
  name: "Centre for Entrepreneurship",
  fullName: "University of Dundee Centre for Entrepreneurship",
  email: CFE_EMAIL,
  /** The CfE's Microsoft Form: "Centre for Entrepreneurship: tell us about your idea". */
  contactFormUrl:
    "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=OTEyrjoJKk2Bpl0zS82QGQZrjXwLMSpIkKrFkjJXgaRUQjZMQUFVOFFDTzBLOEZJRlVYNTZRNk9GRiQlQCN0PWcu",
} as const;
