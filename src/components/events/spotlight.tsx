import Link from "next/link";
import { currentSpotlight } from "@/config/spotlight";
import { shareLinks } from "@/config/social";
import { SocialIcon } from "../brand-icon";
import { Container } from "../ui";

const day = (iso: string) => {
  const d = new Date(`${iso}T12:00:00Z`);
  return {
    dd: d.toLocaleDateString("en-GB", { day: "numeric", timeZone: "Europe/London" }),
    mon: d.toLocaleDateString("en-GB", { month: "short", timeZone: "Europe/London" }),
    wd: d.toLocaleDateString("en-GB", { weekday: "long", timeZone: "Europe/London" }),
  };
};

/**
 * The spotlight band on What's on: a seminar or masterclass series shown as a
 * horizontal run of dated cards. `compact` shows the next four, for the home page.
 */
export function SeriesSpotlight({ compact = false }: { compact?: boolean }) {
  const s = currentSpotlight();
  if (!s) return null;
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "";
  const sessions = compact ? s.upcoming.filter((x) => !x.off).slice(0, 4) : s.upcoming;
  const next = s.upcoming.find((x) => !x.off)!;
  return (
    <section aria-labelledby="spot-h" className="bg-ink py-12 text-canvas">
      <Container wide>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-2xl">
            <p className="label text-jute">Spotlight · {s.host}</p>
            <h2 id="spot-h" className="font-display mt-2 text-4xl sm:text-5xl">{s.name}</h2>
            <p className="mt-3 text-lg text-canvas/80">{s.blurb}</p>
            <p className="mt-2 text-sm text-canvas/70">
              {s.when ?? "Weekly"}{s.venue ? `, ${s.venue}` : ""}. {s.upcoming.filter((x) => !x.off).length} sessions to come.
              {!s.when ? " Times and rooms to be confirmed." : ""}
            </p>
          </div>
          <a
            href={shareLinks("seminar", `${s.name}: ${next.title}${next.speaker ? `, with ${next.speaker}` : ""}`, `${site}/events#spot-h`).linkedin}
            target="_blank"
            rel="noopener"
            className="inline-flex min-h-11 items-center gap-2 rounded-full border-2 border-canvas px-4 font-semibold hover:bg-canvas hover:text-ink"
          >
            <SocialIcon network="linkedin" /> Share the series<span className="sr-only"> on LinkedIn (opens in a new tab)</span>
          </a>
        </div>
        <ol className="spot-track mt-8 flex snap-x gap-4 overflow-x-auto pb-4" tabIndex={0} aria-label={`${s.name} sessions`}>
          {sessions.map((x) => {
            const d = day(x.date);
            return (
              <li key={x.date} className={`flex w-72 shrink-0 snap-start flex-col rounded-lg p-5 ${x.off ? "border-2 border-dashed border-canvas/30" : "bg-canvas text-ink"}`}>
                <p className="flex items-baseline gap-2">
                  <span className="font-display tabular text-4xl">{d.dd}</span>
                  <span className="label">{d.mon}</span>
                  <span className={`ml-auto text-sm ${x.off ? "text-canvas/70" : "text-muted"}`}>{d.wd}</span>
                </p>
                {x.off ? (
                  <p className="mt-4 text-canvas/80">{x.title}. {x.off}.</p>
                ) : (
                  <>
                    <h3 className="font-wide mt-3 text-lg leading-snug">{x.title}</h3>
                    <p className="mt-auto pt-4 font-semibold">{x.speaker}</p>
                    {x.role ? <p className="text-sm text-muted">{x.role}</p> : null}
                    {x.alumni ? <p className="mt-2"><span className="rounded-full bg-jute px-2 py-0.5 text-xs font-semibold text-on-jute">Dundee alumni</span></p> : null}
                  </>
                )}
              </li>
            );
          })}
        </ol>
        {compact ? (
          <Link href="/events#spot-h" className="mt-2 inline-block font-semibold text-jute underline underline-offset-4">The full series</Link>
        ) : null}
      </Container>
    </section>
  );
}
