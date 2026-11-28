import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import { getAllPosts } from "@/lib/content";
import { hasOwnerSession } from "@/lib/owner-session";
import { noteSlug } from "@/lib/publish";
import { getScratchpad } from "@/lib/scratchpad";
import { WriteRoom } from "@/components/owner/write-room";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "writing room",
  robots: { index: false, follow: false },
};

export default async function WritePage({
  searchParams,
}: {
  searchParams: Promise<{ note?: string }>;
}) {
  const jar = await cookies();
  if (!(await hasOwnerSession(jar.get("owner")?.value))) notFound();
  const query = await searchParams;
  const initialNote = noteSlug(query.note || "") ?? undefined;

  const notes = getAllPosts({ includeDrafts: true }).map((post) => ({
    slug: post.slug,
    title: post.title,
    date: post.date.slice(0, 10),
    category: post.category,
    draft: post.draft,
  }));

  return (
    <section className="pb-16 pt-2">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted">for the author</p>
          <h1 className="mt-2 font-hand text-5xl leading-none text-fg">writing room.</h1>
        </div>
        <form action="/api/owner/logout" method="post">
          <button type="submit" className="font-hand text-xl text-muted hover:text-accent">
            log out
          </button>
        </form>
      </div>
      <p className="mt-4 max-w-lg text-muted">
        Notes and pictures you save here are the site. Visitors can read them. They cannot open this page, upload, or edit.
      </p>
      <WriteRoom notes={notes} scratch={getScratchpad()} initialNote={initialNote} />
    </section>
  );
}
