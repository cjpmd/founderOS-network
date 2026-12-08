"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { site } from "@/config/site";
import { universities } from "@/config/universities";
import { checkEligibility, type Affiliation } from "@/lib/eligibility";
import { createClient } from "@/lib/supabase/server";
import { supabaseConfigured } from "@/lib/supabase/env";

export type JoinState = { status: "idle" | "sent" | "error"; message?: string; email?: string };

const schema = z.object({
  email: z.string().trim().toLowerCase().email(),
  displayName: z.string().trim().max(80).optional(),
  affiliation: z.enum(["student", "staff", "graduate", "partner"]),
  universitySlug: z.string().optional(),
  graduationYear: z.coerce.number().int().optional(),
  adult: z.literal("yes").optional(),
  next: z.string().optional(),
});

function safeNext(next: string | undefined): string {
  return next && next.startsWith("/") && !next.startsWith("//") ? next : "/app";
}

export async function requestMagicLink(_prev: JoinState, form: FormData): Promise<JoinState> {
  const parsed = schema.safeParse({
    email: form.get("email"),
    displayName: form.get("displayName") || undefined,
    affiliation: form.get("affiliation"),
    universitySlug: form.get("universitySlug") || undefined,
    graduationYear: form.get("graduationYear") || undefined,
    adult: form.get("adult") || undefined,
    next: form.get("next") || undefined,
  });
  if (!parsed.success) {
    return { status: "error", message: "Check your email address and choose student, staff or graduate." };
  }
  const input = parsed.data;

  const result = checkEligibility(
    {
      email: input.email,
      affiliation: input.affiliation as Affiliation,
      adultConfirmed: input.adult === "yes",
      universitySlug: input.universitySlug,
      graduationYear: input.graduationYear,
    },
    universities,
  );
  if (!result.ok) return { status: "error", message: result.reason, email: input.email };

  if (site.demoMode) {
    return {
      status: "error",
      message: "This is a demo site, so sign-up is turned off. Your details passed the eligibility checks. Use the demo sign-in to try it as a founder, student, module leader and more.",
    };
  }
  if (!supabaseConfigured()) {
    return {
      status: "error",
      message: site.previewMode
        ? "This is a preview of the website, so sign-up isn't open yet. Your details passed the eligibility checks."
        : "Sign-in isn't set up in this environment yet (Supabase isn't configured).",
    };
  }

  const h = await headers();
  const origin = process.env.NEXT_PUBLIC_SITE_URL ?? `${h.get("x-forwarded-proto") ?? "http"}://${h.get("host")}`;
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithOtp({
    email: input.email,
    options: {
      emailRedirectTo: `${origin}/auth/confirm?next=${encodeURIComponent(safeNext(input.next))}`,
      // Only used when the account is first created; the database trigger reads it.
      data: {
        adult_confirmed: true,
        affiliation: result.affiliation,
        display_name: input.displayName ?? "",
        university_slug: result.university?.slug ?? null,
        graduation_year: input.graduationYear ?? null,
      },
    },
  });
  if (error) {
    return { status: "error", message: "We couldn't send the sign-in link. Try again in a minute.", email: input.email };
  }
  return {
    status: "sent",
    email: input.email,
    message:
      result.affiliation === "partner"
        ? "Check your inbox for a sign-in link. Then tell us how you'd like to take part and the network team will review it."
        : result.needsApproval
          ? "Check your inbox for a sign-in link. Your university's team will approve your graduate membership."
          : "Check your inbox for a sign-in link.",
  };
}
