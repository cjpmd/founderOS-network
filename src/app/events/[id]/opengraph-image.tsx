import { ImageResponse } from "next/og";
import { site } from "@/config/site";
import { audienceText, dateParts, kindLabel, timeRange } from "@/lib/events";
import { findEvent } from "@/lib/public-data";

export const alt = "Event details";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** The picture LinkedIn and others show when someone shares an event. */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const e = await findEvent((await params).id);
  const d = e ? dateParts(e.starts_at) : null;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#13222c", color: "#fff", padding: 64, gap: 48, alignItems: "center" }}>
        {d ? (
          <div style={{ display: "flex", flexDirection: "column", alignItems: "center", background: "#e3b341", color: "#13222c", borderRadius: 16, padding: "24px 36px", minWidth: 220 }}>
            <div style={{ fontSize: 36, fontWeight: 600 }}>{d.weekday}</div>
            <div style={{ fontSize: 150, fontWeight: 800, lineHeight: 1 }}>{d.day}</div>
            <div style={{ fontSize: 44, fontWeight: 700 }}>{d.month}</div>
          </div>
        ) : null}
        <div style={{ display: "flex", flexDirection: "column", gap: 20, flex: 1 }}>
          <div style={{ fontSize: 30, color: "#e3b341", fontWeight: 600 }}>{e ? kindLabel(e) : "Events"}</div>
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05 }}>{e?.title ?? site.name}</div>
          {e ? <div style={{ fontSize: 30, color: "#cfdade" }}>{`${timeRange(e)}, ${e.venue}. ${audienceText(e.audiences)}.`}</div> : null}
          <div style={{ fontSize: 28, color: "#9fb4ba", marginTop: 12 }}>{site.name}</div>
        </div>
      </div>
    ),
    size,
  );
}
