import type { Course } from "@/config/courses";
import { briefTypeLabels } from "@/lib/format";

/** One course for credit, with a link to its page on the university's site. */
export function CourseCard({ c, note }: { c: Course; note?: string }) {
  return (
    <article className="flex flex-col rounded-lg border-2 border-ink bg-surface p-5">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-wide tabular text-sm text-accent">{c.code}</p>
        <p className="tabular rounded-full bg-ink px-2.5 py-0.5 text-xs font-semibold text-canvas">{c.credits} credits</p>
      </div>
      <h3 className="font-wide mt-1 text-lg leading-snug">{c.title}</h3>
      <p className="mt-1 text-sm text-muted">{c.level} · {c.semester}</p>
      <p className="mt-3 text-[0.95rem]">{c.summary}</p>
      <dl className="mt-3 space-y-2 border-t border-line pt-3 text-[0.95rem]">
        <div>
          <dt className="label text-xs text-muted">Assessed by</dt>
          <dd>{c.assessment}</dd>
        </div>
        <div>
          <dt className="label text-xs text-muted">{note ? "With this brief" : "With a venture brief"}</dt>
          <dd>{note ?? c.howBriefHelps}</dd>
        </div>
        {!note ? (
          <div>
            <dt className="label text-xs text-muted">Good for</dt>
            <dd>{c.fits.map((f) => briefTypeLabels[f] ?? f).join(", ")}</dd>
          </div>
        ) : null}
      </dl>
      <a href={c.url} rel="noopener" className="mt-auto pt-4 text-sm font-semibold text-accent underline underline-offset-4">
        Course page on dundee.ac.uk<span className="sr-only">: {c.title} (external site)</span>
      </a>
    </article>
  );
}
