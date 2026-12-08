import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import type { Photo as PhotoT } from "@/config/photos";
import { Photo } from "./photo";
import { Container } from "./ui";

export type HeroTone = "estuary" | "accent" | "ink" | "sky";

const tones: Record<HeroTone, string> = {
  estuary: "bg-estuary",
  accent: "bg-accent",
  ink: "bg-ink",
  sky: "bg-[#1b6a99]",
};

/**
 * The coloured band at the top of every page except the home page. On wide
 * screens every band is the same height (29.5rem), so keep intros to two or
 * three short lines:
 * a big headline, a line of intro, buttons, and a photo on the right.
 */
export function PageHero({
  title,
  intro,
  tone = "estuary",
  photo,
  actions,
  above,
  children,
  size = "lg",
}: {
  title: ReactNode;
  intro?: ReactNode;
  tone?: HeroTone;
  photo?: PhotoT | null;
  actions?: ReactNode;
  /** A small line above the headline, such as a link back to a list. */
  above?: ReactNode;
  /** Anything else under the intro (tags, key facts). */
  children?: ReactNode;
  /** md for detail pages with long titles. */
  size?: "lg" | "md";
}) {
  const h = size === "lg" ? "text-[clamp(2.5rem,5.4vw,4.25rem)]" : "text-[clamp(2.1rem,4.6vw,3.5rem)]";
  return (
    <section className={`-mt-10 border-b-2 border-ink text-white ${tones[tone]}`}>
      <Container wide className={`grid content-center gap-10 py-14 lg:min-h-[29.5rem] ${photo ? "lg:grid-cols-[1.2fr_1fr] lg:items-center" : ""}`}>
        <div className="min-w-0">
          {above ? <div className="mb-5 text-white/90">{above}</div> : null}
          <h1 className={`font-display max-w-4xl ${h}`}>{title}</h1>
          {intro ? <div className="mt-5 max-w-2xl text-xl text-white/90">{intro}</div> : null}
          {children}
          {actions ? <div className="mt-8 flex flex-wrap gap-3">{actions}</div> : null}
        </div>
        {photo ? <Photo photo={photo} priority sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/3] rounded-lg" /> : null}
      </Container>
    </section>
  );
}

/** Buttons for use inside a PageHero. */
export function HeroLink({ variant = "primary", className = "", ...props }: ComponentProps<typeof Link> & { variant?: "primary" | "secondary" }) {
  const v =
    variant === "primary"
      ? "bg-jute text-on-jute hover:bg-white"
      : "border-2 border-white hover:bg-white hover:text-on-jute";
  return <Link className={`inline-flex min-h-11 items-center rounded-full px-5 font-semibold ${v} ${className}`} {...props} />;
}

/** Same look as HeroLink, for plain links (external sites, feeds, mailto). */
export function HeroA({ variant = "primary", className = "", ...props }: ComponentProps<"a"> & { variant?: "primary" | "secondary" }) {
  const v =
    variant === "primary"
      ? "bg-jute text-on-jute hover:bg-white"
      : "border-2 border-white hover:bg-white hover:text-on-jute";
  return <a className={`inline-flex min-h-11 items-center rounded-full px-5 font-semibold ${v} ${className}`} {...props} />;
}
