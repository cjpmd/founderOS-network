import type { Metadata } from "next";
import Link from "next/link";
import { Button, Card, PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { answerIntro, recordCheckin } from "./actions";
import { checkinsDue, type Checkin } from "@/lib/checkins";

export const metadata: Metadata = { title: "Introductions" };

type Intro = { id: string; from_user: string; to_user: string; note: string; status: string; created_at: string; expires_at: string; responded_at: string | null };

export default async function IntrosPage() {
  const user = await requireMember("/app/intros");
  const supabase = await createClient();
  const { data } = await supabase
    .from("intro_requests")
    .select("id, from_user, to_user, note, status, created_at, expires_at, responded_at")
    .order("created_at", { ascending: false })
    .returns<Intro[]>();
  const intros = data ?? [];
  const { data: checkins } = await supabase.from("intro_checkins").select("intro_id, outcome, updated_at").eq("user_id", user.id).returns<Checkin[]>();
  const due = checkinsDue(intros, checkins ?? []);
  const outcomeOf = (id: string) => checkins?.find((c) => c.intro_id === id)?.outcome;
  const nowIso = new Date().toISOString();
  const isLive = (i: Intro) => i.status === "pending" && i.expires_at > nowIso;

  const otherIds = [...new Set(intros.map((i) => (i.from_user === user.id ? i.to_user : i.from_user)))];
  const { data: names } = otherIds.length
    ? await supabase.from("profiles").select("user_id, display_name").in("user_id", otherIds)
    : { data: [] as { user_id: string; display_name: string }[] };
  const name = (id: string) => names?.find((n) => n.user_id === id)?.display_name || "Member";

  const received = intros.filter((i) => i.to_user === user.id && isLive(i));
  const connected = intros.filter((i) => i.status === "accepted");
  const sent = intros.filter((i) => i.from_user === user.id && i.status !== "accepted");
  const emails = await Promise.all(
    connected.map(async (i) => {
      const other = i.from_user === user.id ? i.to_user : i.from_user;
      const { data: email } = await supabase.rpc("get_contact_email", { p_user: other });
      return [i.id, email as string | null] as const;
    }),
  );
  const emailFor = Object.fromEntries(emails);

  const statusText = (i: Intro) =>
    i.status === "pending" && !isLive(i) ? "Expired" : ({ pending: "Waiting for a reply", declined: "Declined", expired: "Expired" } as Record<string, string>)[i.status] ?? i.status;

  return (
    <>
      <PageHeader title="Introductions" intro="Requests expire after 21 days. Email addresses are shared only when the other person accepts." />

      {due.length ? (
        <section aria-labelledby="checkin-h" className="mb-10 rounded-lg border-2 border-ink bg-jute/25 p-5">
          <h2 id="checkin-h" className="text-xl font-semibold">Did you meet?</h2>
          <p className="mt-1 text-sm text-muted">A quick check-in a week after you connect. It helps us improve matching. Only you see your answer.</p>
          <ul className="mt-4 space-y-3">
            {due.map((i) => {
              const other = i.from_user === user.id ? i.to_user : i.from_user;
              return (
                <li key={i.id} className="flex flex-wrap items-center gap-3">
                  <span className="font-semibold">{name(other)}</span>
                  <form action={recordCheckin} className="flex flex-wrap gap-2">
                    <input type="hidden" name="id" value={i.id} />
                    <Button name="outcome" value="met" type="submit">Yes, we met</Button>
                    <Button name="outcome" value="not_yet" type="submit" variant="secondary">Not yet</Button>
                    <Button name="outcome" value="not_a_fit" type="submit" variant="secondary">Not a fit</Button>
                  </form>
                </li>
              );
            })}
          </ul>
        </section>
      ) : null}

      <section aria-labelledby="received-h">
        <h2 id="received-h" className="text-xl font-semibold">Waiting for you ({received.length})</h2>
        {received.length === 0 ? <p className="mt-2 text-muted">Nothing waiting.</p> : null}
        <ul className="mt-3 space-y-3">
          {received.map((i) => (
            <li key={i.id}>
              <Card className="space-y-3">
                <p>
                  <Link href={`/app/people/${i.from_user}`} className="font-semibold hover:text-accent">{name(i.from_user)}</Link>{" "}
                  <span className="text-sm text-muted">asked on {formatDate(i.created_at)}</span>
                </p>
                {i.note ? <p className="whitespace-pre-line">&ldquo;{i.note}&rdquo;</p> : null}
                <form action={answerIntro} className="flex gap-2">
                  <input type="hidden" name="id" value={i.id} />
                  <Button name="decision" value="accept" type="submit">Accept and share emails</Button>
                  <Button name="decision" value="decline" type="submit" variant="secondary">Decline</Button>
                </form>
              </Card>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="connected-h" className="mt-10">
        <h2 id="connected-h" className="text-xl font-semibold">Connected ({connected.length})</h2>
        {connected.length === 0 ? <p className="mt-2 text-muted">No connections yet.</p> : null}
        <ul className="mt-3 space-y-2">
          {connected.map((i) => {
            const other = i.from_user === user.id ? i.to_user : i.from_user;
            return (
              <li key={i.id} className="flex flex-wrap gap-x-3">
                <Link href={`/app/people/${other}`} className="font-semibold hover:text-accent">{name(other)}</Link>
                {emailFor[i.id] ? <a href={`mailto:${emailFor[i.id]}`} className="text-accent underline">{emailFor[i.id]}</a> : null}
                {outcomeOf(i.id) === "met" ? <span className="text-sm text-muted">Met</span> : null}
                {outcomeOf(i.id) === "not_a_fit" ? <span className="text-sm text-muted">Not a fit</span> : null}
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-labelledby="sent-h" className="mt-10">
        <h2 id="sent-h" className="text-xl font-semibold">Sent</h2>
        {sent.length === 0 ? <p className="mt-2 text-muted">You haven&apos;t sent any requests.</p> : null}
        <ul className="mt-3 space-y-2">
          {sent.map((i) => (
            <li key={i.id} className="flex flex-wrap gap-x-3">
              <Link href={`/app/people/${i.to_user}`} className="font-semibold hover:text-accent">{name(i.to_user)}</Link>
              <span className="text-muted">{statusText(i)}</span>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
