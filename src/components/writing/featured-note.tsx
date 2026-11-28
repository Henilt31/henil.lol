import Link from "next/link";
import Image from "next/image";
import type { PostMeta } from "@/lib/content";
import { blurMap } from "@/lib/blur-map";

/** The "fresh off the page" featured note — open on the paper, with a
 *  taped-in polaroid pulled "from the notebook". */
export function FeaturedNote({ post }: { post: PostMeta }) {
  const photo = post.polaroid ?? post.cover;
  return (
    <Link
      href={`/writing/${post.slug}`}
      className="group grid items-center gap-8 sm:grid-cols-[1fr_auto] sm:gap-12"
    >
      <div>
        <span className="inline-flex items-center gap-1.5 font-hand text-xl text-accent">
          <span aria-hidden>✳</span> fresh off the page
        </span>
        <h3 className="mt-3 flex items-center gap-3 font-hand text-[2.8rem] leading-none text-fg">
          <span aria-hidden className="text-[1.7rem]">💻</span>
          <span className="transition-colors group-hover:text-accent">{post.title}</span>
        </h3>
        {post.subtitle && (
          <p className="mt-3 max-w-md text-lg leading-snug text-muted">{post.subtitle}</p>
        )}
        <p className="meta mt-5 normal-case text-faint">
          {post.category} · {post.readingTime}
        </p>
        <span className="mt-5 inline-flex items-center gap-1 font-mono text-[0.72rem] tracking-[0.06em] text-accent">
          read the note
          <span
            aria-hidden
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            ↗
          </span>
        </span>
      </div>

      {photo && (
        <figure className="mx-auto w-[15rem] max-w-full rotate-[2.5deg] rounded-[3px] border border-border bg-card p-3 pb-8 shadow-[0_16px_36px_-18px_rgba(24,20,12,0.55)] transition-transform duration-500 group-hover:rotate-0">
          <div className="relative aspect-[4/5] overflow-hidden rounded-[2px]">
            <Image
              src={photo}
              alt={post.coverAlt ?? ""}
              fill
              priority
              sizes="240px"
              placeholder={blurMap[photo] ? "blur" : "empty"}
              blurDataURL={blurMap[photo]}
              className="object-cover"
            />
          </div>
          <figcaption className="mt-3 text-center font-hand text-lg leading-none text-muted">
            from the notebook
          </figcaption>
        </figure>
      )}
    </Link>
  );
}
