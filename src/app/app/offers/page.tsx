import type { Metadata } from "next";
import Link from "next/link";
import { Button, ButtonLink, Card, Notice, PageHeader, inputClass } from "@/components/ui";
import { offerRequestStatusLabels } from "@/config/give";
import { formatDate } from "@/lib/format";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { rate, withdraw } from "./actions";

export const metadata: Metadata = { title: "Free help" };

type Req = {
  id: string; offer_id: string; status: string; note: string; giver_note: string; founder_rating: number | null; created_at: string;
  offers: { title: string; expert_id: string } | null;
};

export default async function MyHelp({ searchParams }: PageProps<"/app/offers">) {
  const user = await requireMember("/app/offers");
  const { sent, error } = await searchParams;
  const supabase = await createClient();
  const { data: requests } = await supabase.from("offer_requests")
    .select("id, offer_id, status, note, giver_note, founder_rating, created_at, offers(title, expert_id)")
    .eq("requested_by", user.id).order("created_at", { ascending: false }).returns<Req[]>();
  const accepted = (requests ?? []).filter((r) => r.status === "accepted" && r.offers);
  const expertIds = [...new Set(accepted.map((r) => r.offers!.expert_id))];
  const { data: experts } = expertIds.length
    ? await supabase.from("experts").select("id, user_id").in("id", expertIds)
    : { data: [] as { id: string; user_id: string }[] };
  const contacts = Object.fromEntries(await Promise.all(accepted.map(async (r) => {
    const uid = experts?.find((x) => x.id === r.offers!.expert_id)?.user_id;
    const email = uid ? ((await supabase.rpc("get_contact_email", { p_user: uid })).data as string | null) : null;
    return [r.id, email] as const;
  })));

  return (
    <>
      <PageHeader title="Free help" intro="Office hours, mentoring, masterclasses and pro bono work from professionals and alumni." />
      <div className="mb-6 space-y-4">
        {sent ? <Notice>Request sent. The giver usually replies within a week, and we&apos;ll email you when they do.</Notice> : null}
        {error ? <Notice tone="error">{String(error)}</Notice> : null}
      </div>
      <ButtonLink href="/offers">See what&apos;s on offer</ButtonLink>

      <section aria-labelledby="mine-h" className="mt-10">
        <h2 id="mine-h" className="font-wide text-xl">Your requests</h2>
        {(requests ?? []).length === 0 ? (
          <p className="mt-2 text-muted">None yet. <Link href="/offers" className="text-accent underline">Find someone to help</Link>.</p>
        ) : null}
        <ul className="mt-3 space-y-3">
          {(requests ?? []).map((r) => (
            <li key={r.id}>
              <Card className="space-y-2">
                <p className="font-semibold">
                  {r.offers?.title ?? "An offer that's no longer listed"}
                  <span className="font-normal text-muted"> · {offerRequestStatusLabels[r.status]} · asked {formatDate(r.created_at)}</span>
                </p>
                {r.giver_note ? <p className="text-sm">From the giver: &ldquo;{r.giver_note}&rdquo;</p> : null}
                {r.status === "accepted" && contacts[r.id] ? (
                  <p className="text-sm">Arrange a time: <a className="text-accent underline" href={`mailto:${contacts[r.id]}`}>{contacts[r.id]}</a></p>
                ) : null}
                {r.status === "requested" || r.status === "accepted" ? (
                  <form action={withdraw}>
                    <input type="hidden" name="id" value={r.id} />
                    <Button type="submit" variant="secondary">Withdraw</Button>
                  </form>
                ) : null}
                {r.status === "done" && !r.founder_rating ? (
                  <form action={rate} className="space-y-3">
                    <input type="hidden" name="id" value={r.id} />
                    <fieldset>
                      <legend className="text-sm font-semibold">How useful was it?</legend>
                      <div className="mt-1 flex flex-wrap gap-3">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <label key={n} className="flex items-center gap-1">
                            <input type="radio" name="rating" value={n} required className="size-4 accent-[var(--color-accent)]" /> {n}
                          </label>
                        ))}
                      </div>
                      <p className="mt-1 text-xs text-muted">1 is not useful, 5 is very useful.</p>
                    </fieldset>
                    <label className="block text-sm">
                      <span className="block font-semibold">Anything to pass on? (optional)</span>
                      <textarea name="feedback" rows={2} maxLength={1000} className={inputClass} />
                    </label>
                    <Button type="submit">Send feedback</Button>
                  </form>
                ) : null}
                {r.status === "done" && r.founder_rating ? <p className="text-sm text-muted">Thanks for your feedback.</p> : null}
              </Card>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
