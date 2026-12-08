import Link from "next/link";
import { audienceText, dateParts, kindLabel, timeRange, type EventItem } from "@/lib/events";
import { DateBlock } from "./date-block";

/** One event in a list: date first, then what it is. */
export function EventRow({ e, placesLeft, past = false }: { e: EventItem; placesLeft?: number | null; past?: boolean }) {
  const d = dateParts(e.starts_at);
  return (
    <article className="flex gap-5 border-t border-line py-5 first:border-t-0">
      <DateBlock iso={e.starts_at} />
      <div className="min-w-0">
        <p className="text-sm font-semibold text-accent">{kindLabel(e)}</p>
        <h3 className="font-wide mt-0.5 text-lg leading-snug sm:text-xl">
          <Link href={`/events/${e.id}`} className="hover:underline hover:underline-offset-4">
            {e.title}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted">
          <span className="sr-only">{d.weekday} {d.day} {d.month} {d.year}, </span>
          {timeRange(e)}, {e.venue || "Venue to be confirmed"}
        </p>
        <p className="mt-1 text-sm">
          {audienceText(e.audiences)}
          {!past && placesLeft != null ? (
            <span className={placesLeft <= 10 ? "font-semibold text-danger" : ""}>
              {placesLeft === 0 ? ", full: join the waiting list" : `, ${placesLeft} place${placesLeft === 1 ? "" : "s"} left`}
            </span>
          ) : null}
          {past && e.recording_url ? ", recording available to members" : null}
        </p>
      </div>
    </article>
  );
}
