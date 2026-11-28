"use client";

import Link from "next/link";
import { useOwner } from "./owner-state";

/** Edit controls. They appear only after the owner session is confirmed. */
export function OwnerTools({ slug }: { slug?: string }) {
  const owner = useOwner();
  if (!owner) return null;

  return (
    <div className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 font-hand text-2xl">
      <Link href="/write" className="text-accent">
        + new note
      </Link>
      {slug && (
        <Link href={`/write?note=${slug}`} className="text-accent">
          edit this note
        </Link>
      )}
      <form action="/api/owner/logout" method="post">
        <button type="submit" className="text-muted hover:text-accent">
          log out
        </button>
      </form>
    </div>
  );
}
