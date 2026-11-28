import { NextResponse } from "next/server";
import { hasOwnerSession, ownerCookieValue } from "@/lib/owner-session";
import { storeProjectFile } from "@/lib/publish";
import type { Scratch } from "@/lib/scratchpad";

function clean(input: unknown): Scratch[] | null {
  if (!Array.isArray(input) || input.length > 80) return null;
  const items: Scratch[] = [];
  for (const row of input) {
    if (!row || typeof row !== "object") return null;
    const item = row as Scratch;
    const text = String(item.text || "").trim().slice(0, 500);
    const id = String(item.id || "").trim().slice(0, 40);
    const date = String(item.date || "").slice(0, 10);
    if (!text || !id || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
    const next: Scratch = { id, date, text };
    if (item.image?.src && item.image.src.startsWith("/images/") && !item.image.src.includes("..")) {
      next.image = { src: item.image.src.slice(0, 240), alt: String(item.image.alt || text).slice(0, 240) };
    }
    if (item.link?.href && /^https?:\/\//.test(item.link.href)) {
      next.link = { href: item.link.href.slice(0, 400), label: String(item.link.label || "link").slice(0, 80) };
    }
    items.push(next);
  }
  return items;
}

export async function POST(req: Request) {
  if (!(await hasOwnerSession(ownerCookieValue(req.headers.get("cookie"))))) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }
  const body = (await req.json().catch(() => null)) as { items?: unknown } | null;
  const items = clean(body?.items);
  if (!items) return NextResponse.json({ error: "That scratchpad couldn't be saved." }, { status: 400 });
  const saved = await storeProjectFile(
    "content/scratchpad.json",
    JSON.stringify(items, null, 2) + "\n",
    "scratchpad",
  );
  return NextResponse.json({ ok: true, ...saved });
}
