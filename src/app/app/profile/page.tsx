import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { PROFILE_COLUMNS, requireMember, type MemberProfile } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";
import { ProfileForm } from "./profile-form";

export const metadata: Metadata = { title: "My profile" };

export default async function ProfilePage() {
  const user = await requireMember("/app/profile");
  const supabase = await createClient();
  const { data } = await supabase.from("profiles").select(PROFILE_COLUMNS).eq("user_id", user.id).single<MemberProfile>();
  return (
    <>
      <PageHeader title="My profile" intro="This is what other members see when they browse. Hidden until you choose to show it." />
      {data ? <ProfileForm profile={data} /> : null}
    </>
  );
}
