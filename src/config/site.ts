/**
 * Site-wide settings. The network's name lives here and only here,
 * so renaming the network is a one-line change.
 */
export const site = {
  name: "Tayside Founder Network",
  shortName: "TFN",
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
  { href: "/how-it-works", label: "How it works" },
  { href: "/co-founders", label: "Co-founders" },
  { href: "/projects", label: "Projects for credit" },
  { href: "/experts", label: "Experts" },
  { href: "/events", label: "Events" },
  { href: "/stories", label: "Stories" },
] as const;
