import { NextResponse, type NextRequest } from "next/server";
import { isLook, looksSwitchable } from "@/config/looks";

/** Sets the look for this browser and goes back to the page you were on. Demo and preview sites only. */
export async function GET(req: NextRequest, ctx: RouteContext<"/look/[name]">) {
  const { name } = await ctx.params;
  const back = req.nextUrl.searchParams.get("back") ?? "/";
  const to = new URL(back.startsWith("/") && !back.startsWith("//") ? back : "/", req.nextUrl.origin);
  const res = NextResponse.redirect(to);
  if (looksSwitchable && isLook(name)) {
    res.cookies.set("look", name, { path: "/", maxAge: 60 * 60 * 24 * 30, sameSite: "lax", httpOnly: true });
  }
  return res;
}
