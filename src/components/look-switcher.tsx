"use client";

import { usePathname } from "next/navigation";
import { looks, type Look } from "@/config/looks";

/** Lets people on the demo site try each look. */
export function LookSwitcher({ current }: { current: Look }) {
  const path = usePathname();
  return (
    <nav aria-label="Try a different look" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
      <span>Try a look:</span>
      {(Object.keys(looks) as Look[]).map((k) => (
        <a
          key={k}
          href={`/look/${k}?back=${encodeURIComponent(path)}`}
          title={looks[k].note}
          aria-current={k === current ? "true" : undefined}
          className={`rounded-full px-2.5 py-0.5 font-semibold ${k === current ? "bg-canvas text-ink" : "underline underline-offset-2 hover:bg-white/15"}`}
        >
          {looks[k].name}
        </a>
      ))}
    </nav>
  );
}
