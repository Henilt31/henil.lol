import { NextResponse } from "next/server";
import { clearOwnerCookie, isHttps } from "@/lib/owner-session";

export async function POST(req: Request) {
  const res = NextResponse.redirect(new URL("/", req.url), 303);
  res.headers.set("set-cookie", clearOwnerCookie(isHttps(req)));
  return res;
}
