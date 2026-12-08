import type { Metadata } from "next";
import { Button, Card, Notice, PageHeader, inputClass } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { requestSupport } from "./actions";

export const metadata: Metadata = { title: "Get support" };

type Referral = { id: string; need: string; routed_to: string; status: string; created_at: string };

export default async function SupportPage({ searchParams }: PageProps<"/app/support">) {
  const user = await requireMember("/app/support");
  const { error, sent } = await searchParams;
  const supabase = await createClient();
  const [{ data: ventures }, { data: referrals }] = await Promise.all([
    supabase.from("venture_members").select("venture_id, ventures(name)").eq("user_id", user.id)
      .returns<{ venture_id: string; ventures: { name: string } | null }[]>(),
    supabase.from("support_referrals").select("id, need, routed_to, status, created_at").eq("user_id", user.id)
      .order("created_at", { ascending: false }).returns<Referral[]>(),
  ]);

  return (
    <>
      <PageHeader
        title="Get support"
        intro="For hands-on help, such as business advice, legal clinics or a desk, we pass you to the University of Dundee Centre for Entrepreneurship or a partner who can help."
      />
      {error ? <div className="mb-4"><Notice tone="error">{String(error)}</Notice></div> : null}
      {sent ? <div className="mb-4"><Notice>Thanks. The network team will pass this on and email you who will be in touch.</Notice></div> : null}
      <form action={requestSupport} className="max-w-2xl space-y-4">
        <label className="block">
          <span className="block text-sm font-semibold">What do you need?</span>
          <textarea name="need" rows={4} minLength={10} maxLength={2000} required className={inputClass} />
        </label>
        {(ventures ?? []).length ? (
          <label className="block">
            <span className="block text-sm font-semibold">Which venture is this for? (optional)</span>
            <select name="ventureId" defaultValue="" className={inputClass}>
              <option value="">Not about a specific venture</option>
              {(ventures ?? []).map((v) => <option key={v.venture_id} value={v.venture_id}>{v.ventures?.name}</option>)}
            </select>
          </label>
        ) : null}
        <Button type="submit">Send</Button>
      </form>
      {(referrals ?? []).length ? (
        <section aria-labelledby="mine-h" className="mt-10">
          <h2 id="mine-h" className="text-xl font-semibold">Your requests</h2>
          <ul className="mt-3 space-y-3">
            {(referrals ?? []).map((r) => (
              <li key={r.id}>
                <Card>
                  <p className="text-sm text-muted">
                    {formatDate(r.created_at)} · {r.status === "routed" ? `Passed to ${r.routed_to}` : r.status === "closed" ? "Closed" : "With the network team"}
                  </p>
                  <p className="mt-1 whitespace-pre-line">{r.need}</p>
                </Card>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
