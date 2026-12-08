import Link from "next/link";
import type { Look } from "@/config/looks";
import { nav, site } from "@/config/site";
import { LookSwitcher } from "./look-switcher";
import { Container } from "./ui";

export function PreviewBanner({ look }: { look: Look }) {
  if (!site.demoMode && !site.previewMode) return null;
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-1 bg-ink px-4 py-2 text-center text-sm text-canvas">
      {site.demoMode ? (
        <p role="note">
          Demo site: every person, venture and event here is fictional.{" "}
          <Link href="/demo" className="font-semibold underline">Sign in as a founder, student, module leader and more</Link>
        </p>
      ) : (
        <p role="note">Preview of the website. Sign-up and the members area aren&apos;t open yet, and the events and stories are fictional examples.</p>
      )}
      <LookSwitcher current={look} />
    </div>
  );
}

export function SiteHeader() {
  return (
    <header className="border-b-2 border-ink bg-canvas">
      <Container wide className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 py-4">
        <Link href="/" className="font-display text-xl leading-none sm:text-2xl">
          {site.name}
        </Link>
        <nav aria-label="Main" className="w-full lg:w-auto">
          <ul className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.95rem]">
            {nav.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="inline-block py-2 font-medium text-ink/80 hover:text-ink hover:underline hover:underline-offset-4">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/app" className="inline-block rounded-full bg-ink px-4 py-2 font-semibold text-canvas hover:bg-accent">
                Members
              </Link>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  );
}

const footerLinks: [string, [string, string][]][] = [
  ["The network", [["/start", "Start here"], ["/how-it-works", "How it works"], ["/programmes", "Programmes and pillars"], ["/impact", "What we measure"], ["/about", "About and governance"]]],
  ["Get involved", [["/events", "What's on"], ["/resources", "Funding and resources"], ["/credentials", "Credentials"], ["/experts", "Offer expertise"], ["/funders", "For funders"]]],
  ["For universities", [["/universities", "Universities"], ["/academics", "Module leaders"], ["/projects", "Projects for credit"], ["/stories", "Founder stories"]]],
];

export function SiteFooter() {
  return (
    <footer className="bg-estuary text-[#d7e1e4]">
      <Container wide className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <p className="font-display text-2xl text-white">{site.name}</p>
          <p className="mt-3 max-w-sm">
            Founders, students, experts and funders across the University of Dundee, Abertay University and the
            University of St Andrews. We don&apos;t list ventures seeking investment.
          </p>
          <p className="mt-4">
            <a className="underline underline-offset-4 hover:text-white" href={`mailto:${site.contactEmail}`}>{site.contactEmail}</a>
          </p>
        </div>
        {footerLinks.map(([heading, links]) => (
          <nav key={heading} aria-label={heading}>
            <h2 className="font-wide text-sm text-white">{heading}</h2>
            <ul className="mt-3 space-y-2">
              {links.map(([href, label]) => (
                <li key={href}><Link className="hover:text-white hover:underline" href={href}>{label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </Container>
      <Container wide className="flex flex-wrap gap-x-6 gap-y-2 border-t border-white/15 py-6 text-sm">
        <Link className="hover:text-white" href="/privacy">Privacy</Link>
        <Link className="hover:text-white" href="/accessibility">Accessibility</Link>
        <Link className="hover:text-white" href="/terms">Terms</Link>
        <span className="text-[#aab9be]">Photos from Unsplash, credited where they appear.</span>
      </Container>
    </footer>
  );
}
