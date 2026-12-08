import { eventTypeLabels } from "./format";

export type EventItem = {
  id: string;
  type: string;
  title: string;
  description: string;
  starts_at: string;
  ends_at: string | null;
  venue: string;
  capacity: number | null;
  audiences: string[];
  series: string;
  featured: boolean;
  image_key: string;
  external_url: string;
  registration_closes_at: string | null;
  recording_url: string;
};

export const EVENT_COLUMNS =
  "id, type, title, description, starts_at, ends_at, venue, capacity, audiences, series, featured, image_key, external_url, registration_closes_at, recording_url";

const tz = { timeZone: "Europe/London" } as const;

export function dateParts(iso: string) {
  const d = new Date(iso);
  return {
    day: d.toLocaleDateString("en-GB", { ...tz, day: "numeric" }),
    month: d.toLocaleDateString("en-GB", { ...tz, month: "short" }),
    weekday: d.toLocaleDateString("en-GB", { ...tz, weekday: "short" }),
    year: d.toLocaleDateString("en-GB", { ...tz, year: "numeric" }),
    time: d.toLocaleTimeString("en-GB", { ...tz, hour: "2-digit", minute: "2-digit" }),
  };
}

export function timeRange(e: Pick<EventItem, "starts_at" | "ends_at" | "type">) {
  const s = dateParts(e.starts_at);
  if (e.type === "competition") return `Deadline ${s.time}`;
  return e.ends_at ? `${s.time} to ${dateParts(e.ends_at).time}` : s.time;
}

export function audienceText(aud: string[]) {
  if (aud.includes("public")) return "Open to everyone";
  if (aud.includes("members") && aud.includes("funders")) return "Members and invited funders";
  if (aud.includes("funders")) return "Invited funder partners";
  return "Members";
}

export function kindLabel(e: Pick<EventItem, "type" | "series">) {
  return e.series || eventTypeLabels[e.type] || e.type;
}

/** Google and Outlook "add to calendar" links. */
export function calendarLinks(e: EventItem, url: string) {
  const end = e.ends_at ?? new Date(new Date(e.starts_at).getTime() + 60 * 60 * 1000).toISOString();
  const g = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const details = `${e.description}\n\n${url}`;
  return {
    google: `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(e.title)}&dates=${g(e.starts_at)}/${g(end)}&details=${encodeURIComponent(details)}&location=${encodeURIComponent(e.venue)}`,
    outlook: `https://outlook.office.com/calendar/0/deeplink/compose?subject=${encodeURIComponent(e.title)}&startdt=${encodeURIComponent(e.starts_at)}&enddt=${encodeURIComponent(end)}&body=${encodeURIComponent(details)}&location=${encodeURIComponent(e.venue)}`,
  };
}

/** True once the time has passed. */
export function hasPassed(iso: string | null): boolean {
  return !!iso && new Date(iso).getTime() < Date.now();
}
