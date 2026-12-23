import Link from "next/link";
import type { Look } from "@/config/looks";
import { cfe, nav, site } from "@/config/site";
import { ownChannels, partnerChannels } from "@/config/social";
import { SocialIcon } from "./brand-icon";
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

/** The co-fndr wordmark with the network's full name underneath. */
export function Wordmark({ inverse = false }: { inverse?: boolean }) {
  return (
    <span className="inline-flex flex-col gap-1.5">
      <span className={`wordmark text-[2.4rem] ${inverse ? "text-white" : ""}`}>{site.name}</span>
      <span className={`wordmark-sub ${inverse ? "!text-white/80" : ""}`}>{site.subtitle}</span>
    </span>
  );
}

function NavList({ stacked = false }: { stacked?: boolean }) {
  return (
    <ul className={stacked ? "flex flex-col" : "flex flex-wrap items-center gap-x-6 gap-y-1"}>
      {nav.map((item) => (
        <li key={item.href} className={stacked ? "border-b border-line" : ""}>
          <Link href={item.href} className={`label inline-block text-ink/85 hover:text-ink hover:underline hover:underline-offset-4 ${stacked ? "w-full py-3" : "py-2"}`}>
            {item.label}
          </Link>
        </li>
      ))}
      <li className={stacked ? "pt-4" : ""}>
        <Link href="/app" className="label inline-block rounded-full border-2 border-ink px-4 py-1.5 text-ink hover:bg-ink hover:text-canvas">
          Members
        </Link>
      </li>
    </ul>
  );
}

export function SiteHeader() {
  return (
    <header className="relative bg-canvas">
      <Container wide className="flex flex-wrap items-center justify-between gap-x-8 gap-y-3 border-b-2 border-ink py-5">
        <Link href="/" aria-label={`${site.name}, ${site.subtitle}: home`}>
          <Wordmark />
        </Link>
        <nav aria-label="Main" className="hidden lg:block">
          <NavList />
        </nav>
        <details className="site-menu lg:hidden">
          <summary className="label inline-flex min-h-11 items-center rounded-full border-2 border-ink px-4">Menu</summary>
          <nav aria-label="Main menu" className="absolute inset-x-0 z-40 mt-4 border-b border-rule bg-canvas px-5 pb-6 pt-2 shadow-sm">
            <NavList stacked />
          </nav>
        </details>
      </Container>
    </header>
  );
}

const footerLinks: [string, [string, string][]][] = [
  ["The network", [["/start", "Start here"], ["/full-stack", "The full stack"],["/requests", "Requests for Startups"], ["/inventions", "University inventions"], ["/founder-wanted", "Founder wanted"], ["/studio", "What we build"], ["/offers", "Free help from professionals"], ["/how-it-works", "How it works"], ["/programmes", "Programmes and pillars"], ["/impact", "What we measure"], ["/about", "About and governance"]]],
  ["Get involved", [["/events", "What's on"], ["/competitions", "Competitions"], ["/resources", "Free tools and funding"], ["/credentials", "Credentials"], ["/experts", "Offer expertise"], ["/give", "Give back: alumni and firms"], ["/funders", "For funders"]]],
  ["For universities", [["/universities", "Plug in your programme"], ["/playbook", "Playbooks"], ["/academics", "Module leaders"], ["/projects", "Courses for credit"], ["/stories", "Founder stories"]]],
];

export function SiteFooter() {
  return (
    <footer className="bg-estuary text-[#d7e1e4]">
      <Container wide className="grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-5">
        <div className="lg:col-span-2">
          <Wordmark inverse />
          <p className="mt-3 max-w-sm">
            {site.promise} {site.name} is built and run by the University of Dundee&apos;s {cfe.name}, with Abertay
            University, the University of St Andrews and any university that plugs in. We don&apos;t list ventures seeking investment.
          </p>
          <p className="mt-4">
            Contact the {cfe.name}:{" "}
            <a className="underline underline-offset-4 hover:text-white" href={`mailto:${cfe.email}`}>{cfe.email}</a>{" "}
            or <a className="underline underline-offset-4 hover:text-white" href={cfe.contactFormUrl} rel="noopener">tell us about your idea</a>.
          </p>
          <div className="mt-6">
            <h2 className="label text-sm text-white">Follow</h2>
            <ul className="mt-3 space-y-2">
              {ownChannels.map((c) => (
                <li key={c.url}>
                  <a href={c.url} rel="noopener" className="inline-flex items-center gap-2 hover:text-white hover:underline">
                    <SocialIcon network={c.network} className="size-4" /> {c.label}
                  </a>
                </li>
              ))}
              {partnerChannels.map((p) => (
                <li key={p.name} className="flex flex-wrap items-center gap-x-3 gap-y-1">
                  <span>{p.name}</span>
                  {p.channels.map((c) => (
                    <a key={c.url} href={c.url} rel="noopener" title={c.label} className="inline-flex size-9 items-center justify-center rounded-full border border-white/30 hover:bg-white hover:text-estuary">
                      <SocialIcon network={c.network} className="size-4" /><span className="sr-only">{c.label}</span>
                    </a>
                  ))}
                </li>
              ))}
            </ul>
          </div>
        </div>
        {footerLinks.map(([heading, links]) => (
          <nav key={heading} aria-label={heading}>
            <h2 className="label text-sm text-white">{heading}</h2>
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
        <Link className="hover:text-white" href="/cookies">Cookies</Link>
        <Link className="hover:text-white" href="/code-of-conduct">Code of conduct</Link>
        <span className="text-[#aab9be]">Scottish registered charity SC015096. © University of Dundee.</span>
        <span className="text-[#aab9be]">Photos from Unsplash, credited where they appear.</span>
      </Container>
    </footer>
  );
}
