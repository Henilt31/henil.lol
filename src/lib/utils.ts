import { clsx, type ClassValue } from "clsx";

/** Tiny className combiner. */
export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

/** Format an ISO date as e.g. "september 26, 2026" (lowercase, editorial). */
export function formatDate(iso: string) {
  const d = new Date(iso);
  return d
    .toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
    .toLowerCase();
}

/** Short form e.g. "sep 2026". */
export function formatMonthYear(iso: string) {
  const d = new Date(iso);
  return d
    .toLocaleDateString("en-US", { year: "numeric", month: "long" })
    .toLowerCase();
}

/** Zero-padded index, e.g. 1 -> "001". */
export function pad(n: number, width = 3) {
  return String(n).padStart(width, "0");
}
