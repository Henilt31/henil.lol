import crypto from "node:crypto";

/** scrypt of the owner password. The password itself is not stored in source. */
const PASSWORD_SALT = "ec0150e39938c98581fe60a6fc49717f";
const PASSWORD_HASH = "55ce2c8bffcb9b28b91132a495a57f5bf6b7612d4b2c2044575008ed55203496";

export function isPasswordValid(candidate: string): boolean {
  if (typeof candidate !== "string" || candidate.length < 8 || candidate.length > 200) return false;
  const fromEnv = process.env.ADMIN_PASSWORD;
  if (fromEnv) return safeCompare(candidate, fromEnv);
  const got = crypto.scryptSync(candidate, PASSWORD_SALT, 32);
  const want = Buffer.from(PASSWORD_HASH, "hex");
  return crypto.timingSafeEqual(got, want);
}

export function getSessionSecret(): string {
  return process.env.SESSION_SECRET || "ab64cb497897d55353eb2064d7e5d9cffba34f8dd863c686a83a2ad791672b5b";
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
