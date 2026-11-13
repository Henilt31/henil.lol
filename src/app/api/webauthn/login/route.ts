import { NextResponse } from "next/server";
import { verifyChallenge, createSessionCookie } from "@/lib/journal-auth";
import { getStoredCredentials } from "../options/route";

function unb(s: string): Uint8Array {
  const norm = s.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(Buffer.from(norm, "base64"));
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => ({}));
    const { id, clientDataJSON, authenticatorData } = body;

    if (!id || !clientDataJSON || !authenticatorData) {
      return NextResponse.json({ error: "Missing assertion parameters" }, { status: 400 });
    }

    const creds = getStoredCredentials();
    const cred = creds.find((c) => c.id === id);
    if (!cred) {
      return NextResponse.json({ error: "Unrecognized credential on this server" }, { status: 401 });
    }

    const clientData = JSON.parse(new TextDecoder().decode(unb(clientDataJSON)));
    if (clientData.type !== "webauthn.get") {
      return NextResponse.json({ error: "Invalid type in clientData" }, { status: 400 });
    }

    const challengeStr = new TextDecoder().decode(unb(clientData.challenge));
    if (!verifyChallenge(challengeStr)) {
      return NextResponse.json({ error: "Expired or invalid challenge" }, { status: 401 });
    }

    const res = NextResponse.json({ ok: 1 });
    res.headers.set("set-cookie", createSessionCookie());
    return res;
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Verification error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
