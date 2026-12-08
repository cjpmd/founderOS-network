import { NextResponse, type NextRequest } from "next/server";
import { isUuid } from "@/lib/members";
import { metricsToCsv, type MetricRow } from "@/lib/metrics";
import { createClient } from "@/lib/supabase/server";

/**
 * CSV of the network's figures, with small numbers hidden. `?university=<id>`
 * for one university. The database decides who may see which figures.
 */
export async function GET(request: NextRequest) {
  const uni = request.nextUrl.searchParams.get("university");
  if (uni && !isUuid(uni)) return new NextResponse("Not found", { status: 404 });
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("network_metrics", { p_university: uni });
  if (error) return new NextResponse("You can't download these figures.", { status: 403 });
  return new NextResponse(`﻿${metricsToCsv((data ?? []) as MetricRow[])}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="network-figures-${new Date().toISOString().slice(0, 10)}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
