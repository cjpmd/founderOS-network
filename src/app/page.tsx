import Link from "next/link";
import { ButtonLink, Card, Container } from "@/components/ui";
import { site } from "@/config/site";
import { universities } from "@/config/universities";

const services = [
  {
    title: "Co-founders and roles",
    body: "Meet people across campuses with the skills you don't have. Introductions only happen when both of you say yes.",
    href: "/co-founders",
  },
  {
    title: "Projects for credit",
    body: "Students on credit-bearing modules work on real briefs from network ventures, with their module leader in charge of assessment.",
    href: "/projects",
  },
  {
    title: "Experts across universities",
    body: "Legal, finance, design and more, from member universities and partner firms, matched to a specific need.",
    href: "/experts",
  },
  {
    title: "Funders, at events",
    body: "Founder treks and showcases where founders meet angels and funds in person. We don't list ventures seeking investment.",
    href: "/funders",
  },
  {
    title: "Hands-on support",
    body: "We route you to the University of Dundee Centre for Entrepreneurship and partners for the work itself: legal, finance, HR, IP.",
    href: "/how-it-works",
  },
  {
    title: "Founder stories",
    body: "Behind-the-scenes episodes and clips about network founders: the real bets and what they learned.",
    href: "/stories",
  },
];

export default function Home() {
  return (
    <Container>
      <section className="py-6 sm:py-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-accent">
          {universities.map((u) => u.shortName).join(" · ")}
        </p>
        <h1 className="mt-3 max-w-3xl text-4xl font-semibold tracking-tight sm:text-5xl">{site.name}</h1>
        <p className="mt-4 max-w-2xl text-xl text-muted">{site.tagline}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <ButtonLink href="/join">Join with your university email</ButtonLink>
          <ButtonLink href="/how-it-works" variant="secondary">
            How it works
          </ButtonLink>
        </div>
      </section>

      <section aria-labelledby="services" className="mt-10">
        <h2 id="services" className="text-2xl font-semibold">
          What the network does
        </h2>
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.title}>
              <Card className="h-full">
                <h3 className="font-semibold">
                  <Link href={s.href} className="hover:text-accent">
                    {s.title}
                  </Link>
                </h3>
                <p className="mt-2 text-sm text-muted">{s.body}</p>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="audiences" className="mt-14">
        <h2 id="audiences" className="text-2xl font-semibold">
          Where to start
        </h2>
        <ul className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
          <li><Link className="text-accent underline" href="/founders">I have an idea or a venture</Link></li>
          <li><Link className="text-accent underline" href="/projects">I&apos;m a student looking for a project for credit</Link></li>
          <li><Link className="text-accent underline" href="/academics">I lead a module or placement scheme</Link></li>
          <li><Link className="text-accent underline" href="/experts">I can offer expertise</Link></li>
          <li><Link className="text-accent underline" href="/universities">I represent a university</Link></li>
          <li><Link className="text-accent underline" href="/funders">I&apos;m a funder</Link></li>
        </ul>
      </section>
    </Container>
  );
}
