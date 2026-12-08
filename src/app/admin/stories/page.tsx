import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { z } from "zod";
import { Button, Card, Field, Notice, PageHeader, inputClass } from "@/components/ui";
import { adminRpc, adminWrite } from "@/lib/admin";
import { formatDate, parseTags } from "@/lib/format";
import { requireAdmin } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Stories", robots: { index: false } };

const PATH = "/admin/stories";
const typeLabels: Record<string, string> = { episode: "Episode", clip: "Clip", written: "Written" };

type Story = {
  id: string; slug: string; title: string; type: string; status: string; founder_signoff: boolean;
  captions_confirmed: boolean; published_at: string | null; ventures: { name: string } | null;
};

const createSchema = z.object({
  title: z.string().trim().min(3).max(140),
  slug: z.string().trim().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lower-case words joined by hyphens.").max(80),
  type: z.enum(["episode", "clip", "written"]),
  ventureId: z.union([z.literal(""), z.string().uuid()]),
  youtubeId: z.union([z.literal(""), z.string().regex(/^[A-Za-z0-9_-]{6,20}$/, "That doesn't look like a YouTube video ID.")]),
  captions: z.enum(["yes"]).optional(),
  summary: z.string().trim().max(300),
  body: z.string().max(20000),
  transcript: z.string().max(50000),
  tags: z.string().max(200),
});

async function createStory(form: FormData) {
  "use server";
  const p = createSchema.safeParse(Object.fromEntries(form));
  if (!p.success) {
    redirect(`${PATH}?error=${encodeURIComponent(p.error.issues[0]?.message ?? "Check the form.")}`);
  }
  const d = p.data;
  if (d.type !== "written" && !d.youtubeId) {
    redirect(`${PATH}?error=${encodeURIComponent("Episodes and clips need a YouTube video ID.")}`);
  }
  await adminWrite(PATH, (s) => s.from("stories").insert({
    title: d.title, slug: d.slug, type: d.type, venture_id: d.ventureId || null, youtube_id: d.youtubeId || null,
    captions_confirmed: d.captions === "yes", summary: d.summary, body: d.body, transcript: d.transcript, tags: parseTags(d.tags),
  }));
}

async function requestSignoff(form: FormData) {
  "use server";
  await adminRpc(PATH, "request_story_signoff", { p_id: z.string().uuid().parse(form.get("id")) });
}

async function setPublished(form: FormData) {
  "use server";
  const p = z.object({ id: z.string().uuid(), to: z.enum(["published", "ready", "draft"]), captions: z.enum(["yes"]).optional() })
    .parse(Object.fromEntries(form));
  const patch: Record<string, unknown> = { status: p.to };
  if (p.captions) patch.captions_confirmed = true;
  await adminWrite(PATH, (s) => s.from("stories").update(patch).eq("id", p.id));
}

async function remove(form: FormData) {
  "use server";
  const id = z.string().uuid().parse(form.get("id"));
  await adminWrite(PATH, (s) => s.from("stories").delete().eq("id", id));
}

function statusText(s: Story) {
  if (s.status === "published") return `Published ${s.published_at ? formatDate(s.published_at) : ""}`;
  if (s.status === "ready") return s.founder_signoff || !s.ventures ? "Ready to publish" : "Waiting for the founder to sign off";
  return "Draft";
}

