import { NextResponse } from "next/server";
import { isPasswordValid, createSessionCookie } from "@/lib/journal-auth";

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

    if (isPasswordValid(password)) {
      attempts.delete(ip);
      const res = NextResponse.json({ ok: 1, message: "Welcome Henil!" });
      res.headers.set("set-cookie", createSessionCookie());
      return res;
    }

    record.count += 1;
    if (record.count >= 8) {
      record.lockedUntil = now + 15 * 60 * 1000;
      attempts.set(ip, record);
      return NextResponse.json(
        { error: "Too many failed attempts. Locked for 15 minutes." },
        { status: 429 }
      );
    }

    attempts.set(ip, record);
    const remaining = Math.max(1, 8 - record.count);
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
