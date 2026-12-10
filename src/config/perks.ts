/**
 * Free tools and credits for students and founders: the big tech companies'
 * education and startup programmes. Checked December 2026 against each
 * programme's own page. Offers change often, so every card links to the source.
 */
import {
  siAtlassian, siAutodesk, siCloudflare, siFigma, siGithub, siGooglecloud, siHubspot, siJetbrains, siMiro, siMongodb, siNotion,
} from "simple-icons";

export type Perk = {
  id: string;
  name: string;
  /** The headline benefit, a few words. */
  value: string;
  detail: string;
  for: "students" | "startups";
  url: string;
  /** Brand colour for the logo panel. */
  color: string;
  /** SVG path (24×24) of the logo, from simple-icons (CC0). Otherwise `mark` is shown. */
  icon?: string;
  mark?: string;
  featured?: boolean;
};

export const perks: Perk[] = [
  {
    id: "github", name: "GitHub Student Developer Pack", value: "80+ developer tools, free",
    detail: "GitHub Pro, Codespaces and offers from partners like JetBrains, Heroku and MongoDB. Verify with your university email.",
    for: "students", url: "https://education.github.com/pack", color: "#181717", icon: siGithub.path, featured: true,
  },
  {
    id: "heroku", name: "Heroku for GitHub Students", value: "$13 a month in hosting credit",
    detail: "Platform credit for apps and databases through the GitHub pack: up to $312 over two years.",
    for: "students", url: "https://www.heroku.com/github-students", color: "#430098", mark: "H", featured: true,
  },
  {
    id: "azure-students", name: "Azure for Students", value: "Free Azure credit, no credit card",
    detail: "Sign up with your university email and renew every year you study, plus a long list of always-free services.",
    for: "students", url: "https://azure.microsoft.com/free/students/", color: "#0078D4", mark: "Az", featured: true,
  },
  {
    id: "jetbrains", name: "JetBrains for students", value: "Every JetBrains IDE, free",
    detail: "IntelliJ IDEA, PyCharm, WebStorm and the rest, renewed for free for as long as you're a student.",
    for: "students", url: "https://www.jetbrains.com/student/", color: "#000000", icon: siJetbrains.path, featured: true,
  },
  {
    id: "figma", name: "Figma for Education", value: "Figma and FigJam, free",
    detail: "Design, prototype and run workshops on a free education plan once you verify as a student.",
    for: "students", url: "https://www.figma.com/education/", color: "#F24E1E", icon: siFigma.path, featured: true,
  },
  {
    id: "notion", name: "Notion for Education", value: "Notion Plus, free for students",
    detail: "Notes, docs and project boards for your team. Sign up with your university email.",
    for: "students", url: "https://www.notion.com/product/notion-for-education", color: "#000000", icon: siNotion.path,
  },
  {
    id: "miro", name: "Miro for Education", value: "A free education plan",
    detail: "Online whiteboards for brainstorming, journey maps and planning with your co-founders.",
    for: "students", url: "https://miro.com/education/", color: "#050038", icon: siMiro.path,
  },
  {
    id: "autodesk", name: "Autodesk Education", value: "Autodesk software free for a year",
    detail: "Fusion, AutoCAD, Maya and more for hardware, product and games projects, renewable while you study.",
    for: "students", url: "https://www.autodesk.com/education/edu-software/overview", color: "#000000", icon: siAutodesk.path,
  },
  {
    id: "ms-startups", name: "Microsoft for Startups", value: "Azure credits, no investor needed",
    detail: "Credits unlock in stages as you build, with developer tools and technical guidance along the way.",
    for: "startups", url: "https://www.microsoft.com/en-us/startups", color: "#0078D4", mark: "MS", featured: true,
  },
  {
    id: "google-cloud", name: "Google for Startups Cloud", value: "Up to $200k in cloud credits",
    detail: "Google Cloud and Firebase credits over two years, with more for AI-first startups.",
    for: "startups", url: "https://cloud.google.com/startup", color: "#4285F4", icon: siGooglecloud.path, featured: true,
  },
  {
    id: "aws", name: "AWS Activate", value: "From $1,000 in AWS credits",
    detail: "Self-funded startups can apply directly. Larger packages come through an accelerator or investor.",
    for: "startups", url: "https://aws.amazon.com/startups/credits", color: "#232F3E", mark: "aws", featured: true,
  },
  {
    id: "cloudflare", name: "Cloudflare for Startups", value: "$10k credits, no funding needed",
    detail: "Hosting, storage and security on Cloudflare's network. Higher tiers for funded startups.",
    for: "startups", url: "https://www.cloudflare.com/forstartups/", color: "#F38020", icon: siCloudflare.path, featured: true,
  },
  {
    id: "hubspot", name: "HubSpot for Startups", value: "Discounted CRM and partner offers",
    detail: "A cheaper start on HubSpot's sales and marketing tools, plus ad credits and discounts from partners.",
    for: "startups", url: "https://www.hubspot.com/startups", color: "#FF7A59", icon: siHubspot.path, featured: true,
  },
  {
    id: "atlassian", name: "Atlassian for Startups", value: "Jira, Confluence and more for a year",
    detail: "Free Atlassian cloud tools for eligible early-stage startups.",
    for: "startups", url: "https://www.atlassian.com/software/startups", color: "#0052CC", icon: siAtlassian.path,
  },
  {
    id: "mongodb", name: "MongoDB for Startups", value: "Atlas credits and expert help",
    detail: "Database credits, technical advice and training for early-stage startups.",
    for: "startups", url: "https://www.mongodb.com/solutions/startups", color: "#47A248", icon: siMongodb.path,
  },
];

export const perkGroups = [
  { id: "students", title: "Free for students", intro: "Sign up with your university email. Most last as long as you study." },
  { id: "startups", title: "Free for startups", intro: "Credits and discounts for early-stage companies. Most don't need investment first." },
] as const;
