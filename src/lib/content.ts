import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import readingTime from "reading-time";

const WRITING_DIR = path.join(process.cwd(), "content", "writing");

export type PostMeta = {
  slug: string;
  title: string;
  subtitle?: string;
  excerpt?: string;
  date: string; // ISO
  category: string;
  tags: string[];
  cover?: string;
  coverAlt?: string;
  polaroid?: string; // optional portrait used for the featured polaroid
  featured: boolean;
  draft: boolean;
  demo: boolean;
  readingTime: string; // e.g. "4 min read"
  readingMinutes: number;
};

export type Post = PostMeta & { content: string };

function readRaw(slug: string): { data: Record<string, unknown>; content: string } | null {
  const file = path.join(WRITING_DIR, `${slug}.mdx`);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf8");
  return matter(raw);
}

function toMeta(slug: string, data: Record<string, unknown>, content: string): PostMeta {
  const stats = readingTime(content);
  return {
    slug: (data.slug as string) || slug,
    title: (data.title as string) ?? "untitled",
    subtitle: data.subtitle as string | undefined,
    excerpt: data.excerpt as string | undefined,
    date: new Date((data.date as string) ?? Date.now()).toISOString(),
    category: (data.category as string) ?? "notes",
    tags: (data.tags as string[]) ?? [],
    cover: data.cover as string | undefined,
    coverAlt: (data.coverAlt as string) ?? "",
    polaroid: data.polaroid as string | undefined,
    featured: Boolean(data.featured),
    draft: Boolean(data.draft),
    demo: Boolean(data.demo),
    readingTime: `${Math.max(1, Math.round(stats.minutes))} min read`,
    readingMinutes: Math.max(1, Math.round(stats.minutes)),
  };
}

/** Every slug that has a .mdx file (drafts included). */
export function getSlugs(): string[] {
  if (!fs.existsSync(WRITING_DIR)) return [];
  return fs
    .readdirSync(WRITING_DIR)
    .filter((f) => f.endsWith(".mdx"))
    .map((f) => f.replace(/\.mdx$/, ""));
}

/** Published posts, newest first. Pass `{ includeDrafts: true }` for the owner room. */
export function getAllPosts(opts?: { includeDrafts?: boolean }): PostMeta[] {
  const includeDrafts = opts?.includeDrafts ?? process.env.INCLUDE_DRAFTS === "1";
  return getSlugs()
    .map((slug) => {
      const raw = readRaw(slug);
      if (!raw) return null;
      return toMeta(slug, raw.data, raw.content);
    })
    .filter((p): p is PostMeta => !!p && (includeDrafts || !p.draft))
    .sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export function getPostBySlug(slug: string): Post | null {
  const raw = readRaw(slug);
  if (!raw) return null;
  const meta = toMeta(slug, raw.data, raw.content);
  return { ...meta, content: raw.content };
}

/** The featured post, or the newest one as a fallback. */
export function getFeaturedPost(): PostMeta | null {
  const posts = getAllPosts();
  if (posts.length === 0) return null;
  return posts.find((p) => p.featured) ?? posts[0];
}

export type MonthGroup = { key: string; label: string; posts: PostMeta[] };

/** Group posts by month (newest month first) for the archive view. */
export function groupByMonth(posts: PostMeta[]): MonthGroup[] {
  const groups = new Map<string, PostMeta[]>();
  for (const p of posts) {
    const d = new Date(p.date);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(p);
  }
  return [...groups.entries()]
    .sort((a, b) => (a[0] < b[0] ? 1 : -1))
    .map(([key, posts]) => {
      const [y, m] = key.split("-").map(Number);
      const label = new Date(y, m - 1, 1)
        .toLocaleDateString("en-US", { month: "long", year: "numeric" })
        .toLowerCase();
      return { key, label, posts };
    });
}
