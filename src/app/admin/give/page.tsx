import type { Metadata } from "next";
import { z } from "zod";
import { Button, Card, Notice, PageHeader } from "@/components/ui";
import { offerKindLabels, offerRequestStatusLabels, sectorLabels, type OfferKind } from "@/config/give";
import { adminRpc } from "@/lib/admin";
import { formatDate, pillarLabels } from "@/lib/format";
import { requireAdmin } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Give back", robots: { index: false } };

const PATH = "/admin/give";

type Org = { id: string; name: string; website: string; sector: string; pledge_hours_per_year: number; pledge_note: string; alumni_led: boolean; status: string; created_at: string };
type Offer = {
  id: string; kind: string; title: string; description: string; pillar: string; places_per_term: number; status: string; created_at: string;
  experts: { user_id: string; organisation: string; status: string; coi_declaration: string } | null;
};
type Req = { id: string; status: string; hours: number | null; founder_rating: number | null; founder_feedback: string; created_at: string; offers: { title: string } | null };

async function decideOffer(form: FormData) {
  "use server";
  const p = z.object({ id: z.string().uuid(), decision: z.enum(["approve", "decline"]) }).parse(Object.fromEntries(form));
  await adminRpc(PATH, "decide_offer", { p_id: p.id, p_approve: p.decision === "approve" });
}

async function setStatus(form: FormData) {
  "use server";
  const p = z.object({ id: z.string().uuid(), status: z.enum(["live", "paused", "ended"]) }).parse(Object.fromEntries(form));
  await adminRpc(PATH, "set_offer_status", { p_id: p.id, p_status: p.status });
}

async function decideOrg(form: FormData) {
  "use server";
  const p = z.object({ id: z.string().uuid(), decision: z.enum(["approve", "decline"]) }).parse(Object.fromEntries(form));
  await adminRpc(PATH, "decide_supporter_org", { p_id: p.id, p_approve: p.decision === "approve" });
}

