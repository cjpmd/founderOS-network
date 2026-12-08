import type { Metadata } from "next";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { RoleForm } from "./role-form";

export const metadata: Metadata = { title: "Request a role" };

export default async function RolesPage() {
  await requireUser("/app/request-role");
  const supabase = await createClient();
  const { data: universities } = await supabase
    .from("universities")
    .select("id, name")
    .eq("is_member", true)
    .order("name");

  return (
    <>
      <PageHeader
        title="Request a role"
        intro="Module leaders are approved by their university's contact. Everything else is approved by the network team."
      />
      <RoleForm universities={universities ?? []} />
    </>
  );
}
