import type { Metadata } from "next";
import { cookies } from "next/headers";
import { notFound } from "next/navigation";
import Image from "next/image";
import { getPostBySlug } from "@/lib/content";
import { hasOwnerSession } from "@/lib/owner-session";
import { formatDate } from "@/lib/utils";
import { Mdx } from "@/components/mdx";
import { noteSlug } from "@/lib/publish";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "preview",
  robots: { index: false, follow: false },
};

export default async function PreviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const jar = await cookies();
  if (!(await hasOwnerSession(jar.get("owner")?.value))) notFound();

  const { slug: raw } = await params;
  const slug = noteSlug(raw);
  const post = slug ? getPostBySlug(slug) : null;
  if (!post) notFound();

  return (
    <article className="pt-4">
      <p className="mb-6 font-mono text-[0.7rem] uppercase tracking-[0.16em] text-accent">
        {post.draft ? "draft preview — only you can see this" : "owner preview"}
      </p>
      <h1 className="text-[2rem] leading-[1.15] tracking-tight text-fg sm:text-[2.5rem]">{post.title}</h1>
      {post.subtitle && <p className="mt-3 text-xl italic leading-snug text-muted">{post.subtitle}</p>}
      <p className="meta mt-5 normal-case text-faint">
        {formatDate(post.date)} · {post.readingTime} · {post.category}
      </p>
      {post.cover && (
        <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-lg border border-border">
          <Image src={post.cover} alt={post.coverAlt || post.title} fill className="object-cover" sizes="700px" />
        </div>
      )}
      <div className="reading prose mt-8">
        <Mdx source={post.content} />
      </div>
    </article>
  );
}
