/**
 * Site-wide settings. The network's name lives here and only here,
 * so renaming the network is a one-line change.
 */
export const site = {
  name: "fndr",
  /** Shown under the wordmark and in page titles. */
  subtitle: "Tayside Founder Network",
  shortName: "fndr",
  tagline: "Find co-founders, real projects and the right expert, across Tayside's universities.",
  contactEmail: "hello@network.example",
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
  { href: "/co-founders", label: "Co-founders" },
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
  email: "entrepreneurship@dundee.ac.uk",
  /** The CfE's Microsoft Form: "Centre for Entrepreneurship: tell us about your idea". */
  contactFormUrl:
    "https://forms.cloud.microsoft/Pages/ResponsePage.aspx?id=OTEyrjoJKk2Bpl0zS82QGQZrjXwLMSpIkKrFkjJXgaRUQjZMQUFVOFFDTzBLOEZJRlVYNTZRNk9GRiQlQCN0PWcu",
} as const;
