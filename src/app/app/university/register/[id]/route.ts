import { NextResponse } from "next/server";
import { isUuid } from "@/lib/members";
import { registerToCsv, type RegisterRow } from "@/lib/register";
import { createClient } from "@/lib/supabase/server";

/** CSV download of a university's applied-learning register. The database checks access. */
export async function GET(_request: Request, { params }: RouteContext<"/app/university/register/[id]">) {
  const { id } = await params;
  if (!isUuid(id)) return new NextResponse("Not found", { status: 404 });
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("applied_learning_register", { p_university: id });
  if (error) return new NextResponse("You can't download this register.", { status: 403 });
  const csv = registerToCsv((data ?? []) as RegisterRow[]);
  return new NextResponse(`﻿${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="applied-learning-register-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
