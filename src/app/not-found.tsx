import Link from "next/link";

export default function NotFound() {
  return (
    <section className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <p className="font-mono text-sm tracking-[0.3em] text-faint">404</p>
      <h1 className="mt-6 font-hand text-4xl leading-tight text-fg sm:text-5xl">
        looks like this page
        <br />
        wandered off.
      </h1>
      <p className="mt-4 max-w-sm text-muted">
        maybe it was a draft, maybe it never existed. either way, it isn&apos;t here.
      </p>
      <Link
        href="/"
        className="group mt-8 inline-flex items-center gap-2 text-accent"
      >
        <span aria-hidden className="transition-transform duration-300 group-hover:-translate-x-1">←</span>
        <span className="ink-underline">go home</span>
      </Link>
    </section>
  );
}
