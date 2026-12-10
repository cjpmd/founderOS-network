/**
 * Social media. Our own channels appear only once a URL is set here (create the
 * accounts first: see HANDOFF). Partner channels are the universities' official
 * pages, so members can follow them and tag them when they share.
 */
export type Channel = { network: "linkedin" | "instagram" | "x" | "youtube" | "tiktok" | "bluesky"; label: string; url: string };

export const ownChannels: Channel[] = [
  { network: "linkedin", label: "co-fndr on LinkedIn", url: process.env.NEXT_PUBLIC_SOCIAL_LINKEDIN ?? "" },
  { network: "instagram", label: "co-fndr on Instagram", url: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM ?? "" },
  { network: "youtube", label: "Founder stories on YouTube", url: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE ?? "" },
  { network: "tiktok", label: "co-fndr on TikTok", url: process.env.NEXT_PUBLIC_SOCIAL_TIKTOK ?? "" },
].filter((c): c is Channel => !!c.url);

export const partnerChannels: { name: string; tag: string; channels: Channel[] }[] = [
  {
    name: "University of Dundee",
    tag: "University of Dundee",
    channels: [
      { network: "linkedin", label: "University of Dundee on LinkedIn", url: "https://www.linkedin.com/school/university-of-dundee/" },
      { network: "instagram", label: "University of Dundee on Instagram", url: "https://www.instagram.com/dundeeuni/" },
    ],
  },
  {
    name: "Abertay University",
    tag: "Abertay University",
    channels: [{ network: "linkedin", label: "Abertay University on LinkedIn", url: "https://www.linkedin.com/school/abertay-university/" }],
  },
  {
    name: "University of St Andrews",
    tag: "University of St Andrews",
    channels: [{ network: "linkedin", label: "University of St Andrews on LinkedIn", url: "https://www.linkedin.com/school/university-of-st-andrews/" }],
  },
];

/** Hashtags added to every pre-written post. */
export const hashtags = ["#cofndr", "#DundeeEntrepreneurs", "#Tayside"];

/** Who to tag when sharing. LinkedIn doesn't accept tags in a pre-filled post, so we remind people. */
export const tagHint = "Tag University of Dundee when you post so the University can share it too.";

export type ShareKind = "event" | "brief" | "role" | "story" | "seminar";

const lead: Record<ShareKind, string> = {
  event: "Come along:",
  brief: "Students, earn credit on a real startup brief:",
  role: "A Tayside venture is hiring:",
  story: "Worth a read:",
  seminar: "On at the University of Dundee School of Business:",
};

export function postText(kind: ShareKind, title: string, url: string) {
  return `${lead[kind]} ${title}\n\n${url}\n\n${hashtags.join(" ")}`;
}

export function shareLinks(kind: ShareKind, title: string, url: string) {
  const text = postText(kind, title, url);
  const e = encodeURIComponent;
  return {
    linkedin: `https://www.linkedin.com/feed/?shareActive=true&text=${e(text)}`,
    x: `https://x.com/intent/post?text=${e(`${lead[kind]} ${title}`)}&url=${e(url)}&hashtags=${e(hashtags.map((h) => h.slice(1)).join(","))}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${e(url)}`,
    whatsapp: `https://wa.me/?text=${e(`${title} ${url}`)}`,
    email: `mailto:?subject=${e(title)}&body=${e(`${title}\n${url}`)}`,
  };
}
