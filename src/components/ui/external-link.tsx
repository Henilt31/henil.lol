import { cn } from "@/lib/utils";

type Props = {
  href: string;
  children: React.ReactNode;
  className?: string;
  showArrow?: boolean;
};

/** An external link with a small arrow that nudges on hover. */
export function ExternalLink({ href, children, className, showArrow = false }: Props) {
  const isMail = href.startsWith("mailto:");
  return (
    <a
      href={href}
      target={isMail ? undefined : "_blank"}
      rel={isMail ? undefined : "noopener noreferrer"}
      className={cn("group inline-flex items-center gap-1 transition-colors", className)}
    >
      <span>{children}</span>
      {showArrow && (
        <span
          aria-hidden
          className="inline-block translate-y-[-1px] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-1"
        >
          ↗
        </span>
      )}
    </a>
  );
}
