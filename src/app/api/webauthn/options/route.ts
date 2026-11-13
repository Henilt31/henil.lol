import { NextResponse } from "next/server";
import { generateChallenge, isOwnerRequest } from "@/lib/journal-auth";

// In-memory credential registry for registered authenticators
export interface StoredCredential {
  id: string;
  pk: string;
  alg: number;
  created: number;
}

declare global {
  // eslint-disable-next-line no-var
  var __webauthnCredentials: StoredCredential[] | undefined;
}

export function getStoredCredentials(): StoredCredential[] {
  if (!globalThis.__webauthnCredentials) {
    globalThis.__webauthnCredentials = [];
  }
  return globalThis.__webauthnCredentials;
}

export async function POST(req: Request) {
  try {
    const url = new URL(req.url);
    const body = await req.json().catch(() => ({}));
    const hostname = url.hostname;

    if (body.kind === "create" && !isOwnerRequest(req)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const creds = getStoredCredentials();
    const challenge = generateChallenge();

    return NextResponse.json({
      challenge,
      rpId: hostname,
      ids: creds.map((c) => c.id),
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : "Error generating options";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
