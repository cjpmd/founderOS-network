import { showcaseGroups, type ShowcaseExpert } from "@/config/experts";
import { Tag } from "@/components/jobs/cards";
import { cfe } from "@/config/site";

function Initials({ name }: { name: string }) {
  const initials = name.split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join("");
  return (
    <div aria-hidden="true" className="font-display grid size-16 shrink-0 place-items-center rounded-full bg-ink text-2xl text-canvas">
      {initials}
    </div>
  );
}

function ExpertCard({ p }: { p: ShowcaseExpert }) {
  return (
    <article className="flex flex-col rounded-lg border-2 border-line bg-surface p-5">
      <div className="flex items-start gap-4">
        <Initials name={p.name} />
        <div className="min-w-0">
          <h4 className="font-wide text-lg leading-snug">{p.name}</h4>
          <p className="text-[0.95rem] text-muted">{p.role}</p>
          <p className="text-[0.95rem] font-semibold">{p.university}</p>
        </div>
      </div>
      <p className="mt-4 flex-1 text-[0.95rem]">{p.bio}</p>
      <div className="mt-4 flex flex-wrap gap-1.5">
        {p.helpsWith.map((h) => <Tag key={h}>{h}</Tag>)}
      </div>
      <a href={p.url} className="mt-4 font-semibold text-accent underline underline-offset-4" rel="noopener">
        More on {p.source}<span className="sr-only"> about {p.name} (external site)</span>
      </a>
    </article>
  );
}

/** The people behind the expert pool, shown at the top of /experts. */
export function ExpertShowcase() {
  return (
    <section aria-labelledby="showcase-h" className="mb-14">
      <h2 id="showcase-h" className="font-display text-4xl">Meet some of the experts</h2>
      <p className="mt-3 max-w-3xl text-lg text-muted">
        Entrepreneurs in Residence, Professors in Practice and enterprise teams at the University of Dundee and our partners.
        Network members can ask for any of them through the CfE at{" "}
        <a className="text-accent underline underline-offset-4" href={`mailto:${cfe.email}`}>{cfe.email}</a>.
      </p>
      <div className="mt-8 space-y-10">
        {showcaseGroups.map((g) => (
          <div key={g.id}>
            <h3 className="font-wide text-2xl">{g.title}</h3>
            <p className="mt-1 text-muted">{g.intro}</p>
            <div className="mt-4 grid gap-5 md:grid-cols-2">
              {g.people.map((p) => <ExpertCard key={p.name} p={p} />)}
            </div>
          </div>
        ))}
      </div>
      <p className="mt-6 text-sm text-muted">
        Details come from each university&apos;s public pages. Roles change, so follow the link for the latest.
      </p>
    </section>
  );
}
