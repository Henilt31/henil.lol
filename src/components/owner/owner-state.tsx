"use client";

import Link from "next/link";
import { createContext, useContext, useEffect, useState } from "react";

const OwnerContext = createContext(false);

/** Checks the owner cookie after the page is already on screen. */
export function OwnerState({ children }: { children: React.ReactNode }) {
  const [owner, setOwner] = useState(false);

  useEffect(() => {
    let ignore = false;
    fetch("/api/owner/me", { cache: "no-store" })
      .then((res) => {
        if (!ignore) setOwner(res.ok);
      })
      .catch(() => {
        if (!ignore) setOwner(false);
      });
    return () => {
      ignore = true;
    };
  }, []);

  return <OwnerContext.Provider value={owner}>{children}</OwnerContext.Provider>;
}

export function useOwner() {
  return useContext(OwnerContext);
}

export function OwnerWriteLink() {
  const owner = useOwner();
  if (!owner) return null;
  return (
    <Link href="/write" className="ink-underline font-hand text-xl leading-none text-accent">
      write
    </Link>
  );
}

export function EditLink({ slug, label = "edit" }: { slug: string; label?: string }) {
  const owner = useOwner();
  if (!owner) return null;
  return (
    <Link href={`/write?note=${slug}`} className="mt-3 inline-block font-hand text-xl text-accent">
      {label}
    </Link>
  );
}
