import Link from "next/link";
import type { Photo as PhotoT } from "@/config/photos";
import { Photo } from "./photo";

/**
 * A large clickable block: a photo or a flat colour, a small label top left
 * and the title bottom left. Used for the front door on the home page.
 */
export function Tile({
  href,
  label,
  title,
  byline,
  photo,
  tone = "ink",
}: {
  href: string;
  label: string;
  title: string;
  byline?: string;
  photo?: PhotoT;
  tone?: "ink" | "accent" | "jute" | "sky";
}) {
  const tones = {
    ink: "bg-ink text-white",
    accent: "bg-accent text-white",
    jute: "bg-jute text-on-jute",
    sky: "bg-[#1b6a99] text-white",
  };
  const dark = tone !== "jute" || Boolean(photo);
  return (
    <div className="border-b border-rule pb-5">
      <Link href={href} className={`group relative flex aspect-[4/3] flex-col justify-between overflow-hidden p-5 sm:p-6 ${photo ? "bg-ink text-white" : tones[tone]}`}>
        {photo ? (
          <>
            <Photo photo={photo} credit={false} width={1000} sizes="(min-width: 768px) 50vw, 100vw" className="!absolute inset-0 h-full w-full !bg-ink transition-transform duration-500 group-hover:scale-[1.02] motion-reduce:transition-none" />
            <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-black/30" />
          </>
        ) : null}
        <span className="label relative flex items-center gap-2 text-[0.75rem]">
          <span aria-hidden="true" className={`size-2.5 rounded-full ${dark ? "bg-white" : "bg-on-jute"}`} />
          {label}
        </span>
        <span className="relative">
          <span className="font-wide block max-w-[22ch] text-[clamp(1.5rem,2.6vw,2.15rem)] leading-[1.12] group-hover:underline group-hover:decoration-2 group-hover:underline-offset-4">
            {title}
          </span>
          {byline ? <span className="mt-2 block text-[0.95rem] opacity-90">{byline}</span> : null}
        </span>
      </Link>
    </div>
  );
}
