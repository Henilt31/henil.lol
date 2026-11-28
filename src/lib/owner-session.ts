/** Owner session cookie. Eight hours, httpOnly, checked before any write. */

const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;
const EIGHT_HOURS_SEC = 8 * 60 * 60;

export function ownerSecret(): string {
  return process.env.SESSION_SECRET || "ab64cb497897d55353eb2064d7e5d9cffba34f8dd863c686a83a2ad791672b5b";
}

async function hmac(message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(ownerSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(message));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function same(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function hasOwnerSession(cookie: string | undefined | null): Promise<boolean> {
  if (!cookie) return false;
  const match = cookie.match(/^(\d+)\.([0-9a-f]+)$/);
  if (!match) return false;
  const expiry = Number(match[1]);
  if (!Number.isFinite(expiry) || expiry < Date.now()) return false;
  const expected = await hmac(`owner:${expiry}`);
  return same(expected, match[2]);
}

export async function ownerSessionCookie(secure: boolean): Promise<string> {
  const expiry = Date.now() + EIGHT_HOURS_MS;
  const signature = await hmac(`owner:${expiry}`);
  const parts = [
    `owner=${expiry}.${signature}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${EIGHT_HOURS_SEC}`,
  ];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export function clearOwnerCookie(secure: boolean): string {
  const parts = ["owner=", "Path=/", "HttpOnly", "SameSite=Lax", "Max-Age=0"];
  if (secure) parts.push("Secure");
  return parts.join("; ");
}

export async function currentOwner(): Promise<boolean> {
  const { cookies } = await import("next/headers");
  const jar = await cookies();
  return hasOwnerSession(jar.get("owner")?.value);
}

/** Only send the owner back into the private writing routes. */
export function safeNext(value: string | null | undefined): string {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\") || value.includes("://")) {
    return "/write";
  }
  const allowed = ["/write", "/preview", "/keystatic"];
  if (allowed.some((path) => value === path || value.startsWith(`${path}/`))) return value;
  return "/write";
}

export function ownerCookieValue(header: string | null): string | undefined {
  const match = (header || "").match(/(?:^|; )owner=([^;]+)/);
  return match?.[1];
}

export function isHttps(req: Request): boolean {
  const forwarded = req.headers.get("x-forwarded-proto");
  if (forwarded) return forwarded.split(",")[0].trim() === "https";
  return new URL(req.url).protocol === "https:";
}