export default async function AdminGive({ searchParams }: PageProps<"/admin/give">) {
  await requireAdmin(PATH);
  const { error } = await searchParams;
  const supabase = await createClient();
  const [{ data: orgs }, { data: offers }, { data: requests }] = await Promise.all([
    supabase.from("supporter_orgs").select("id, name, website, sector, pledge_hours_per_year, pledge_note, alumni_led, status, created_at").order("created_at").returns<Org[]>(),
    supabase.from("offers").select("id, kind, title, description, pillar, places_per_term, status, created_at, experts(user_id, organisation, status, coi_declaration)")
      .order("created_at", { ascending: false }).returns<Offer[]>(),
    supabase.from("offer_requests").select("id, status, hours, founder_rating, founder_feedback, created_at, offers(title)")
      .order("created_at", { ascending: false }).limit(30).returns<Req[]>(),
  ]);
  const ids = [...new Set((offers ?? []).flatMap((o) => (o.experts ? [o.experts.user_id] : [])))];
  const { data: names } = ids.length
    ? await supabase.from("profiles").select("user_id, display_name").in("user_id", ids)
    : { data: [] as { user_id: string; display_name: string }[] };
  const nameOf = (uid?: string) => names?.find((n) => n.user_id === uid)?.display_name || "Giver";
  const pendingOrgs = (orgs ?? []).filter((o) => o.status === "pending");
  const pendingOffers = (offers ?? []).filter((o) => o.status === "pending");
  const live = (offers ?? []).filter((o) => o.status === "live");
  const done = (requests ?? []).filter((r) => r.status === "done");
  const rated = done.filter((r) => r.founder_rating);
  const avg = rated.length ? (rated.reduce((t, r) => t + (r.founder_rating ?? 0), 0) / rated.length).toFixed(1) : "–";
  const weekAgo = new Date(new Date().getTime() - 7 * 864e5).toISOString();
  const stale = (requests ?? []).filter((r) => r.status === "requested" && r.created_at < weekAgo);

  return (
    <>
      <PageHeader
        title="Give back"
        intro={`${live.length} live offers · ${(orgs ?? []).filter((o) => o.status === "approved").length} supporting organisations · average founder rating ${avg} from ${rated.length}`}
      />
      <div className="space-y-4">
        {error ? <Notice tone="error">{String(error)}</Notice> : null}
        {stale.length ? <Notice tone="warn">{stale.length} {stale.length === 1 ? "request has" : "requests have"} waited more than a week for a reply. Nudge the giver or find someone else.</Notice> : null}
      </div>

      <section aria-labelledby="orgs-h" className="mt-8">
        <h2 id="orgs-h" className="text-xl font-semibold">Organisations to confirm</h2>
        {pendingOrgs.length === 0 ? <p className="mt-2 text-muted">None waiting.</p> : null}
        <ul className="mt-3 space-y-3">
          {pendingOrgs.map((o) => (
            <li key={o.id}>
              <Card className="space-y-2">
                <p className="font-semibold">{o.name} <span className="font-normal text-muted">· {sectorLabels[o.sector]}{o.alumni_led ? " · alumni-led" : ""} · {o.pledge_hours_per_year} hours a year</span></p>
                {o.website ? <p className="text-sm"><a href={o.website} rel="noopener noreferrer" target="_blank" className="text-accent underline">{o.website}</a></p> : null}
                {o.pledge_note ? <p className="text-sm">{o.pledge_note}</p> : null}
                <form action={decideOrg} className="flex gap-3">
                  <input type="hidden" name="id" value={o.id} />
                  <Button type="submit" name="decision" value="approve">Confirm</Button>
                  <Button type="submit" name="decision" value="decline" variant="secondary">Decline</Button>
                </form>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="offers-h" className="mt-10">
        <h2 id="offers-h" className="text-xl font-semibold">First offers to check</h2>
        <p className="mt-1 text-sm text-muted">A giver&apos;s first offer is checked here. Later offers go live straight away; you can pause any of them below.</p>
        {pendingOffers.length === 0 ? <p className="mt-2 text-muted">None waiting.</p> : null}
        <ul className="mt-3 space-y-3">
          {pendingOffers.map((o) => (
            <li key={o.id}>
              <Card className="space-y-2">
                <p className="font-semibold">{o.title} <span className="font-normal text-muted">· {offerKindLabels[o.kind as OfferKind]} · {pillarLabels[o.pillar]} · {o.places_per_term} places</span></p>
                <p className="text-sm">{nameOf(o.experts?.user_id)}, {o.experts?.organisation}{o.experts?.status !== "approved" ? " · expert application not yet approved" : ""}</p>
                <p className="text-sm text-muted">{o.description}</p>
                {o.experts?.coi_declaration ? <p className="text-sm"><strong>Conflicts declared:</strong> {o.experts.coi_declaration}</p> : null}
                <form action={decideOffer} className="flex gap-3">
                  <input type="hidden" name="id" value={o.id} />
                  <Button type="submit" name="decision" value="approve">Put live</Button>
                  <Button type="submit" name="decision" value="decline" variant="secondary">Decline</Button>
                </form>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="live-h" className="mt-10">
        <h2 id="live-h" className="text-xl font-semibold">Live and paused offers</h2>
        {(offers ?? []).filter((o) => o.status === "live" || o.status === "paused").length === 0 ? <p className="mt-2 text-muted">None yet.</p> : null}
        <ul className="mt-3 divide-y divide-line">
          {(offers ?? []).filter((o) => o.status === "live" || o.status === "paused").map((o) => (
            <li key={o.id} className="flex flex-wrap items-center justify-between gap-3 py-2">
              <span>
                <span className="font-semibold">{o.title}</span>
                <span className="text-sm text-muted"> · {nameOf(o.experts?.user_id)}, {o.experts?.organisation} · {o.status === "live" ? "Live" : "Paused"}</span>
              </span>
              <form action={setStatus}>
                <input type="hidden" name="id" value={o.id} />
                <input type="hidden" name="status" value={o.status === "live" ? "paused" : "live"} />
                <Button type="submit" variant="secondary">{o.status === "live" ? "Pause" : "Resume"}</Button>
              </form>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="req-h" className="mt-10">
        <h2 id="req-h" className="text-xl font-semibold">Recent requests</h2>
        {(requests ?? []).length === 0 ? <p className="mt-2 text-muted">None yet.</p> : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead><tr className="border-b-2 border-ink"><th className="py-2 pr-4">Offer</th><th className="py-2 pr-4">Asked</th><th className="py-2 pr-4">Status</th><th className="py-2 pr-4">Hours</th><th className="py-2">Rating</th></tr></thead>
              <tbody>
                {(requests ?? []).map((r) => (
                  <tr key={r.id} className="border-b border-line align-top">
                    <td className="py-2 pr-4">{r.offers?.title ?? "Removed offer"}{r.founder_feedback ? <span className="block text-muted">&ldquo;{r.founder_feedback}&rdquo;</span> : null}</td>
                    <td className="py-2 pr-4 whitespace-nowrap">{formatDate(r.created_at)}</td>
                    <td className="py-2 pr-4">{offerRequestStatusLabels[r.status]}</td>
                    <td className="tabular py-2 pr-4">{r.hours ?? ""}</td>
                    <td className="tabular py-2">{r.founder_rating ? `${r.founder_rating} of 5` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
