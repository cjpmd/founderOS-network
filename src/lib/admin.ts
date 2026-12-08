import "server-only";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/members";
import { createClient } from "@/lib/supabase/server";

/** Runs a database function as the signed-in admin and returns to the page, showing any error. */
export async function adminRpc(path: string, fn: string, args: Record<string, unknown>) {
  await requireAdmin(path);
  const supabase = await createClient();
  const { error } = await supabase.rpc(fn, args);
  revalidatePath(path);
  if (error) redirect(`${path}?error=${encodeURIComponent(error.message)}`);
}

/** Runs an update or insert as the signed-in admin, showing any error. */
export async function adminWrite(path: string, write: (s: Awaited<ReturnType<typeof createClient>>) => PromiseLike<{ error: { message: string } | null }>) {
  await requireAdmin(path);
  const supabase = await createClient();
  const { error } = await write(supabase);
  revalidatePath(path);
  if (error) redirect(`${path}?error=${encodeURIComponent(error.message)}`);
}
