import type { Metadata } from "next";
import Link from "next/link";
import { Button, Card, Notice, PageHeader } from "@/components/ui";
import { formatDate } from "@/lib/format";
import { requireMember } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { recordOutcome } from "./actions";
import { SprintForm } from "./sprint-form";

export const metadata: Metadata = { title: "Trial sprints" };

type Sprint = { id: string; member_ids: string[]; starts_on: string; ends_on: string; outcome: string };

export default async function SprintsPage() {
  const user = await requireMember("/app/sprints");
  const supabase = await createClient();
  const [{ data: sprints }, { data: intros }, { data: regs }] = await Promise.all([
    supabase.from("trial_sprints").select("id, member_ids, starts_on, ends_on, outcome").order("starts_on", { ascending: false }).returns<Sprint[]>(),
    supabase.from("intro_requests").select("from_user, to_user").eq("status", "accepted"),
    supabase.from("event_registrations").select("event_id, events(title, starts_at)").eq("user_id", user.id).eq("status", "registered")
      .returns<{ event_id: string; events: { title: string; starts_at: string } | null }[]>(),
  ]);
  const connectionIds = [...new Set((intros ?? []).map((i) => (i.from_user === user.id ? i.to_user : i.from_user)))];
  const everyone = [...new Set([...connectionIds, ...(sprints ?? []).flatMap((s) => s.member_ids)])];
  const { data: names } = everyone.length
    ? await supabase.from("profiles").select("user_id, display_name").in("user_id", everyone)
    : { data: [] as { user_id: string; display_name: string }[] };
  const name = (id: string) => (id === user.id ? "You" : names?.find((n) => n.user_id === id)?.display_name || "Member");
  const today = new Date().toISOString().slice(0, 10);

  return (
    <>
      <PageHeader
        title="Trial sprints"
        intro="Try working together for two to four weeks before committing. At the end, record whether you're carrying on."
      />
      <ul className="mb-10 space-y-3">
        {(sprints ?? []).map((s) => (
          <li key={s.id}>
            <Card className="space-y-2">
              <p className="font-semibold">{s.member_ids.map(name).join(", ")}</p>
              <p className="text-sm text-muted">{formatDate(s.starts_on)} to {formatDate(s.ends_on)}</p>
              {s.outcome === "pending" ? (
                s.ends_on <= today ? (
                  <form action={recordOutcome} className="flex flex-wrap items-center gap-2">
                    <input type="hidden" name="id" value={s.id} />
                    <span className="text-sm">How did it go?</span>
                    <Button name="outcome" value="continuing" type="submit">We&apos;re carrying on</Button>
                    <Button name="outcome" value="stopped" type="submit" variant="secondary">We&apos;re stopping</Button>
                  </form>
                ) : (
                  <p className="text-sm">In progress. You&apos;ll be asked about the outcome when it ends.</p>
                )
              ) : s.outcome === "continuing" ? (
                <Notice>
                  You&apos;re carrying on. Agree your equity split and roles in writing before you build:{" "}
                  <Link className="underline" href="/co-founder-agreements">co-founder agreement guidance</Link>.
                </Notice>
              ) : (
                <p className="text-sm text-muted">Stopped. Thanks for trying it out.</p>
              )}
            </Card>
          </li>
        ))}
      </ul>

      <h2 className="mb-4 text-xl font-semibold">Start a sprint</h2>
      {connectionIds.length === 0 ? (
        <Notice>
          You can start a sprint with people you&apos;re connected to. <Link className="underline" href="/app/people">Find people</Link> and
          ask for an introduction first.
        </Notice>
      ) : (
        <SprintForm
          connections={connectionIds.map((id) => ({ id, name: name(id) }))}
          events={(regs ?? []).flatMap((r) => (r.events ? [{ id: r.event_id, title: r.events.title }] : []))}
        />
      )}
    </>
  );
}
