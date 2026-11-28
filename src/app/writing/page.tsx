import type { Metadata } from "next";
import { getAllPosts, getFeaturedPost } from "@/lib/content";
import { pad } from "@/lib/utils";
import { FeaturedNote } from "@/components/writing/featured-note";
import { WritingArchive } from "@/components/writing/writing-archive";
import { OwnerTools } from "@/components/owner/owner-tools";
import { EditLink } from "@/components/owner/owner-state";
import { PageTransition } from "@/components/ui/page-transition";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = {
  title: "writing",
  description: "The full notebook — notes on building, learning, travel, and small moments.",
  alternates: { canonical: "/writing" },
};

export default function WritingPage() {
  const posts = getAllPosts();
  const featured = getFeaturedPost();
  const rest = posts.filter((p) => p.slug !== featured?.slug);

  return (
    <PageTransition>
      <header className="flex items-end justify-between pb-10 pt-4">
        <div>
          <h1 className="font-hand text-5xl leading-none text-fg">writing</h1>
          <p className="mt-3 max-w-md text-muted">
            a notebook of things I build, learn, and notice. newest at the top.
          </p>
        </div>
        <span className="meta shrink-0 text-faint">notes / {pad(posts.length, 2)}</span>
      </header>
      <OwnerTools />

      {posts.length === 0 ? (
        <EmptyArchive />
      ) : (
        <>
          {featured && (
            <Reveal>
              <div className="mb-14">
                <FeaturedNote post={featured} />
                <EditLink slug={featured.slug} />
              </div>
            </Reveal>
          )}
          {rest.length > 0 && <WritingArchive posts={rest} />}
        </>
      )}
    </PageTransition>
  );
}

function EmptyArchive() {
  return (
    <div className="rounded-lg border border-dashed border-border-strong py-20 text-center">
      <p className="font-hand text-3xl text-fg">the page is still blank.</p>
      <p className="meta mt-2 normal-case text-muted">no notes yet — the first one is on its way.</p>
    </div>
  );
}
