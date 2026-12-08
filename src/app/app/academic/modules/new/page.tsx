import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { ModuleForm } from "./module-form";

export const metadata: Metadata = { title: "Register a module" };

export default async function NewModulePage() {
  const user = await requireUser("/app/academic/modules/new");
  const academicFor = user.roles.filter((r) => r.status === "approved" && r.role === "academic" && r.university_id).map((r) => r.university_id!);
  const allowed = [...new Set([...academicFor, ...user.universityAdminFor])];
  if (!allowed.length && !user.isAdmin) redirect("/app");
  const supabase = await createClient();
  const { data: unis } = await supabase.from("universities").select("id, name").order("name");
  const options = (unis ?? []).filter((u) => user.isAdmin || allowed.includes(u.id));

  return (
    <>
      <PageHeader title="Register a module" intro="Tell us what the module assesses and when it runs. We'll suggest briefs that fit, with the reasons." />
      <ModuleForm universities={options} />
    </>
  );
}
