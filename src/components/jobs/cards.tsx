import Link from "next/link";
import { briefTypeLabels, payLabels, roleTypeLabels } from "@/lib/format";
import type { PublicBrief, PublicRole } from "@/lib/public-data";

/** A venture's mark: its initials in a square, standing in for a logo. */
export function VentureMark({ name, size = "md" }: { name: string; size?: "md" | "lg" }) {
  const initials = name.replace(/\(demo\)/i, "").trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  const box = size === "lg" ? "size-16 text-2xl" : "size-12 text-lg";
  return (
    <div aria-hidden="true" className={`font-display grid shrink-0 place-items-center rounded-md bg-accent text-white ${box}`}>
      {initials}
    </div>
  );
}

export function Tag({ children, strong = false }: { children: React.ReactNode; strong?: boolean }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-sm font-medium ${strong ? "bg-ink text-canvas" : "bg-mist text-ink"}`}>
      {children}
    </span>
  );
}

const fmt = (d: string) => new Date(d).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Europe/London" });

export function RoleCard({ r }: { r: PublicRole }) {
  return (
    <article className="group relative flex gap-4 rounded-lg border-2 border-line bg-surface p-5 hover:border-ink">
      <VentureMark name={r.venture_name} />
      <div className="min-w-0 flex-1">
        <h3 className="font-wide text-lg leading-snug">
          <Link href={`/roles/${r.id}`} className="after:absolute after:inset-0 hover:underline hover:underline-offset-4">{r.title}</Link>
        </h3>
        <p className="text-[0.95rem] text-muted">
          {r.venture_name}{r.university ? `, ${r.university}` : ""}
        </p>
        <p className="mt-1 line-clamp-2 text-[0.95rem]">{r.venture_one_liner}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Tag strong>{roleTypeLabels[r.type] ?? r.type}</Tag>
          <Tag>{payLabels[r.pay] ?? r.pay}</Tag>
          {r.commitment ? <Tag>{r.commitment}</Tag> : null}
        </div>
      </div>
      <p className="hidden shrink-0 text-sm text-muted sm:block">{r.closes_on ? `Closes ${fmt(r.closes_on)}` : `Posted ${fmt(r.created_at)}`}</p>
    </article>
  );
}

export function BriefCard({ b }: { b: PublicBrief }) {
  return (
    <article className="group relative flex gap-4 rounded-lg border-2 border-line bg-surface p-5 hover:border-ink">
      <VentureMark name={b.venture_name} />
      <div className="min-w-0 flex-1">
        <h3 className="font-wide text-lg leading-snug">
          <Link href={`/projects/briefs/${b.id}`} className="after:absolute after:inset-0 hover:underline hover:underline-offset-4">{b.title}</Link>
        </h3>
        <p className="text-[0.95rem] text-muted">{b.venture_name}{b.university ? `, ${b.university}` : ""}</p>
        <p className="mt-1 line-clamp-2 text-[0.95rem]">{b.problem}</p>
        <div className="mt-3 flex flex-wrap gap-1.5">
          <Tag strong>{briefTypeLabels[b.brief_type] ?? b.brief_type}</Tag>
          <Tag>{b.hours} hours</Tag>
          <Tag>{fmt(b.window_start)} to {fmt(b.window_end)}</Tag>
        </div>
      </div>
    </article>
  );
}
