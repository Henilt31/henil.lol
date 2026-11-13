import { NextResponse } from "next/server";
import { isOwnerRequest, verifyChallenge } from "@/lib/journal-auth";
import { getStoredCredentials } from "../options/route";

function unb(s: string): Uint8Array {
  const norm = s.replace(/-/g, "+").replace(/_/g, "/");
  return Uint8Array.from(Buffer.from(norm, "base64"));
}

export async function POST(req: Request) {
  try {
    if (!isOwnerRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json().catch(() => ({}));
    const { id, clientDataJSON, pk, alg } = body;

    if (!id || !clientDataJSON || !pk) {
      return NextResponse.json({ error: "Missing registration payload" }, { status: 400 });
    }

    const clientData = JSON.parse(new TextDecoder().decode(unb(clientDataJSON)));
    if (clientData.type !== "webauthn.create") {
      return NextResponse.json({ error: "Invalid type in clientData" }, { status: 400 });
    }

    const challengeStr = new TextDecoder().decode(unb(clientData.challenge));
    if (!verifyChallenge(challengeStr)) {
      return NextResponse.json({ error: "Expired or invalid challenge" }, { status: 400 });
    }

    const creds = getStoredCredentials();
    const existingIndex = creds.findIndex((c) => c.id === id);
    const newEntry = {
      id,
      pk,
      alg: typeof alg === "number" ? alg : -7,
      created: Date.now(),
    };

    if (existingIndex >= 0) {
      creds[existingIndex] = newEntry;
    } else {
      creds.push(newEntry);
    }

    return NextResponse.json({ ok: 1 });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Registration error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