export default async function AdminStories({ searchParams }: PageProps<"/admin/stories">) {
  await requireAdmin(PATH);
  const { error } = await searchParams;
  const supabase = await createClient();
  const [{ data: stories }, { data: ventures }] = await Promise.all([
    supabase.from("stories").select("id, slug, title, type, status, founder_signoff, captions_confirmed, published_at, ventures(name)")
      .order("created_at", { ascending: false }).returns<Story[]>(),
    supabase.from("ventures").select("id, name").order("name"),
  ]);

  return (
    <>
      <PageHeader
        title="Stories"
        intro="Stories about a venture need the founder's sign-off before they go live, and videos need captions. Changing a signed-off story means signing it off again."
      />
      {error ? <div className="mb-6"><Notice tone="error">{String(error)}</Notice></div> : null}
      <ul className="space-y-3">
        {(stories ?? []).map((s) => (
          <li key={s.id}>
            <Card className="space-y-2">
              <p className="font-semibold">{s.title} <span className="font-normal text-muted">· {typeLabels[s.type]}{s.ventures ? ` · ${s.ventures.name}` : ""} · {statusText(s)}</span></p>
              <div className="flex flex-wrap items-center gap-2">
                {s.status === "draft" ? (
                  s.ventures ? (
                    <form action={requestSignoff}><input type="hidden" name="id" value={s.id} /><Button type="submit">Ask the founder to sign off</Button></form>
                  ) : (
                    <form action={setPublished}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value="ready" /><Button type="submit" variant="secondary">Mark ready</Button></form>
                  )
                ) : null}
                {s.status === "ready" ? (
                  <form action={setPublished} className="flex items-center gap-2">
                    <input type="hidden" name="id" value={s.id} />
                    <input type="hidden" name="to" value="published" />
                    {s.type !== "written" && !s.captions_confirmed ? (
                      <label className="flex items-center gap-2 text-sm"><input type="checkbox" name="captions" value="yes" className="size-4 accent-[var(--color-accent)]" /> Captions checked</label>
                    ) : null}
                    <Button type="submit">Publish</Button>
                  </form>
                ) : null}
                {s.status === "published" ? (
                  <form action={setPublished}><input type="hidden" name="id" value={s.id} /><input type="hidden" name="to" value="ready" /><Button type="submit" variant="secondary">Unpublish</Button></form>
                ) : null}
                {s.status !== "published" ? (
                  <form action={remove}><input type="hidden" name="id" value={s.id} /><button type="submit" className="text-sm text-muted underline">Delete</button></form>
                ) : null}
              </div>
            </Card>
          </li>
        ))}
      </ul>

      <section aria-labelledby="new-h" className="mt-10">
        <h2 id="new-h" className="text-xl font-semibold">Add a story</h2>
        <form action={createStory} className="mt-4 max-w-2xl space-y-4">
          <Field label="Title" htmlFor="title"><input id="title" name="title" required maxLength={140} className={inputClass} /></Field>
          <Field label="Web address" htmlFor="slug" hint="For example tide-co-first-customer. Lower-case words and hyphens.">
            <input id="slug" name="slug" required maxLength={80} pattern="[a-z0-9]+(-[a-z0-9]+)*" aria-describedby="slug-hint" className={inputClass} />
          </Field>
          <Field label="Type" htmlFor="type">
            <select id="type" name="type" className={inputClass}>{Object.entries(typeLabels).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
          </Field>
          <Field label="Venture (if it's about one)" htmlFor="ventureId">
            <select id="ventureId" name="ventureId" defaultValue="" className={inputClass}>
              <option value="">Not about a specific venture</option>
              {(ventures ?? []).map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}
            </select>
          </Field>
          <Field label="YouTube video ID" htmlFor="youtubeId" hint="The part after v= in the link. Needed for episodes and clips.">
            <input id="youtubeId" name="youtubeId" maxLength={20} aria-describedby="youtubeId-hint" className={inputClass} />
          </Field>
          <label className="flex items-center gap-2"><input type="checkbox" name="captions" value="yes" className="size-4 accent-[var(--color-accent)]" /> The video has accurate captions</label>
          <Field label="Summary" htmlFor="summary"><textarea id="summary" name="summary" rows={2} maxLength={300} className={inputClass} /></Field>
          <Field label="Story (Markdown)" htmlFor="body"><textarea id="body" name="body" rows={8} className={inputClass} /></Field>
          <Field label="Transcript" htmlFor="transcript"><textarea id="transcript" name="transcript" rows={6} className={inputClass} /></Field>
          <Field label="Tags" htmlFor="tags" hint="Separate with commas."><input id="tags" name="tags" maxLength={200} aria-describedby="tags-hint" className={inputClass} /></Field>
          <Button type="submit">Save as draft</Button>
        </form>
      </section>
    </>
  );
}
