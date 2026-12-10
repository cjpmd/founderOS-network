import { shareLinks, tagHint, type ShareKind } from "@/config/social";
import { SocialIcon } from "./brand-icon";
import { CopyButton } from "./copy-button";

const btn =
  "inline-flex size-11 items-center justify-center rounded-full border-2 border-ink text-ink hover:bg-ink hover:text-canvas";

/** Share links for any page: LinkedIn first, with a reminder to tag the University. */
export function ShareBar({ url, title, kind, className = "", hint = true }: { url: string; title: string; kind: ShareKind; className?: string; hint?: boolean }) {
  const l = shareLinks(kind, title, url);
  const items: [string, string, string][] = [
    ["linkedin", "LinkedIn", l.linkedin],
    ["x", "X", l.x],
    ["facebook", "Facebook", l.facebook],
    ["whatsapp", "WhatsApp", l.whatsapp],
    ["email", "Email", l.email],
  ];
  return (
    <div className={className}>
      <p className="label text-sm">Share</p>
      <ul className="mt-2 flex flex-wrap items-center gap-2">
        {items.map(([k, label, href]) => (
          <li key={k}>
            <a href={href} target={k === "email" ? undefined : "_blank"} rel="noopener" className={btn} title={`Share on ${label}`}>
              <SocialIcon network={k} />
              <span className="sr-only">Share on {label}{k === "email" ? "" : " (opens in a new tab)"}</span>
            </a>
          </li>
        ))}
        <li><CopyButton text={url} label="Copy link" /></li>
      </ul>
      {hint ? <p className="mt-2 text-sm text-muted">{tagHint}</p> : null}
    </div>
  );
}
