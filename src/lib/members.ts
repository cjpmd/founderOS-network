import "server-only";
import { notFound, redirect } from "next/navigation";
import { requireUser, type CurrentUser } from "./auth";

/** Pages that only approved members (students, staff, graduates) can use. */
export async function requireMember(path: string): Promise<CurrentUser> {
  const user = await requireUser(path);
  if (!user.isMember) redirect("/app");
  return user;
}

export async function requireAdmin(path: string): Promise<CurrentUser> {
  const user = await requireUser(path);
  if (!user.isAdmin) notFound();
  return user;
}

export type MemberProfile = {
  user_id: string;
  display_name: string;
  university_id: string | null;
  affiliation: string;
  course_or_role: string;
  bio: string;
  links: { linkedin?: string; github?: string; portfolio?: string };
  skills: string[];
  sectors: string[];
  looking_for: string;
  hours_per_week: number | null;
  visible_in_browse: boolean;
  skill_areas: string[];
  wants_skill_areas: string[];
  founder_stage: string | null;
  min_partner_hours: number | null;
  request_ids: string[];
};

export const PROFILE_COLUMNS =
  "user_id, display_name, university_id, affiliation, course_or_role, bio, links, skills, sectors, looking_for, hours_per_week, visible_in_browse, skill_areas, wants_skill_areas, founder_stage, min_partner_hours, request_ids";

export const isUuid = (s: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(s);
