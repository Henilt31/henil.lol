/**
 * A subtle page entrance fade. CSS-only, so it works without JS and never
 * hides content. Reduced motion disables it via the global stylesheet.
 */
export function PageTransition({ children }: { children: React.ReactNode }) {
  return <div className="page-enter">{children}</div>;
}
