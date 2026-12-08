import Link from "next/link";
import { nav, site } from "@/config/site";
import { Container } from "./ui";

export function PreviewBanner() {
  if (site.demoMode) {
    return (
      <div role="note" className="bg-ink px-4 py-2 text-center text-sm text-canvas">
        Demo site: every person, venture and event here is fictional.{" "}
        <Link href="/demo" className="font-semibold underline">Sign in as a founder, student, module leader and more</Link>
      </div>
    );
  }
  if (!site.previewMode) return null;
  return (
    <div role="note" className="bg-ink px-4 py-2 text-center text-sm text-canvas">
      Preview of the website. Sign-up and the members area aren&apos;t open yet, and the events and stories are fictional examples.
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b border-line bg-surface">
      <Container className="flex flex-wrap items-center justify-between gap-4 py-4">
        <Link href="/" className="text-lg font-semibold tracking-tight">
          {site.name}
        </Link>
        <nav aria-label="Main">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="text-muted hover:text-ink">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/app" className="font-semibold text-accent">
                Members
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t border-line bg-surface">
      <Container className="grid gap-6 py-10 text-sm text-muted sm:grid-cols-3">
        <div>
          <p className="font-semibold text-ink">{site.name}</p>
          <p className="mt-2">
            A network of universities, founders, experts and funders. We don&apos;t list ventures seeking
            investment.
          </p>
        </div>
        <ul className="space-y-2">
          <li><Link href="/about">About and governance</Link></li>
          <li><Link href="/universities">For universities</Link></li>
          <li><Link href="/academics">For module leaders</Link></li>
          <li><Link href="/funders">For funders</Link></li>
        </ul>
        <ul className="space-y-2">
          <li><Link href="/privacy">Privacy</Link></li>
          <li><Link href="/accessibility">Accessibility</Link></li>
          <li><Link href="/terms">Terms</Link></li>
          <li><a href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a></li>
        </ul>
      </Container>
    </footer>
  );
}
