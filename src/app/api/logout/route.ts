import { NextResponse } from "next/server";
import { createLogoutCookie } from "@/lib/journal-auth";

export async function POST() {
  const res = NextResponse.json({ ok: 1 });
  res.headers.set("set-cookie", createLogoutCookie());
  return res;
}
