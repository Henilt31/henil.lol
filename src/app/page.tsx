import Link from "next/link";
import { getAllPosts, getFeaturedPost } from "@/lib/content";
import { currentOwner } from "@/lib/owner-session";
import { site } from "@/lib/site";
import { pad } from "@/lib/utils";
import { FeaturedNote } from "@/components/writing/featured-note";
import { WritingArchive } from "@/components/writing/writing-archive";
import { PageTransition } from "@/components/ui/page-transition";
import { Reveal } from "@/components/ui/reveal";
import { OwnerTools } from "@/components/owner/owner-tools";
import { DailyThought } from "@/components/daily-thought";
import { HeroCharacter } from "@/components/hero-character";

export default async function Home() {
  const owner = await currentOwner();
  const posts = getAllPosts({ includeDrafts: owner });
  const featured = owner ? (posts.find((post) => post.featured) ?? posts[0] ?? null) : getFeaturedPost();
  const total = posts.length;
  const rest = posts.filter((p) => p.slug !== featured?.slug);

  return (
    <PageTransition>
      {/* Hero */}
      <section className="pb-14 pt-2 sm:pt-4">
        <div className="grid items-center gap-y-8 sm:grid-cols-[1fr_auto] sm:gap-x-10">
          <div>
            <h1 className="font-hand text-[3rem] leading-[1.02] text-fg sm:text-[3.6rem]">
              hi, i&apos;m {site.name.toLowerCase()}.
            </h1>
            <p className="mt-4 max-w-md font-hand text-2xl leading-snug text-muted sm:text-[1.7rem]">
              i write about technology, life, and things i learn along the
              way.
            </p>
          </div>
          <HeroCharacter />
        </div>

        <DailyThought />
      </section>

      <hr className="notebook-rule" />

      {/* Writing */}
      <section id="writing" className="scroll-mt-24 py-14">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="font-hand text-3xl text-fg">writing</h2>
          <span className="meta text-faint">notes / {pad(total, 2)}</span>
        </div>
        <OwnerTools />

        {featured && (
          <Reveal>
            <FeaturedNote post={featured} />
            {owner && (
              <Link href={`/write?note=${featured.slug}`} className="mt-3 inline-block font-hand text-xl text-accent">
                edit
              </Link>
            )}
          </Reveal>
        )}

        {rest.length > 0 && (
          <div className="mt-14">
            <WritingArchive posts={rest} owner={owner} />
          </div>
        )}

        <Link
          href="/writing"
          className="group mt-10 inline-flex items-center gap-2 font-hand text-xl text-accent"
        >
          <span className="ink-underline">browse the notebook</span>
          <span aria-hidden className="transition-transform duration-300 group-hover:translate-x-1">→</span>
        </Link>
      </section>

      <hr className="notebook-rule" />

      {/* About — inline, no separate page */}
      <section id="about" className="scroll-mt-24 py-14">
        <div className="grid gap-x-8 gap-y-2 sm:grid-cols-[7rem_1fr]">
          <h2 className="font-hand text-2xl text-accent">about</h2>
          <p className="max-w-xl font-hand text-2xl leading-snug text-muted">
            technical notes live here alongside the rest of life: things i
            build, questions i have, and experiences i want to remember.
          </p>
        </div>
      </section>
    </PageTransition>
  );
}
