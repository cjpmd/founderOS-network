/**
 * Fictional events and stories shown only in preview mode (PREVIEW_MODE=true
 * with no database), so the public pages can be demonstrated. Not real people.
 */
import { site } from "@/config/site";

export const previewMode = (): boolean =>
  site.previewMode && !(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY);

import type { EventItem } from "./events";

export type PreviewEvent = EventItem;
const extra = { series: "", featured: false, image_key: "", external_url: "", registration_closes_at: null, recording_url: "" };

export const previewEvents: PreviewEvent[] = [
  {
    id: "00000000-0000-4000-8000-00000000e001",
    type: "matching_night",
    title: "Co-founder matching night: Dundee",
    description:
      "Meet students, staff and recent graduates from all three universities who want to start something. Short pitches from people looking for a co-founder, then structured conversations. Bring an idea or bring a skill.",
    starts_at: "2027-01-28T18:00:00Z",
    ends_at: "2027-01-28T20:30:00Z",
    venue: "Example Hall, Dundee (fictional venue)",
    capacity: 60,
    audiences: ["members"],
    ...extra,
  },
  {
    id: "00000000-0000-4000-8000-00000000e002",
    type: "workshop",
    title: "Workshop: protecting your idea without slowing down",
    description:
      "A practical hour on confidentiality, who owns what when students and staff build together, and when to talk to a lawyer. Run by an expert from a partner firm.",
    starts_at: "2027-02-11T13:00:00Z",
    ends_at: "2027-02-11T14:00:00Z",
    venue: "Online",
    capacity: null,
    audiences: ["members", "public"],
    ...extra,
  },
  {
    id: "00000000-0000-4000-8000-00000000e003",
    type: "founder_trek",
    title: "Founder trek: Edinburgh",
    description:
      "A day visiting angel groups and funds in Edinburgh with a small group of network founders. Founders apply; places are limited. No pitching for investment on the day: it's about learning how funders think.",
    starts_at: "2027-03-04T09:00:00Z",
    ends_at: "2027-03-04T17:00:00Z",
    venue: "Departs Dundee station (fictional)",
    capacity: 12,
    audiences: ["members"],
    ...extra,
  },
  {
    id: "00000000-0000-4000-8000-00000000e004",
    type: "showcase",
    title: "Spring showcase",
    description:
      "Network founders and students on credit-bearing placements show what they've built this semester. Open to everyone, including invited funder partners.",
    starts_at: "2027-04-22T17:30:00Z",
    ends_at: "2027-04-22T20:00:00Z",
    venue: "Example Gallery, Dundee (fictional venue)",
    capacity: 120,
    audiences: ["members", "public", "funders"],
    ...extra,
    featured: true,
  },
];

export type PreviewStory = {
  slug: string; title: string; type: string; youtube_id: string | null; summary: string;
  body: string; transcript: string; published_at: string;
};

export const previewStories: PreviewStory[] = [
  {
    slug: "tidewater-labs-first-customer",
    title: "Tidewater Labs: the first customer said no twice",
    type: "written",
    youtube_id: null,
    summary: "A fictional founder pair from two universities on finding each other at a matching night, and what it took to land a first customer.",
    body: `*This is a fictional example story for the website preview.*

Mira, a computing student, and Callum, a business graduate from another university, met at a network matching night. She had a prototype for tracking water quality on small fish farms. He had spent a summer working on one.

They ran a four-week trial sprint before deciding to work together. "It meant we could stop if it didn't work, without it being awkward," says Mira.

Their first customer said no twice. The third conversation, after an expert from a partner firm helped them rework their pricing, ended in a paid pilot.

**What they'd tell other founders**

- Talk to customers before you build more.
- Use the trial sprint: it's easier to commit after a month of working together.
- Ask for an expert early. An hour on pricing saved them weeks.`,
    transcript: "",
    published_at: "2026-11-20T10:00:00Z",
  },
  {
    slug: "placement-market-research",
    title: "A placement that counted twice",
    type: "written",
    youtube_id: null,
    summary: "A fictional business student earned module credit doing real market research for a network venture.",
    body: `*This is a fictional example story for the website preview.*

Priya needed a consultancy project for a 20-credit module. A network venture needed to know whether care homes would pay for its scheduling tool.

Her module leader approved the match, and all three signed a learning agreement covering hours, deliverables and who owns the work. Over eight weeks she interviewed 14 care home managers.

The founder gave feedback at the end. Her module leader did the marking. The venture changed its pricing because of her report.`,
    transcript: "",
    published_at: "2026-11-06T10:00:00Z",
  },
  {
    slug: "three-universities-one-team",
    title: "Three universities, one team",
    type: "written",
    youtube_id: null,
    summary: "How a fictional games studio found a designer, an engineer and a commercial lead on three different campuses.",
    body: `*This is a fictional example story for the website preview.*

The studio started with an engineer at one university. Through the roles board it found a designer at a second, and a commercial lead through an introduction at a third.

"None of us would have met otherwise," says the founder. "The network made it normal to look beyond your own campus."`,
    transcript: "",
    published_at: "2026-10-15T10:00:00Z",
  },
];
