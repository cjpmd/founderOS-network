"use server";

import { redirect } from "next/navigation";
import personas from "@/config/demo-personas.json";
import { createClient } from "@/lib/supabase/server";

/** Signs in as one of the fictional demo people. Only works when DEMO_MODE=true. */
export async function signInAsPersona(form: FormData) {
  if (process.env.DEMO_MODE !== "true" || !process.env.DEMO_PASSWORD) redirect("/");
  const persona = personas.find((p) => p.key === form.get("key"));
  if (!persona) redirect("/demo");
  const supabase = await createClient();
  await supabase.auth.signOut();
  const { error } = await supabase.auth.signInWithPassword({ email: persona.email, password: process.env.DEMO_PASSWORD });
  if (error) redirect(`/demo?error=${encodeURIComponent("That demo sign-in didn't work. Try again in a moment.")}`);
  const next = String(form.get("next") ?? "");
  redirect(next.startsWith("/") && !next.startsWith("//") ? next : persona.landing);
}
