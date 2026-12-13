import type { Metadata } from "next";
import Link from "next/link";
import { HeroLink, PageHero } from "@/components/page-hero";
import { ButtonLink, Container } from "@/components/ui";
import { giverBenefits, giverCode, offerKinds, type OfferKind } from "@/config/give";
import { cfe, site } from "@/config/site";
import { publicSupporters } from "@/lib/public-data";

export const metadata: Metadata = {
  title: "Give back",
  description: `Alumni, professionals and firms: give a few hours a term to founders in ${site.name}. Office hours, mentoring, masterclasses and pro bono work.`,
};

const fmtHours = (h: number) => (h < 0.5 ? "New" : `${Math.round(h)} ${Math.round(h) === 1 ? "hour" : "hours"}`);

export default async function Give() {
  const supporters = await publicSupporters();
  const orgs = supporters.filter((s) => s.kind === "organisation");
  const people = supporters.filter((s) => s.kind === "person");

  return (
    <>
      <PageHero
        tone="estuary"
        title="Give back"
        intro="Alumni, professionals and firms giving a few hours to founders in Tayside. You choose what you offer and how much. We do the matching."
        actions={<>
          <HeroLink href="/app/give">Make an offer</HeroLink>
          <HeroLink href="/app/give#organisation" variant="secondary">Pledge as a firm</HeroLink>
        </>}
      />
      <Container wide className="py-12">
        <section aria-labelledby="ways-h">
          <h2 id="ways-h" className="font-display text-4xl">Five ways to give</h2>
          <p className="mt-3 max-w-2xl text-lg text-muted">Start small. Most people begin with office hours and add more once they&apos;ve met a few founders.</p>
          <ul className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {(Object.keys(offerKinds) as OfferKind[]).map((k) => (
              <li key={k} className="min-w-0 break-words rounded-lg border-2 border-ink bg-surface p-5 sm:p-6">
                <p className="label text-accent">{offerKinds[k].commitment}</p>
                <h3 className="font-display mt-1 text-3xl">{offerKinds[k].label}</h3>
                <p className="mt-2 text-muted">{offerKinds[k].what}</p>
              </li>
            ))}
            <li className="flex flex-col justify-center rounded-lg bg-accent p-6 text-white">
              <h3 className="font-display text-3xl">Not sure?</h3>
              <p className="mt-2">Tell the {cfe.name} what you know and how much time you have, and we&apos;ll suggest a format.</p>
              <a href={`mailto:${cfe.email}?subject=${encodeURIComponent("Giving my time")}`} className="mt-4 font-semibold underline underline-offset-4">Email {cfe.email}</a>
            </li>
          </ul>
        </section>

        <section aria-labelledby="how-h" className="mt-16">
          <h2 id="how-h" className="font-display text-4xl">How it works</h2>
          <ol className="mt-6 grid gap-8 md:grid-cols-4">
            {[
              ["Join as an expert", "Tell us your expertise, your university if you're an alumnus, and any conflicts. The network team checks every giver."],
              ["Post your offer", "What you'll do, for whom, and how many places each term. Your first offer is checked; after that they go live straight away."],
              ["Say yes or no", "Founders ask with a short note. You accept or decline. Once you accept, you both see contact details."],
              ["Log the hours", "Mark it done and log your time. It counts towards your CPD credential and your firm's total."],
            ].map(([t, d], i) => (
              <li key={t} className="border-t-2 border-ink pt-3">
                <p className="label text-accent tabular">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="font-wide text-xl">{t}</h3>
                <p className="mt-1 text-muted">{d}</p>
              </li>
            ))}
          </ol>
        </section>

        <section id="code" aria-labelledby="code-h" className="mt-16 scroll-mt-6 rounded-lg border-2 border-ink bg-surface p-6 sm:p-8">
          <h2 id="code-h" className="font-display text-4xl">The giver code</h2>
          <p className="mt-2 max-w-2xl text-muted">Every giver agrees to this before their first offer goes live, as well as the network&apos;s <Link href="/code-of-conduct" className="underline">code of conduct</Link>. It keeps the advice honest and founders safe.</p>
          <dl className="mt-6 grid gap-x-10 gap-y-5 md:grid-cols-2">
            {giverCode.map(([t, d]) => (
              <div key={t} className="border-t border-line pt-3">
                <dt className="font-wide text-lg">{t}</dt>
                <dd className="mt-1 text-muted">{d}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="organisations" aria-labelledby="org-h" className="mt-16 grid scroll-mt-6 gap-10 lg:grid-cols-2">
          <div>
            <h2 id="org-h" className="font-display text-4xl">For firms and organisations</h2>
            <p className="mt-3 text-lg text-muted">
              Pledge a number of hours a year as an organisation. One person is the contact; colleagues join with a link and
              post their own offers under your name. Clinics and masterclasses work especially well for firms.
            </p>
            <ul className="mt-5 space-y-2">
              {[
                "Listed as a supporting organisation, with the hours your people gave",
                "A summary each term for your CSR, pro bono or ESG reporting",
                "Invitations to showcases and Demo Day",
                "Your people earn Enterprise Expert credentials for CPD",
              ].map((x) => <li key={x} className="border-t border-line pt-2">{x}</li>)}
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <ButtonLink href="/app/give#organisation">Pledge as a firm</ButtonLink>
              <ButtonLink href={`mailto:${cfe.email}?subject=${encodeURIComponent("Firm pledge")}`} variant="secondary">Talk to us first</ButtonLink>
            </div>
          </div>
          <div>
            <h2 className="font-display text-4xl">Why people give</h2>
            <dl className="mt-5 space-y-4">
              {giverBenefits.map(([t, d]) => (
                <div key={t} className="border-t-2 border-ink pt-3">
                  <dt className="font-wide text-lg">{t}</dt>
                  <dd className="mt-1 text-muted">{d}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section aria-labelledby="wall-h" className="mt-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="wall-h" className="font-display text-4xl">Supporters</h2>
              <p className="mt-2 max-w-2xl text-muted">The organisations and people giving their time, with the hours they&apos;ve given. Givers choose whether to appear here.</p>
            </div>
            <ButtonLink href="/offers" variant="secondary">See what they offer</ButtonLink>
          </div>
          {supporters.length === 0 ? (
            <p className="mt-6 text-lg text-muted">Be the first. <Link href="/app/give" className="text-accent underline">Make an offer</Link>.</p>
          ) : (
            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              {orgs.length ? (
                <div>
                  <h3 className="font-wide text-xl">Organisations</h3>
                  <ul className="mt-3 divide-y divide-line border-y-2 border-ink">
                    {orgs.map((s) => (
                      <li key={s.name} className="flex items-baseline justify-between gap-4 py-3">
                        <span><span className="font-semibold">{s.name}</span><span className="block text-sm text-muted">{s.detail}</span></span>
                        <span className="tabular shrink-0 text-sm text-muted">{fmtHours(s.hours)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
              {people.length ? (
                <div>
                  <h3 className="font-wide text-xl">People</h3>
                  <ul className="mt-3 divide-y divide-line border-y-2 border-ink">
                    {people.map((s) => (
                      <li key={s.name + s.detail} className="flex items-baseline justify-between gap-4 py-3">
                        <span><span className="font-semibold">{s.name}</span><span className="block text-sm text-muted">{s.detail}</span></span>
                        <span className="tabular shrink-0 text-sm text-muted">{fmtHours(s.hours)}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          )}
        </section>

        <section aria-labelledby="faq-h" className="mt-16 max-w-3xl">
          <h2 id="faq-h" className="font-display text-4xl">Questions</h2>
          <dl className="mt-5 space-y-5">
            {[
              ["Do I have to be an alumnus?", "No. Most givers are alumni of Dundee, Abertay or St Andrews, but anyone with useful experience is welcome."],
              ["How much time does it take?", "As little as two hours a term. You set the number of places, and you can pause or end an offer at any time."],
              ["Is this formal professional advice?", "No. Givers offer general guidance in a personal capacity, and founders are told so. Where a founder needs formal advice, point them to a paid engagement. Firms may prefer to run pro bono work under their own engagement terms."],
              ["Can I back or work for a venture I've helped?", "Not while you're helping it. Afterwards, any approach has to come from the founder, and you tell the network team. co-fndr never lists ventures for funding."],
              ["Where do sessions happen?", "Online, at your office, or at the Centre for Entrepreneurship. Always somewhere professional."],
            ].map(([q, a]) => (
              <div key={q} className="border-t border-line pt-3">
                <dt className="font-wide text-lg">{q}</dt>
                <dd className="mt-1 text-muted">{a}</dd>
              </div>
            ))}
          </dl>
        </section>
      </Container>
    </>
  );
}
