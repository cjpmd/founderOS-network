import { dateParts } from "@/lib/events";

/** The site's signature: a jute-gold date block, large enough to read across a room. */
export function DateBlock({ iso, size = "md" }: { iso: string; size?: "sm" | "md" | "lg" }) {
  const p = dateParts(iso);
  const box = { sm: "w-16 py-1.5", md: "w-20 py-2", lg: "w-28 py-3" }[size];
  const num = { sm: "text-2xl", md: "text-4xl", lg: "text-6xl" }[size];
  return (
    <div className={`shrink-0 rounded-md bg-jute text-center text-estuary ${box}`} aria-hidden="true">
      <div className="text-xs font-semibold">{p.weekday}</div>
      <div className={`font-display tabular leading-none ${num}`}>{p.day}</div>
      <div className="font-wide text-sm">{p.month}</div>
    </div>
  );
}
