import { createHash, randomBytes } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { site } from "@/config/site";
import { credentialLabels } from "@/lib/format";
import { isUuid } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

const descriptions: Record<string, string> = {
  startup_financial_analysis: "Reviewed or built a financial model for a real early-stage venture as part of a credit-bearing module.",
  market_research: "Sized a market and researched customers for a real early-stage venture as part of a credit-bearing module.",
  legal_research: "Researched company structure, contracts or regulation for a real early-stage venture as part of a credit-bearing module.",
  design_thinking: "Applied design thinking to brand, product or user experience for a real venture as part of a credit-bearing module.",
  startup_consulting: "Delivered a consultancy report to a real early-stage venture as part of a credit-bearing module.",
  entrepreneurship_placement: "Completed a supervised placement with a real early-stage venture as part of a credit-bearing module.",
};

/**
 * Exports a claimed credential as Open Badges 2.0 JSON, for the student's
 * university to import into its own badge tool (Credly or Canvas
 * Credentials). The university issues the official badge; see HANDOFF.md.
 */
export async function GET(request: NextRequest, { params }: RouteContext<"/app/credentials/[id]/badge">) {
  const { id } = await params;
  if (!isUuid(id)) return new NextResponse("Not found", { status: 404 });
  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  if (!claims?.claims?.sub) return new NextResponse("Sign in first", { status: 401 });

  // RLS: students only see their own credentials.
  const { data: cred } = await supabase
    .from("credentials")
    .select("id, credential_key, claimed_at, user_id, placements(completed_at, modules(code, title, universities(name)))")
    .eq("id", id)
    .eq("user_id", claims.claims.sub)
    .maybeSingle<{
      id: string; credential_key: string; claimed_at: string; user_id: string;
      placements: { completed_at: string | null; modules: { code: string; title: string; universities: { name: string } | null } | null } | null;
    }>();
  if (!cred) return new NextResponse("Not found", { status: 404 });

  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin;
  const email = String(claims.claims.email ?? "").toLowerCase();
  const salt = randomBytes(8).toString("hex");
  const name = credentialLabels[cred.credential_key] ?? cred.credential_key;
  const assertion = {
    "@context": "https://w3id.org/openbadges/v2",
    type: "Assertion",
    id: `${origin}/credentials/${cred.id}`,
    recipient: { type: "email", hashed: true, salt, identity: `sha256$${createHash("sha256").update(email + salt).digest("hex")}` },
    issuedOn: cred.placements?.completed_at ?? cred.claimed_at,
    verification: { type: "hosted" },
    evidence: [
      {
        narrative: `Placement on ${cred.placements?.modules?.code ?? ""} ${cred.placements?.modules?.title ?? ""} at ${cred.placements?.modules?.universities?.name ?? "a member university"}, assessed by the module leader.`,
      },
    ],
    badge: {
      type: "BadgeClass",
      id: `${origin}/badges/${cred.credential_key}`,
      name,
      description: descriptions[cred.credential_key] ?? name,
      criteria: { narrative: "Awarded when the module leader confirms the student completed a credit-bearing placement with a network venture." },
      issuer: { type: "Profile", id: `${origin}/about`, name: site.name, email: site.contactEmail },
    },
  };

  await supabase.rpc("mark_credential_exported", { p_id: cred.id });
  return new NextResponse(JSON.stringify(assertion, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="${cred.credential_key}-badge.json"`,
      "Cache-Control": "no-store",
    },
  });
}
