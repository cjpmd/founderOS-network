import "server-only";
import { redirect } from "next/navigation";
import { supabaseConfigured } from "./supabase/env";
import { createClient } from "./supabase/server";

export type Role = "expert" | "academic" | "university_admin" | "admin" | "funder_partner";

export type Profile = {
  user_id: string;
  display_name: string;
  university_id: string | null;
  affiliation: "student" | "staff" | "graduate" | "partner";
  membership_status: "approved" | "pending" | "not_member" | "suspended";
};

export type RoleRow = {
  id: string;
  role: Role;
  university_id: string | null;
  status: "pending" | "approved" | "declined" | "revoked";
};

export type CurrentUser = {
  id: string;
  email: string;
  profile: Profile | null;
  roles: RoleRow[];
  isMember: boolean;
  isAdmin: boolean;
  universityAdminFor: string[];
  has: (role: Role) => boolean;
};

/** The signed-in user with their profile and roles, or null. RLS limits what comes back. */
export async function getCurrentUser(): Promise<CurrentUser | null> {
  // Only swallow "not configured"; rethrow everything else, including Next's
  // own signal that the page must render per request.
  const supabase = await createClient().catch((err: unknown) => {
    if (!supabaseConfigured() && err instanceof Error && err.message.startsWith("Supabase isn't configured")) return null;
    throw err;
  });
  if (!supabase) return null;
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  const [{ data: profile }, { data: roles }] = await Promise.all([
    supabase
      .from("profiles")
      .select("user_id, display_name, university_id, affiliation, membership_status")
      .eq("user_id", claims.sub)
      .maybeSingle<Profile>(),
    supabase.from("user_roles").select("id, role, university_id, status").eq("user_id", claims.sub).returns<RoleRow[]>(),
  ]);

  const approved = (roles ?? []).filter((r) => r.status === "approved");
  return {
    id: claims.sub,
    email: String(claims.email ?? ""),
    profile: profile ?? null,
    roles: roles ?? [],
    isMember:
      profile?.membership_status === "approved" &&
      ["student", "staff", "graduate"].includes(profile.affiliation),
    isAdmin: approved.some((r) => r.role === "admin"),
    universityAdminFor: approved.filter((r) => r.role === "university_admin" && r.university_id).map((r) => r.university_id!),
    has: (role) => approved.some((r) => r.role === role),
  };
}

export async function requireUser(next = "/app"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`${process.env.DEMO_MODE === "true" ? "/demo" : "/join"}?next=${encodeURIComponent(next)}`);
  return user;
}
