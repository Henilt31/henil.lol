import matter from "gray-matter";
import { NextResponse } from "next/server";
import { getPostBySlug } from "@/lib/content";
import { hasOwnerSession, ownerCookieValue } from "@/lib/owner-session";
import { noteSlug, removeProjectFile, storeProjectFile } from "@/lib/publish";

async function allowed(req: Request) {
  return hasOwnerSession(ownerCookieValue(req.headers.get("cookie")));
}

function fileFor(slug: string) {
  return `content/writing/${slug}.mdx`;
}

export async function GET(req: Request) {
  if (!(await allowed(req))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const slug = noteSlug(new URL(req.url).searchParams.get("slug") || "");
  if (!slug) return NextResponse.json({ error: "Unknown note." }, { status: 404 });
  const post = getPostBySlug(slug);
  if (!post) return NextResponse.json({ error: "Unknown note." }, { status: 404 });
  return NextResponse.json({
    slug: post.slug,
    title: post.title,
    subtitle: post.subtitle ?? "",
    excerpt: post.excerpt ?? "",
    date: post.date.slice(0, 10),
    category: post.category,
    tags: post.tags.join(", "),
    cover: post.cover ?? "",
    coverAlt: post.coverAlt ?? "",
    polaroid: post.polaroid ?? "",
    featured: post.featured,
    draft: post.draft,
    demo: post.demo,
    content: post.content,
  });
}

type Incoming = {
  slug?: string;
  title?: string;
  subtitle?: string;
  excerpt?: string;
  date?: string;
  category?: string;
  tags?: string;
  cover?: string;
  coverAlt?: string;
  polaroid?: string;
  featured?: boolean;
  draft?: boolean;
  demo?: boolean;
  content?: string;
};

function text(value: unknown, max: number): string {
  return String(value ?? "").replace(/\r\n/g, "\n").slice(0, max);
}

export async function POST(req: Request) {
  if (!(await allowed(req))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const body = (await req.json().catch(() => null)) as Incoming | null;
  if (!body) return NextResponse.json({ error: "Bad note." }, { status: 400 });

  const slug = noteSlug(body.slug || body.title || "");
  const title = text(body.title, 160).trim();
  const content = text(body.content, 200_000);
  if (!slug || !title) return NextResponse.json({ error: "A note needs a title." }, { status: 400 });

  const date = /^\d{4}-\d{2}-\d{2}$/.test(text(body.date, 10))
    ? text(body.date, 10)
    : new Date().toISOString().slice(0, 10);
  const tags = text(body.tags, 300)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean)
    .slice(0, 12);

  const data: Record<string, unknown> = {
    title,
    subtitle: text(body.subtitle, 240).trim(),
    excerpt: text(body.excerpt, 400).trim(),
    date,
    category: text(body.category, 40).trim() || "notes",
    tags,
    cover: text(body.cover, 240).trim(),
    coverAlt: text(body.coverAlt, 240).trim(),
    polaroid: text(body.polaroid, 240).trim(),
    featured: Boolean(body.featured),
    draft: Boolean(body.draft),
    demo: Boolean(body.demo),
  };
  for (const [key, value] of Object.entries(data)) {
    if (value === "" || (Array.isArray(value) && value.length === 0)) delete data[key];
  }

  const raw = matter.stringify(content.replace(/^\n+/, "").replace(/\s+$/, "") + "\n", data);
  const saved = await storeProjectFile(fileFor(slug), raw, `writing: ${slug}`);
  return NextResponse.json({ ok: true, slug, ...saved });
}

export async function DELETE(req: Request) {
  if (!(await allowed(req))) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const slug = noteSlug(new URL(req.url).searchParams.get("slug") || "");
  if (!slug || !getPostBySlug(slug)) return NextResponse.json({ error: "Unknown note." }, { status: 404 });
  const saved = await removeProjectFile(fileFor(slug), `writing: remove ${slug}`);
  return NextResponse.json({ ok: true, ...saved });
}
