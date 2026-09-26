export function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="meta inline-flex items-center rounded-full border border-border bg-card px-2.5 py-0.5 normal-case text-muted">
      {children}
    </span>
  );
}
