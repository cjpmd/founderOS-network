import { timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { site } from "@/config/site";
import { deliverOutbox, EMAIL_FOOTER, type OutboxRow } from "@/lib/email/deliver";
import { senderFromEnv } from "@/lib/email/sender";
import { createServiceClient } from "@/lib/supabase/service";

function authorised(request: NextRequest): boolean {
  const secret = process.env.CRON_SECRET;
  const given = request.headers.get("authorization")?.replace(/^Bearer /, "") ?? "";
  if (!secret || secret.length < 32) return false;
  const a = Buffer.from(given);
  const b = Buffer.from(secret);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** Sends a batch of queued emails. Called every few minutes by a scheduler with the CRON_SECRET. */
export async function POST(request: NextRequest) {
  if (!authorised(request)) return new NextResponse("Not found", { status: 404 });
  const supabase = createServiceClient();
  if (!supabase) return NextResponse.json({ error: "SUPABASE_SECRET_KEY isn't set." }, { status: 500 });
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin;
  const result = await deliverOutbox(
    {
      async claim(limit) {
        const { data, error } = await supabase.rpc("claim_outbox", { p_limit: limit });
        if (error) throw new Error(error.message);
        return (data ?? []) as OutboxRow[];
      },
      async mark(id, ok, provider, error) {
        await supabase.rpc("mark_outbox", { p_id: id, p_ok: ok, p_provider: provider, p_error: error ?? null });
      },
    },
    senderFromEnv(),
    EMAIL_FOOTER(site.name, origin),
  );
  return NextResponse.json(result);
}
