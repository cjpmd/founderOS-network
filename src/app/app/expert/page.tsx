import type { Metadata } from "next";
import { Button, Card, Notice, PageHeader, inputClass } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { pillarLabels } from "@/lib/format";
import { createClient } from "@/lib/supabase/server";
import { completeRequest, declineRequest } from "./actions";
import { ExpertForm } from "./expert-form";

export const metadata: Metadata = { title: "Offer expertise" };

type Expert = { id: string; status: string; hours_per_term: number; expertise_tags: string[] };
type Request = { id: string; venture_id: string; requested_by: string; need: string; pillar: string; status: string; ventures: { name: string; one_liner: string } | null };

export default async function ExpertPage({ searchParams }: PageProps<"/app/expert">) {
  const user = await requireUser("/app/expert");
  const { error } = await searchParams;
  const supabase = await createClient();
  const { data: expert } = await supabase.from("experts").select("id, status, hours_per_term, expertise_tags").eq("user_id", user.id).maybeSingle<Expert>();

  if (!expert) {
    const { data: unis } = await supabase.from("universities").select("id, name").order("name");
    return (
      <>
        <PageHeader title="Offer expertise" intro="Give a few hours a term to founders anywhere in the network. We match you to a specific problem and you can always say no." />
        <ExpertForm universities={unis ?? []} />
      </>
    );
  }

  const [{ data: requests }, { data: hours }] = await Promise.all([
    supabase.from("expert_requests").select("id, venture_id, requested_by, need, pillar, status, ventures(name, one_liner)")
      .eq("assigned_expert_id", expert.id).order("created_at", { ascending: false }).returns<Request[]>(),
    supabase.from("expert_hours").select("hours").eq("expert_id", expert.id),
  ]);
  const total = (hours ?? []).reduce((t, h) => t + Number(h.hours), 0);
  const contacts = Object.fromEntries(
    await Promise.all(
      (requests ?? []).filter((r) => r.status === "assigned").map(async (r) =>
        [r.id, (await supabase.rpc("get_contact_email", { p_user: r.requested_by })).data as string | null] as const),
    ),
  );

  return (
    <>
      <PageHeader title="Offer expertise" intro={`${expert.expertise_tags.map((t) => pillarLabels[t]).join(", ")} · up to ${expert.hours_per_term} hours a term · ${total} hours given so far`} />
      {error ? <div className="mb-6"><Notice tone="error">{String(error)}</Notice></div> : null}
      {expert.status === "pending" ? <Notice>Thanks for applying. The network team will review your application and email you.</Notice> : null}
      {expert.status === "declined" ? <Notice tone="warn">Your application wasn&apos;t approved this time. Contact us if you&apos;d like to talk about it.</Notice> : null}
      {expert.status === "approved" ? (
        <section aria-labelledby="req-h">
          <h2 id="req-h" className="text-xl font-semibold">Founders you&apos;ve been matched with</h2>
          {(requests ?? []).length === 0 ? <p className="mt-2 text-muted">Nothing yet. We&apos;ll email you when there&apos;s a good match.</p> : null}
          <ul className="mt-3 space-y-3">
            {(requests ?? []).map((r) => (
              <li key={r.id}>
                <Card className="space-y-2">
                  <p className="font-semibold">{r.ventures?.name} <span className="font-normal text-muted">· {pillarLabels[r.pillar]}</span></p>
                  {r.ventures?.one_liner ? <p className="text-sm text-muted">{r.ventures.one_liner}</p> : null}
                  <p className="whitespace-pre-line">{r.need}</p>
                  {r.status === "assigned" ? (
                    <>
                      {contacts[r.id] ? <p className="text-sm">Contact the founder: <a className="text-accent underline" href={`mailto:${contacts[r.id]}`}>{contacts[r.id]}</a></p> : null}
                      <div className="flex flex-wrap items-end gap-3">
                        <form action={completeRequest} className="flex items-end gap-2">
                          <input type="hidden" name="id" value={r.id} />
                          <label className="text-sm">
                            <span className="block font-semibold">Hours given</span>
                            <input name="hours" type="number" step="0.5" min={0.5} max={40} defaultValue={1} required className={`${inputClass} w-24`} />
                          </label>
                          <Button type="submit">Mark done</Button>
                        </form>
                        <form action={declineRequest}>
                          <input type="hidden" name="id" value={r.id} />
                          <Button type="submit" variant="secondary">I can&apos;t take this one</Button>
                        </form>
                      </div>
                    </>
                  ) : (
                    <p className="text-sm text-muted">Done. Thank you.</p>
                  )}
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
