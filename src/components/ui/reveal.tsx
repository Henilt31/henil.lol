import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
};

/**
 * A gentle entrance fade-and-rise. Pure CSS (server component) so it ships no
 * JS, works without hydration, and always settles visible. Reduced motion
 * disables it via the global stylesheet.
 */
export function Reveal({ children, className, delay = 0 }: Props) {
  return (
    <div className={cn("reveal", className)} style={{ animationDelay: `${delay}s` }}>
      {children}
    </div>
  );
}
