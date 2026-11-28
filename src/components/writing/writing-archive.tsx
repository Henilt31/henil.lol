import type { PostMeta } from "@/lib/content";
import { groupByMonth } from "@/lib/content";
import { WritingCard } from "./writing-card";
import { pad } from "@/lib/utils";
import { Reveal } from "@/components/ui/reveal";

/**
 * Renders the chronological archive grouped by month.
 * `posts` should be newest-first; sequence numbers are assigned oldest = 001.
 */
export function WritingArchive({ posts, owner = false }: { posts: PostMeta[]; owner?: boolean }) {
  const total = posts.length;
  // slug -> global sequence number (oldest is 001)
  const seq = new Map<string, number>();
  posts.forEach((p, i) => seq.set(p.slug, total - i));

  const months = groupByMonth(posts);

  return (
    <div className="space-y-14">
      {months.map((month) => {
        // within a month, show oldest first so numbers read downward
        const ordered = [...month.posts].sort((a, b) => +new Date(a.date) - +new Date(b.date));
        return (
          <section key={month.key} aria-label={month.label}>
            <div className="mb-3 flex items-baseline justify-between border-b border-border-strong pb-2">
              <h3 className="font-hand text-2xl text-accent">{month.label}</h3>
              <span className="meta text-faint tabular-nums">{pad(month.posts.length, 2)}</span>
            </div>
            <ul>
              {ordered.map((post, i) => (
                <li key={post.slug}>
                  <Reveal delay={i * 0.03}>
                    <WritingCard post={post} index={seq.get(post.slug)!} owner={owner} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
