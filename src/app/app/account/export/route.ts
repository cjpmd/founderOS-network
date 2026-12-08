import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Everything the network holds about the signed-in person, as a JSON download. */
export async function GET() {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("export_my_data");
  if (error) return new NextResponse("Sign in to download your data.", { status: 401 });
  return new NextResponse(JSON.stringify(data, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="my-network-data-${new Date().toISOString().slice(0, 10)}.json"`,
      "Cache-Control": "no-store",
    },
  });
}
