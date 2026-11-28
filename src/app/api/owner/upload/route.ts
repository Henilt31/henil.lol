import { NextResponse } from "next/server";
import sharp from "sharp";
import { hasOwnerSession, ownerCookieValue } from "@/lib/owner-session";
import { storeProjectFile } from "@/lib/publish";

export const runtime = "nodejs";

const TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(req: Request) {
  if (!(await hasOwnerSession(ownerCookieValue(req.headers.get("cookie"))))) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return NextResponse.json({ error: "Choose an image." }, { status: 400 });
  if (!TYPES.has(file.type)) return NextResponse.json({ error: "Use a JPEG, PNG, WebP, or GIF." }, { status: 415 });
  if (file.size > 8_000_000) return NextResponse.json({ error: "Images need to be under 8 MB." }, { status: 413 });

  const input = Buffer.from(await file.arrayBuffer());
  const webp = await sharp(input)
    .rotate()
    .resize({ width: 2000, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toBuffer();

  const name = `${Date.now().toString(36)}-${crypto.randomUUID().slice(0, 8)}.webp`;
  const rel = `public/images/${name}`;
  const saved = await storeProjectFile(rel, webp, `image: ${name}`);
  return NextResponse.json({ ok: true, src: `/images/${name}`, ...saved });
}
