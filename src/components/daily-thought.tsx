"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { thoughts } from "@/lib/thoughts";

const DAYS = [
  "sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday",
];

const noopSubscribe = () => () => {};

/**
 * Reads the visitor's local day + a per-day starting line. The server
 * snapshot is stable ("today" / line 0), so SSR and the first client render
 * agree; React then swaps in the real values after hydration with no warning.
 */
function useToday() {
  const day = useSyncExternalStore(
    noopSubscribe,
    () => DAYS[new Date().getDay()],
    () => "today",
  );
  const start = useSyncExternalStore(
    noopSubscribe,
    () => Math.floor(Date.now() / 86_400_000) % thoughts.length,
    () => 0,
  );
  return { day, start };
}

/**
 * A small rotating "thought" in the home hero: a different line each day,
 * drifting to the next on a gentle timer, pausable and steppable by hand.
 * Auto-rotation respects reduced-motion preferences.
 */
export function DailyThought() {
  const { day, start } = useToday();
  const [step, setStep] = useState(0);
  const [paused, setPaused] = useState(false);
  const i = (start + step) % thoughts.length;

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (paused || reduce) return;
    const t = setInterval(() => setStep((n) => n + 1), 6500);
    return () => clearInterval(t);
  }, [paused]);

  return (
    <figure className="mt-10 border-l-2 border-accent pl-5">
      <figcaption className="font-serif text-sm italic text-faint">
        a thought for {day}
      </figcaption>
      <blockquote
        key={i}
        aria-live="polite"
        className="reveal mt-1.5 font-hand text-[1.65rem] leading-snug text-accent sm:text-3xl"
      >
        {thoughts[i]}
      </blockquote>
      <div className="mt-3 flex items-center justify-end gap-5">
        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          className="font-serif text-sm italic text-faint transition-colors hover:text-fg"
          aria-pressed={paused}
        >
          {paused ? "play" : "pause"}
        </button>
        <button
          type="button"
          onClick={() => {
            setPaused(true);
            setStep((n) => n + 1);
          }}
          className="group inline-flex items-center gap-1 font-serif text-sm italic text-faint transition-colors hover:text-fg"
        >
          next
          <span
            aria-hidden
            className="transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          >
            ↗
          </span>
        </button>
      </div>
    </figure>
  );
}
