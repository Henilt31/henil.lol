import { NextResponse } from "next/server";
import { isPasswordValid } from "@/lib/journal-auth";
import { isHttps, ownerSessionCookie } from "@/lib/owner-session";

const attempts = new Map<string, { count: number; lockedUntil: number }>();

function clientIp(req: Request): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export async function POST(req: Request) {
  const url = new URL(req.url);
  const form = await req.formData().catch(() => null);
  const password = String(form?.get("password") || "");

  const fail = (error: string) => {
    const back = new URL("/owner/sign-in", url);
    back.searchParams.set("error", error);
    return NextResponse.redirect(back, 303);
  };

  const ip = clientIp(req);
  const now = Date.now();
  const record = attempts.get(ip) || { count: 0, lockedUntil: 0 };
  if (record.lockedUntil > now) return fail("locked");

  if (!isPasswordValid(password)) {
    record.count += 1;
    if (record.count >= 5) record.lockedUntil = now + 15 * 60 * 1000;
    attempts.set(ip, record);
    await new Promise((resolve) => setTimeout(resolve, 600));
    return fail(record.lockedUntil > now ? "locked" : "1");
  }

  attempts.delete(ip);
  const res = NextResponse.redirect(new URL("/", url), 303);
  res.headers.set("set-cookie", await ownerSessionCookie(isHttps(req)));
  return res;
}
