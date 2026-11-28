import { NextResponse } from "next/server";
import { hasOwnerSession, ownerCookieValue } from "@/lib/owner-session";

export async function GET(req: Request) {
  const ok = await hasOwnerSession(ownerCookieValue(req.headers.get("cookie")));
  if (!ok) return NextResponse.json({ ok: false }, { status: 401 });
  return NextResponse.json({ ok: true }, { headers: { "cache-control": "no-store" } });
}
