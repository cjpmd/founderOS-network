import type { Metadata } from "next";
import Link from "next/link";
import { Button, ButtonLink, Card, Notice, PageHeader, inputClass } from "@/components/ui";
import { offerFormatLabels, offerKindLabels, offerRequestStatusLabels, sectorLabels, type OfferKind } from "@/config/give";
import { requireUser } from "@/lib/auth";
import { formatDate, pillarLabels } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { completeRequest, respondToRequest, setOfferStatus } from "./actions";
import { GiverProfileForm, OfferForm, OrganisationForm, type OfferValues } from "./forms";

export const metadata: Metadata = { title: "Give back" };

type Expert = {
  id: string; status: string; organisation: string; job_title: string; alumni_university_id: string | null;
  graduation_year: number | null; show_on_wall: boolean; supporter_org_id: string | null;
};
type Offer = {
  id: string; kind: string; title: string; description: string; pillar: string; stages: string[]; format: string;
  location: string; session_length: string; places_per_term: number; status: string; supporter_org_id: string | null;
};
type Req = {
  id: string; offer_id: string; requested_by: string; note: string; status: string; giver_note: string; hours: number | null;
  founder_rating: number | null; founder_feedback: string; created_at: string;
  ventures: { name: string; one_liner: string } | null;
};
type Org = {
  id: string; name: string; website: string; sector: string; pledge_hours_per_year: number; pledge_note: string;
  alumni_led: boolean; show_on_wall: boolean; status: string; contact_expert_id: string;
};

const offerStatus: Record<string, string> = {
  pending: "Waiting for the network team to check it",
  live: "Live",
  paused: "Paused",
  ended: "Ended",
  declined: "Not approved",
};

