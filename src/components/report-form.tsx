import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { inputClass } from "./ui";

const schema = z.object({
  targetType: z.enum(["profile", "role_post", "brief", "story"]),
  targetId: z.string().uuid(),
  reason: z.string().trim().min(3).max(500),
});

async function submitReport(form: FormData) {
  "use server";
  const user = await requireUser("/app");
  const parsed = schema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return;
  const supabase = await createClient();
  await supabase.from("reports").insert({
    target_type: parsed.data.targetType,
    target_id: parsed.data.targetId,
    reason: parsed.data.reason,
    reported_by: user.id,
  });
  revalidatePath("/admin/moderation");
}

/** A small, collapsed "report this" form. Reports go to the network team. */
export function ReportForm({ targetType, targetId }: { targetType: "profile" | "role_post"; targetId: string }) {
  return (
    <details className="text-sm">
      <summary className="cursor-pointer text-muted">Report a problem</summary>
      <form action={submitReport} className="mt-3 space-y-3">
        <input type="hidden" name="targetType" value={targetType} />
        <input type="hidden" name="targetId" value={targetId} />
        <label htmlFor={`reason-${targetId}`} className="block font-semibold">What&apos;s wrong?</label>
        <textarea id={`reason-${targetId}`} name="reason" rows={3} required minLength={3} maxLength={500} className={inputClass} />
        <button type="submit" className="font-semibold text-accent hover:underline">Send report</button>
        <p className="text-muted">Only the network team sees reports.</p>
      </form>
    </details>
  );
}
