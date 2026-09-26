export default function Loading() {
  return (
    <div className="animate-pulse pt-4" aria-hidden>
      <div className="h-10 w-40 rounded bg-border/60" />
      <div className="mt-8 h-48 w-full rounded-lg bg-border/40" />
      <div className="mt-8 space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-4 w-full rounded bg-border/40" />
        ))}
      </div>
    </div>
  );
}
