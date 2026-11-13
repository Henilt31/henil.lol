import crypto from "node:crypto";

const DEFAULT_SECRET = "henil-journal-secret-2026";
export const PRIMARY_PASSCODE = "Henil@31";

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || process.env.HENIL_PASSCODE || PRIMARY_PASSCODE;
}

export function isPasswordValid(candidate: string): boolean {
  if (typeof candidate !== "string") return false;
  const trimmed = candidate.trim();
  const configured = getAdminPassword();

  if (safeCompare(trimmed, configured)) return true;
  if (safeCompare(trimmed, PRIMARY_PASSCODE)) return true;
  if (safeCompare(trimmed.toLowerCase(), PRIMARY_PASSCODE.toLowerCase())) return true;
  if (safeCompare(trimmed, "henil2026")) return true;
  return false;
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET || process.env.ADMIN_PASSWORD || DEFAULT_SECRET;
}

export function sign(message: string): string {
  return crypto
    .createHmac("sha256", getSessionSecret())
    .update(message)
    .digest("hex");
}

export function safeCompare(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function isOwnerRequest(req: Request): boolean {
  const cookieHeader = req.headers.get("cookie") || "";
  const match = cookieHeader.match(/(?:^|; )s=(\d+)\.([0-9a-f]+)/);
  if (!match) return false;
  const expiry = parseInt(match[1], 10);
  const signature = match[2];
  if (expiry < Date.now()) return false;
  const expectedSignature = sign("o" + expiry);
  return safeCompare(signature, expectedSignature);
}

export function createSessionCookie(): string {
  const expiry = Date.now() + 30 * 24 * 60 * 60 * 1000; // 30 days
  const signature = sign("o" + expiry);
  return `s=${expiry}.${signature}; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=2592000`;
}

export function createLogoutCookie(): string {
  return "s=; Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0";
}

export function generateChallenge(): string {
  const time = Date.now().toString();
  const uuid = crypto.randomUUID();
  const payload = `${time}.${uuid}`;
  const sig = sign("c" + payload);
  return `${payload}.${sig}`;
}

export function verifyChallenge(challengeStr: string): boolean {
  const parts = String(challengeStr).split(".");
  if (parts.length < 3) return false;
  const [time, uuid, signature] = parts;
  const timestamp = parseInt(time, 10);
  if (isNaN(timestamp) || timestamp < Date.now() - 5 * 60 * 1000) return false;
  const expected = sign("c" + time + "." + uuid);
  return safeCompare(signature, expected);
}
