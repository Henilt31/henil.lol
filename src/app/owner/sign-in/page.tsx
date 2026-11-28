import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { currentOwner } from "@/lib/owner-session";
import { PasswordField } from "@/components/owner/password-field";

export const metadata: Metadata = {
  title: "owner sign-in",
  robots: { index: false, follow: false },
};

export default async function OwnerSignIn({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await currentOwner()) redirect("/");

  const query = await searchParams;
  const message =
    query.error === "locked"
      ? "Too many tries. Wait 15 minutes, then try again."
      : query.error
        ? "That password didn't match."
        : "";

  return (
    <section className="mx-auto max-w-md pb-20 pt-6">
      <p className="font-mono text-[0.7rem] uppercase tracking-[0.18em] text-muted">for the author</p>
      <h1 className="mt-3 font-hand text-5xl leading-none text-fg">private writing room.</h1>
      <p className="mt-4 text-muted">Enter your editor password to continue.</p>

      <form action="/api/owner/session" method="post" className="mt-8 space-y-4">
        <label className="block">
          <span className="font-mono text-[0.7rem] uppercase tracking-[0.16em] text-muted">password</span>
          <PasswordField />
        </label>
        {message && <p className="text-accent">{message}</p>}
        <button
          type="submit"
          className="rounded-full border border-border-strong bg-card px-5 py-2 font-hand text-2xl text-fg transition-colors hover:border-accent hover:text-accent"
        >
          sign in
        </button>
      </form>

      <p className="mt-6 text-sm text-faint">Owner access only. Sessions expire after eight hours.</p>
    </section>
  );
}