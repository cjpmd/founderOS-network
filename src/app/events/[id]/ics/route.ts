import type { NextRequest } from "next/server";
import { site } from "@/config/site";
import { previewEvents, previewMode } from "@/lib/preview-data";
import { createPublicClient } from "@/lib/supabase/public";

const stamp = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
/** Escapes text for an iCalendar value and folds long lines. */
const text = (s: string) => s.replace(/\\/g, "\\\\").replace(/;/g, "\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
const fold = (line: string) => line.match(/.{1,73}/g)?.join("\r\n ") ?? line;

export async function GET(req: NextRequest, ctx: RouteContext<"/events/[id]/ics">) {
  const { id } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/.test(id)) return new Response("Not found", { status: 404 });
  const supabase = await createPublicClient();
  const { data: e } = supabase
    ? await supabase.from("events").select("id, title, description, starts_at, ends_at, venue").eq("id", id).maybeSingle()
    : { data: previewMode() ? previewEvents.find((x) => x.id === id) ?? null : null };
  if (!e) return new Response("Not found", { status: 404 });
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? req.nextUrl.origin;
  const end = e.ends_at ?? new Date(new Date(e.starts_at).getTime() + 2 * 3600_000).toISOString();
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    `PRODID:-//${text(site.name)}//Events//EN`,
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${e.id}@${new URL(origin).hostname}`,
    `DTSTAMP:${stamp(new Date().toISOString())}`,
    `DTSTART:${stamp(e.starts_at)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${text(e.title)}`,
    `DESCRIPTION:${text(e.description ?? "")}`,
    `LOCATION:${text(e.venue ?? "")}`,
    `URL:${new URL(`/events/${e.id}`, origin).toString()}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ].map(fold);
  return new Response(lines.join("\r\n") + "\r\n", {
    headers: {
      "content-type": "text/calendar; charset=utf-8",
      "content-disposition": `attachment; filename="event-${e.id.slice(0, 8)}.ics"`,
    },
  });
}
