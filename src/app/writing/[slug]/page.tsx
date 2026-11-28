import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import { getAllPosts, getPostBySlug } from "@/lib/content";
import { site } from "@/lib/site";
import { formatDate } from "@/lib/utils";
import { Mdx } from "@/components/mdx";
import { Tag } from "@/components/ui/tag";
import { BackLink } from "@/components/ui/back-link";
import { OwnerTools } from "@/components/owner/owner-tools";
import { ReadingProgress } from "@/components/ui/reading-progress";
import { PageTransition } from "@/components/ui/page-transition";
import { blurMap } from "@/lib/blur-map";

export function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post || post.draft) return {};
  const url = `${site.url}/writing/${post.slug}`;
  return {
    title: post.title,
    description: post.excerpt ?? post.subtitle,
    alternates: { canonical: `/writing/${post.slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt ?? post.subtitle,
      url,
      publishedTime: post.date,
      authors: [site.author],
      tags: post.tags,
    },
    twitter: { card: "summary_large_image", title: post.title, description: post.excerpt },
  };
}

export default async function JournalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = getPostBySlug(slug);
  if (!post || post.draft) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt ?? post.subtitle,
    datePublished: post.date,
    dateModified: post.date,
    author: { "@type": "Person", name: site.author, url: site.url },
    image: post.cover ? `${site.url}${post.cover}` : undefined,
    url: `${site.url}/writing/${post.slug}`,
    keywords: post.tags.join(", "),
  };

  return (
    <PageTransition>
      <ReadingProgress />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <article className="pt-4">
        <OwnerTools slug={post.slug} />
        <header className="mb-8">
          {post.demo && (
            <span className="label mb-4 inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-2.5 py-1 text-faint">
              <span aria-hidden className="text-accent-2">✳</span> sample note
            </span>
          )}
          <h1 className="text-[2rem] leading-[1.15] tracking-tight text-fg sm:text-[2.5rem]">
            {post.title}
          </h1>
          {post.subtitle && <p className="mt-3 text-xl italic leading-snug text-muted">{post.subtitle}</p>}
          <div className="meta mt-5 flex flex-wrap items-center gap-x-3 gap-y-1 normal-case text-faint">
            <time dateTime={post.date}>{formatDate(post.date)}</time>
            <span aria-hidden>·</span>
            <span>{post.readingTime}</span>
            <span aria-hidden>·</span>
            <span>{post.category}</span>
          </div>
        </header>

        {post.cover && (
          <figure className="mb-10">
            <div className="relative aspect-[16/9] overflow-hidden rounded-lg border border-border-strong/70 shadow-[0_12px_34px_-20px_rgba(24,20,12,0.5)]">
              <Image
                src={post.cover}
                alt={post.coverAlt ?? post.title}
                fill
                priority
                sizes="(min-width: 768px) 700px, 100vw"
                placeholder={blurMap[post.cover] ? "blur" : "empty"}
                blurDataURL={blurMap[post.cover]}
                data-zoomable
                data-zoom-src={post.cover}
                className="cursor-zoom-in object-cover"
              />
            </div>
          </figure>
        )}

        <div className="reading prose">
          <Mdx source={post.content} />
        </div>

        {post.tags.length > 0 && (
          <div className="mt-12 flex flex-wrap gap-2">
            {post.tags.map((t) => (
              <Tag key={t}>#{t}</Tag>
            ))}
          </div>
        )}

        <div className="mt-10 border-t border-border pt-6">
          <BackLink />
        </div>
      </article>
    </PageTransition>
  );
}
