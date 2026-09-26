"use client";

import { useCallback, useEffect, useState } from "react";

type Zoomed = { src: string; alt: string };

/**
 * A site-wide image lightbox. Any image marked with `data-zoomable` opens in a
 * dimmed overlay when clicked, with a Close button, backdrop click, and Escape
 * to dismiss. Prefers the original `data-zoom-src` (full-resolution) over the
 * optimized thumbnail so enlarged images stay crisp.
 */
export function Lightbox() {
  const [zoomed, setZoomed] = useState<Zoomed | null>(null);
  const close = useCallback(() => setZoomed(null), []);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      const target = e.target as HTMLElement | null;
      const img = target?.closest?.("img[data-zoomable]") as HTMLImageElement | null;
      if (!img) return;
      e.preventDefault();
      const full = img.getAttribute("data-zoom-src");
      setZoomed({ src: full || img.currentSrc || img.src, alt: img.alt || "" });
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  useEffect(() => {
    if (!zoomed) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") close();
    }
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [zoomed, close]);

  if (!zoomed) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Enlarged image"
      onClick={close}
      className="reveal fixed inset-0 z-[100] flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm sm:p-8"
    >
      <button
        type="button"
        onClick={close}
        className="absolute right-4 top-4 rounded-md border border-white/25 bg-black/40 px-3 py-1.5 font-hand text-xl leading-none text-white/90 transition-colors hover:bg-black/70"
      >
        Close <span aria-hidden>✕</span>
      </button>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={zoomed.src}
        alt={zoomed.alt}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[90vh] max-w-[94vw] rounded-lg object-contain shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)]"
      />
    </div>
  );
}
