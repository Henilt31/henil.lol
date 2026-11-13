import { NextResponse } from "next/server";
import { getAdminPassword, safeCompare, createSessionCookie } from "@/lib/journal-auth";

const attempts = new Map<string, { count: number; lockedUntil: number }>();

export async function POST(req: Request) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    const now = Date.now();
    const record = attempts.get(ip) || { count: 0, lockedUntil: 0 };

    if (record.lockedUntil > now) {
      const waitMinutes = Math.ceil((record.lockedUntil - now) / 60000);
      return NextResponse.json(
        { error: `Too many attempts. Locked for ${waitMinutes} more minute(s).` },
        { status: 429 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const password = String(body.password || "");
    const expected = getAdminPassword();

    if (safeCompare(password, expected)) {
      attempts.delete(ip);
      const res = NextResponse.json({ ok: 1 });
      res.headers.set("set-cookie", createSessionCookie());
      return res;
    }

    record.count += 1;
    if (record.count >= 5) {
      record.lockedUntil = now + 15 * 60 * 1000;
      attempts.set(ip, record);
      return NextResponse.json(
        { error: "Too many failed attempts. Locked for 15 minutes." },
        { status: 429 }
      );
    }

    attempts.set(ip, record);
    const remaining = 5 - record.count;
    return NextResponse.json(
      {
        error: `Incorrect passcode. (${remaining} attempt${remaining === 1 ? "" : "s"} left)`,
        remaining,
      },
      { status: 401 }
    );
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Authentication error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
