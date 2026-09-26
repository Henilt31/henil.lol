import Link from "next/link";

export function BackLink({ href = "/writing", label = "back to writing" }: { href?: string; label?: string }) {
  return (
    <Link href={href} className="group meta inline-flex items-center gap-2 normal-case text-muted hover:text-fg">
      <span aria-hidden className="inline-block transition-transform duration-300 group-hover:-translate-x-1">
        ←
      </span>
      {label}
    </Link>
  );
}
