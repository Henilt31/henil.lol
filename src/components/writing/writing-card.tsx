import Link from "next/link";
import type { PostMeta } from "@/lib/content";
import { pad } from "@/lib/utils";

/** A single archive entry — number, title, subtitle, meta, and a nudging arrow. */
export function WritingCard({ post, index, owner = false }: { post: PostMeta; index: number; owner?: boolean }) {
  return (
    <div className="group grid grid-cols-[2.5rem_1fr_auto] items-baseline gap-x-4 gap-y-1 border-b border-border/60 py-4">
    <Link
      href={`/writing/${post.slug}`}
      className="contents"
    >
      <span className="meta pt-1 text-faint tabular-nums">{pad(index)}</span>
      <span className="min-w-0">
        <span className="block font-hand text-2xl leading-tight text-fg">
          <span className="ink-underline">{post.title}</span>
        </span>
        {post.subtitle && (
          <span className="mt-1 block text-[0.98rem] italic leading-snug text-muted">{post.subtitle}</span>
        )}
        <span className="meta mt-1.5 block normal-case text-faint">
          {post.category} · {post.readingTime}
        </span>
      </span>
      <span
        aria-hidden
        className="pt-1 text-muted transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-accent"
      >
        ↗
      </span>
    </Link>
    {owner && (
      <Link href={`/write?note=${post.slug}`} className="col-start-2 pb-1 font-hand text-xl text-accent">
        edit
      </Link>
    )}
    </div>
  );
}
