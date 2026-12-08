/**
 * Photos used on the site. All are free to use under the Unsplash licence
 * (https://unsplash.com/license). We credit each one where it appears.
 * To use your own photos, add them here with a key and change the key on the event or page.
 */
export type Photo = { src: string; alt: string; by: string; page: string };

const u = (id: string) => `https://images.unsplash.com/${id}?auto=format&fit=crop&q=70`;

export const photos = {
  discovery: {
    src: u("photo-1636363513147-9e2bcb9e59c4"),
    alt: "RRS Discovery moored beside the V&A Dundee on the waterfront",
    by: "Thomas Mills",
    page: "https://unsplash.com/photos/a-large-boat-sitting-next-to-a-tall-building-IRgrKR8NYQU",
  },
  waterfront: {
    src: u("photo-1681166583590-922a0f399df8"),
    alt: "Dundee and the River Tay seen across the water",
    by: "Tobias Patrick Wolf",
    page: "https://unsplash.com/photos/a-view-of-a-city-and-a-body-of-water-ykNwNkG-CnM",
  },
  "va-dundee": {
    src: u("photo-1582048130803-e159cd51a988"),
    alt: "The V&A Dundee building under a cloudy sky",
    by: "Zack Davidson",
    page: "https://unsplash.com/photos/brown-and-white-concrete-building-under-white-clouds-during-daytime-Nq1n-UJmBRs",
  },
  "tay-bridge": {
    src: u("photo-1612692672623-3dbf54efd48c"),
    alt: "The Tay Rail Bridge at sunset",
    by: "Steve Gilruth",
    page: "https://unsplash.com/photos/gray-metal-frame-on-body-of-water-during-sunset--OyQ-dH8D6g",
  },
  "bridge-dusk": {
    src: u("photo-1603463649557-a07ffebfea55"),
    alt: "A bridge over the Tay in silhouette at dusk",
    by: "David Ross",
    page: "https://unsplash.com/photos/silhouette-of-bridge-during-sunset-A9LCreEUO2U",
  },
  talk: {
    src: u("photo-1556761175-5973dc0f32e7"),
    alt: "A man talking to a small group around a table",
    by: "Austin Distel",
    page: "https://unsplash.com/photos/man-standing-in-front-of-group-of-men-rxpThOwuVgE",
  },
  laptops: {
    src: u("photo-1563461660947-507ef49e9c47"),
    alt: "People working on laptops in a busy room",
    by: "Product School",
    page: "https://unsplash.com/photos/people-sitting-and-using-laptops-XZkk5xT8Xrk",
  },
  podium: {
    src: u("photo-1576085898323-218337e3e43c"),
    alt: "A woman speaking at a podium to an audience in a brick-walled room",
    by: "charlesdeluvio",
    page: "https://unsplash.com/photos/woman-speaking-at-brick-walled-conference-wn7dOzUh3Rs",
  },
  presenting: {
    src: u("photo-1591115765373-5207764f72e7"),
    alt: "A man presenting to a group in an office with brick walls",
    by: "Matthew Osborn",
    page: "https://unsplash.com/photos/man-presenting-in-office-workspace-wMRIcT86SWU",
  },
  audience: {
    src: u("photo-1515168833906-d2a3b82b302a"),
    alt: "An audience seated in rows at an event",
    by: "Antenna",
    page: "https://unsplash.com/photos/people-sitting-on-chair-ohNCIiKVT1g",
  },
  table: {
    src: u("photo-1632835256962-9dfcda020a88"),
    alt: "A group talking around a wooden table",
    by: "Redmind Studio",
    page: "https://unsplash.com/photos/a-group-of-people-sitting-around-a-wooden-table-GqdR5i8jjaU",
  },
  team: {
    src: u("photo-1522071820081-009f0129c71c"),
    alt: "A young team working together around a table of laptops",
    by: "Annie Spratt",
    page: "https://unsplash.com/photos/group-of-people-using-laptop-computer-QckxruozjRg",
  },
  stickies: {
    src: u("photo-1623652554515-91c833e3080e"),
    alt: "A hand holding yellow sticky notes during a workshop",
    by: "FORTYTWO",
    page: "https://unsplash.com/photos/person-holding-yellow-sticky-notes-MDu-53qRVr4",
  },
  whiteboard: {
    src: u("photo-1598520106830-8c45c2035460"),
    alt: "Someone drawing diagrams on a glass whiteboard",
    by: "Kvalifik",
    page: "https://unsplash.com/photos/person-writing-on-glass-whiteboard-with-diagrams-5Q07sS54D0Q",
  },
  corkboard: {
    src: u("photo-1542626991-cbc4e32524cc"),
    alt: "Sticky notes arranged on a corkboard",
    by: "Jo Szczepanska",
    page: "https://unsplash.com/photos/sticky-notes-on-corkboard-5aiRb5f464A",
  },
} satisfies Record<string, Photo>;

export type PhotoKey = keyof typeof photos;

/** The photo for each type of event when the event doesn't set its own. */
export const eventTypePhoto: Record<string, PhotoKey> = {
  matching_night: "laptops",
  founder_trek: "tay-bridge",
  showcase: "podium",
  workshop: "whiteboard",
  open_session: "stickies",
  idea_surgery: "corkboard",
  masterclass: "presenting",
  breakfast: "table",
  demo_day: "audience",
  competition: "talk",
  innovation_forum: "va-dundee",
};

export function eventPhoto(type: string, key?: string | null): Photo {
  const k = (key && key in photos ? key : eventTypePhoto[type] ?? "waterfront") as PhotoKey;
  return photos[k];
}