export default async function GivePage({ searchParams }: PageProps<"/app/give">) {
  const user = await requireUser("/app/give");
  const { error, saved, edit } = await searchParams;
  const supabase = await createClient();
  const { data: expert } = await supabase.from("experts")
    .select("id, status, organisation, job_title, alumni_university_id, graduation_year, show_on_wall, supporter_org_id")
    .eq("user_id", user.id).maybeSingle<Expert>();

  if (!expert) {
    return (
      <>
        <PageHeader
          title="Give back"
          intro="Offer office hours, mentoring, a masterclass or a piece of pro bono work to founders in the network. You choose what and how much."
        />
        <Card className="max-w-2xl space-y-3">
          <h2 className="font-wide text-xl">Step 1: join as an expert</h2>
          <p className="text-muted">
            Tell us your expertise, your organisation and any conflicts of interest. The network team checks every giver.
            You can start drafting offers straight away.
          </p>
          <ButtonLink href="/app/expert">Join as an expert</ButtonLink>
        </Card>
        <p className="mt-6 text-muted">New to this? Read <Link href="/give" className="text-accent underline">how giving works</Link> and the giver code.</p>
      </>
    );
  }

  const [{ data: offers }, { data: unis }, { data: org }, { data: hoursRows }] = await Promise.all([
    supabase.from("offers").select("id, kind, title, description, pillar, stages, format, location, session_length, places_per_term, status, supporter_org_id")
      .eq("expert_id", expert.id).order("created_at", { ascending: false }).returns<Offer[]>(),
    supabase.from("universities").select("id, name").order("name"),
    expert.supporter_org_id
      ? supabase.from("supporter_orgs").select("id, name, website, sector, pledge_hours_per_year, pledge_note, alumni_led, show_on_wall, status, contact_expert_id")
        .eq("id", expert.supporter_org_id).maybeSingle<Org>()
      : Promise.resolve({ data: null as Org | null }),
    supabase.from("expert_hours").select("hours").eq("expert_id", expert.id),
  ]);
  const offerIds = (offers ?? []).map((o) => o.id);
  const { data: requests } = offerIds.length
    ? await supabase.from("offer_requests")
      .select("id, offer_id, requested_by, note, status, giver_note, hours, founder_rating, founder_feedback, created_at, ventures(name, one_liner)")
      .in("offer_id", offerIds).order("created_at", { ascending: false }).returns<Req[]>()
    : { data: [] as Req[] };
  const reqs = requests ?? [];
  const open = reqs.filter((r) => r.status === "requested" || r.status === "accepted");
  const past = reqs.filter((r) => r.status === "done").slice(0, 10);
  const contacts = Object.fromEntries(await Promise.all(
    open.filter((r) => r.status === "accepted").map(async (r) =>
      [r.id, (await supabase.rpc("get_contact_email", { p_user: r.requested_by })).data as string | null] as const),
  ));
  const titleOf = (id: string) => offers?.find((o) => o.id === id)?.title ?? "Your offer";
  const totalHours = (hoursRows ?? []).reduce((t, h) => t + Number(h.hours), 0);
  const editing = typeof edit === "string" ? offers?.find((o) => o.id === edit) : undefined;
  const isContact = org?.contact_expert_id === expert.id;
  const orgName = org?.status === "approved" ? org.name : null;
  const asValues = (o: Offer): OfferValues => ({ ...o, for_org: !!o.supporter_org_id });

  return (
    <>
      <PageHeader
        title="Give back"
        intro={`${(offers ?? []).filter((o) => o.status === "live").length} live offers · ${totalHours} hours given so far · ${open.filter((r) => r.status === "requested").length} requests waiting`}
      />
      <div className="space-y-4">
        {error ? <Notice tone="error">{String(error)}</Notice> : null}
        {saved === "offer" ? <Notice>Saved. New givers&apos; first offers are checked by the network team before they go live.</Notice> : null}
        {expert.status === "pending" ? (
          <Notice>Your expert application is waiting for the network team. You can draft offers now; they&apos;ll go live once you&apos;re approved.</Notice>
        ) : null}
        {expert.status === "declined" || expert.status === "paused" ? (
          <Notice tone="warn">Your expert profile isn&apos;t active, so your offers aren&apos;t shown to founders. Contact the network team to talk about it.</Notice>
        ) : null}
      </div>

      <section id="requests" aria-labelledby="req-h" className="mt-10 scroll-mt-6">
        <h2 id="req-h" className="font-wide text-xl">Founders asking for your help</h2>
        {open.length === 0 ? <p className="mt-2 text-muted">Nothing waiting. We&apos;ll email you when someone asks.</p> : null}
        <ul className="mt-3 space-y-3">
          {open.map((r) => (
            <li key={r.id}>
              <Card className="space-y-2">
                <p className="font-semibold">
                  {titleOf(r.offer_id)}
                  <span className="font-normal text-muted"> · {offerRequestStatusLabels[r.status]} · asked {formatDate(r.created_at)}</span>
                </p>
                {r.ventures ? <p className="text-sm text-muted">{r.ventures.name}{r.ventures.one_liner ? `: ${r.ventures.one_liner}` : ""}</p> : null}
                <p className="whitespace-pre-line">{r.note}</p>
                {r.status === "requested" ? (
                  <form action={respondToRequest} className="space-y-3">
                    <input type="hidden" name="id" value={r.id} />
                    <label className="block text-sm">
                      <span className="block font-semibold">A note to the founder (optional)</span>
                      <textarea name="note" rows={2} maxLength={600} className={inputClass} placeholder="For example: happy to help, send me the draft first." />
                    </label>
                    <div className="flex flex-wrap gap-3">
                      <Button type="submit" name="decision" value="accept">Accept</Button>
                      <Button type="submit" name="decision" value="decline" variant="secondary">I can&apos;t take this one</Button>
                    </div>
                  </form>
                ) : (
                  <>
                    {contacts[r.id] ? <p className="text-sm">Contact the founder: <a className="text-accent underline" href={`mailto:${contacts[r.id]}`}>{contacts[r.id]}</a></p> : null}
                    <form action={completeRequest} className="flex flex-wrap items-end gap-2">
                      <input type="hidden" name="id" value={r.id} />
                      <label className="text-sm">
                        <span className="block font-semibold">Hours given</span>
                        <input name="hours" type="number" step="0.5" min={0.5} max={40} defaultValue={1} required className={`${inputClass} w-24`} />
                      </label>
                      <Button type="submit">Mark done</Button>
                    </form>
                  </>
                )}
              </Card>
            </li>
          ))}
        </ul>
        {past.length ? (
          <details className="mt-4">
            <summary className="cursor-pointer font-semibold">Done ({past.length})</summary>
            <ul className="mt-2 divide-y divide-line">
              {past.map((r) => (
                <li key={r.id} className="py-2 text-sm">
                  <span className="font-semibold">{titleOf(r.offer_id)}</span>
                  <span className="text-muted"> · {r.hours} hours{r.founder_rating ? ` · rated ${r.founder_rating} out of 5` : ""}</span>
                  {r.founder_feedback ? <span className="block text-muted">&ldquo;{r.founder_feedback}&rdquo;</span> : null}
                </li>
              ))}
            </ul>
          </details>
        ) : null}
      </section>

      <section id="offers" aria-labelledby="offers-h" className="mt-12 scroll-mt-6">
        <h2 id="offers-h" className="font-wide text-xl">Your offers</h2>
        {(offers ?? []).length === 0 ? <p className="mt-2 text-muted">None yet. Post your first one below.</p> : null}
        <ul className="mt-3 space-y-3">
          {(offers ?? []).map((o) => (
            <li key={o.id}>
              <Card className="space-y-2">
                <p className="font-semibold">
                  {o.title}
                  <span className="font-normal text-muted"> · {offerKindLabels[o.kind as OfferKind]} · {pillarLabels[o.pillar]} · {offerFormatLabels[o.format]} · {o.places_per_term} places a term</span>
                </p>
                <p className="text-sm">Status: <strong>{offerStatus[o.status]}</strong></p>
                <div className="flex flex-wrap gap-3">
                  {o.status !== "declined" ? <ButtonLink href={`/app/give?edit=${o.id}#offer-form`} variant="secondary">Edit</ButtonLink> : null}
                  {o.status === "live" ? (
                    <form action={setOfferStatus}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value="paused" /><Button type="submit" variant="secondary">Pause</Button></form>
                  ) : null}
                  {o.status === "paused" ? (
                    <form action={setOfferStatus}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value="live" /><Button type="submit" variant="secondary">Resume</Button></form>
                  ) : null}
                  {o.status === "live" || o.status === "paused" ? (
                    <form action={setOfferStatus}><input type="hidden" name="id" value={o.id} /><input type="hidden" name="status" value="ended" /><Button type="submit" variant="secondary">End</Button></form>
                  ) : null}
                  {o.status === "live" ? <Link href={`/offers#${o.id}`} className="self-center text-sm text-accent underline">See it as founders do</Link> : null}
                </div>
              </Card>
            </li>
          ))}
        </ul>
        <div id="offer-form" className="mt-8 scroll-mt-6">
          <h3 className="font-wide text-lg">{editing ? `Edit: ${editing.title}` : "Post a new offer"}</h3>
          {editing ? <p className="mt-1 text-sm"><Link href="/app/give#offer-form" className="text-accent underline">Cancel and post a new one instead</Link></p> : null}
          <div className="mt-4">
            <OfferForm key={editing?.id ?? "new"} offer={editing ? asValues(editing) : undefined} orgName={orgName} />
          </div>
        </div>
      </section>

      <section id="profile" aria-labelledby="profile-h" className="mt-12 scroll-mt-6">
        <h2 id="profile-h" className="font-wide text-xl">How you appear</h2>
        <p className="mt-1 max-w-2xl text-muted">Alumni details help founders see who&apos;s giving back. You choose whether your name appears publicly.</p>
        <div className="mt-4">
          <GiverProfileForm universities={unis ?? []} values={expert} />
        </div>
      </section>

      <section id="organisation" aria-labelledby="org-h" className="mt-12 scroll-mt-6">
        <h2 id="org-h" className="font-wide text-xl">Your organisation</h2>
        {!org ? (
          <>
            <p className="mt-1 max-w-2xl text-muted">
              Giving as a firm? Pledge hours as an organisation. You become its contact, colleagues join with a link, and their
              offers and hours appear under your organisation&apos;s name.
            </p>
            <div className="mt-4"><OrganisationForm /></div>
          </>
        ) : (
          <div className="mt-3 space-y-4">
            <Card className="space-y-1">
              <p className="font-semibold">{org.name} <span className="font-normal text-muted">· {sectorLabels[org.sector]}{org.alumni_led ? " · alumni-led" : ""}</span></p>
              <p className="text-sm">
                Status: <strong>{org.status === "approved" ? "Confirmed supporting organisation" : org.status === "pending" ? "Waiting for the network team to confirm" : "Not active"}</strong>
                {" · "}{org.pledge_hours_per_year} hours pledged a year
              </p>
              {org.status === "approved" && isContact ? (
                <p className="text-sm">
                  Invite colleagues: send them this link once they&apos;ve joined as experts:{" "}
                  <code className="break-all rounded bg-canvas px-1">{`${process.env.NEXT_PUBLIC_SITE_URL ?? ""}/app/give/join/${org.id}`}</code>
                </p>
              ) : null}
              {!isContact ? <p className="text-sm text-muted">Your organisation&apos;s contact manages the pledge.</p> : null}
            </Card>
            {isContact ? <OrganisationForm values={org} /> : null}
          </div>
        )}
      </section>
    </>
  );
}

