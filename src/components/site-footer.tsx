import Link from "next/link";
import { site } from "@/lib/site";

/** A quiet, two-part footer: the wordmark on the left, rss + journal + back-to-top on the right. */
export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border/70 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="font-hand text-xl leading-none text-fg">
          {site.wordmark} <span className="text-faint">/ a personal website</span>
        </p>
        <nav aria-label="Footer" className="flex items-center gap-6 font-hand text-lg">
          <Link href="/cool-shit" className="text-muted transition-colors hover:text-accent">
            journal
          </Link>
          <Link href="/rss.xml" className="text-muted transition-colors hover:text-accent">
            rss
          </Link>
          <a href="#top" className="group inline-flex items-center gap-1 text-muted transition-colors hover:text-accent">
            back to top
            <span aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5">↑</span>
          </a>
        </nav>
      </div>
    </footer>
  );
}
