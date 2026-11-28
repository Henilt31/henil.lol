import Link from "next/link";
import { site } from "@/lib/site";
import { currentOwner } from "@/lib/owner-session";
import { ThemeToggle } from "./theme-toggle";
import { cn } from "@/lib/utils";

export async function SiteHeader() {
  const owner = await currentOwner();
  return (
    <header className="mb-12 pt-7 sm:pt-9">
      <div className="flex items-center justify-between">
        <Link
          href="/"
          className="group inline-flex items-baseline gap-2"
          aria-label={`${site.name} — home`}
        >
          <span className="font-hand text-[2rem] leading-none text-fg transition-colors group-hover:text-accent">{site.wordmark}</span>
          <span aria-hidden className="text-accent-2 transition-transform duration-300 group-hover:rotate-12">
            ✳
          </span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-5 sm:gap-7">
          {site.nav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "ink-underline font-hand text-xl leading-none text-muted transition-colors hover:text-accent",
              )}
            >
              {item.label}
            </Link>
          ))}
          {owner && (
            <Link
              href="/write"
              className="ink-underline font-hand text-xl leading-none text-accent"
            >
              write
            </Link>
          )}
          <span aria-hidden className="h-4 w-px bg-border-strong" />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
