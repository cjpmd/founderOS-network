"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { Perk } from "@/config/perks";

export function PerkLogo({ p, className = "size-14" }: { p: Pick<Perk, "icon" | "mark">; className?: string }) {
  if (p.icon) {
    return (
      <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false" className={className} fill="currentColor">
        <path d={p.icon} />
      </svg>
    );
  }
  return <span aria-hidden="true" className="font-wide text-4xl lowercase leading-none tracking-tight">{p.mark}</span>;
}

const INTERVAL = 6000;
const QUERY = "(prefers-reduced-motion: reduce)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia(QUERY);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

/**
 * A rotating band of perks. Moves on by itself every six seconds unless the
 * visitor prefers reduced motion, hovers, focuses inside it or presses pause
 * (WCAG 2.2.2). Previous and next buttons, dots and swiping all work too.
 */
export function PerksCarousel({ perks, label = "Free tools and credits" }: { perks: Perk[]; label?: string }) {
  const [i, setI] = useState(0);
  const reduced = useSyncExternalStore(subscribe, () => window.matchMedia(QUERY).matches, () => true);
  const [choice, setChoice] = useState<boolean | null>(null);
  const playing = choice ?? !reduced;
  const [held, setHeld] = useState(false);
  const touch = useRef<number | null>(null);
  const n = perks.length;
  const go = useCallback((to: number) => setI(((to % n) + n) % n), [n]);

  useEffect(() => {
    if (!playing || held) return;
    const t = setTimeout(() => go(i + 1), INTERVAL);
    return () => clearTimeout(t);
  }, [i, playing, held, go]);

  return (
    <section
      aria-roledescription="carousel"
      aria-label={label}
      className="relative overflow-hidden rounded-lg border-2 border-ink bg-ink text-canvas"
      onMouseEnter={() => setHeld(true)}
      onMouseLeave={() => setHeld(false)}
      onFocus={() => setHeld(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setHeld(false); }}
      onTouchStart={(e) => { touch.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touch.current == null) return;
        const dx = e.changedTouches[0].clientX - touch.current;
        if (Math.abs(dx) > 40) go(i + (dx < 0 ? 1 : -1));
        touch.current = null;
      }}
    >
      <div className="flex transition-transform duration-500 ease-out motion-reduce:transition-none" style={{ transform: `translateX(-${i * 100}%)` }}>
        {perks.map((p, k) => (
          <div
            key={p.id}
            role="group"
            aria-roledescription="slide"
            aria-label={`${k + 1} of ${n}: ${p.name}`}
            aria-hidden={k !== i}
            inert={k !== i}
            className="grid w-full shrink-0 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]"
          >
            <div className="flex min-h-40 items-center justify-center p-8 text-white md:min-h-72" style={{ backgroundColor: p.color }}>
              <PerkLogo p={p} className="size-20 md:size-28" />
            </div>
            <div className="flex flex-col justify-center gap-3 p-6 sm:p-8">
              <p className="label text-jute">{p.for === "students" ? "Free for students" : "Free for startups"}</p>
              <h3 className="font-display text-3xl sm:text-4xl">{p.value}</h3>
              <p className="font-wide text-lg">{p.name}</p>
              <p className="max-w-xl text-canvas/80">{p.detail}</p>
              <p className="mt-2">
                <a href={p.url} rel="noopener" target="_blank" className="inline-flex min-h-11 items-center rounded-full bg-jute px-5 font-semibold text-on-jute hover:bg-white">
                  Claim it<span className="sr-only">: {p.name} (opens in a new tab)</span>
                </a>
              </p>
            </div>
          </div>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-canvas/20 px-5 py-3">
        <button type="button" onClick={() => setChoice(!playing)} className="inline-flex min-h-10 items-center rounded-full border-2 border-canvas/60 px-3 text-sm font-semibold hover:bg-canvas hover:text-ink">
          {playing ? "Pause" : "Play"}<span className="sr-only"> the rotation</span>
        </button>
        <button type="button" onClick={() => go(i - 1)} className="inline-flex size-10 items-center justify-center rounded-full border-2 border-canvas/60 hover:bg-canvas hover:text-ink">
          <span aria-hidden="true">←</span><span className="sr-only">Previous</span>
        </button>
        <button type="button" onClick={() => go(i + 1)} className="inline-flex size-10 items-center justify-center rounded-full border-2 border-canvas/60 hover:bg-canvas hover:text-ink">
          <span aria-hidden="true">→</span><span className="sr-only">Next</span>
        </button>
        <ul className="ml-auto flex flex-wrap gap-0.5">
          {perks.map((p, k) => (
            <li key={p.id}>
              <button
                type="button"
                onClick={() => go(k)}
                aria-current={k === i ? "true" : undefined}
                className="group flex h-6 min-w-6 items-center justify-center"
              >
                <span aria-hidden="true" className={`block h-2.5 rounded-full transition-all ${k === i ? "w-7 bg-jute" : "w-2.5 bg-canvas/40 group-hover:bg-canvas"}`} />
                <span className="sr-only">Show {p.name}</span>
              </button>
            </li>
          ))}
        </ul>
        <p className="sr-only" aria-live={playing && !held ? "off" : "polite"}>Showing {i + 1} of {n}: {perks[i].name}</p>
      </div>
    </section>
  );
}
