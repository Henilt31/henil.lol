import fs from "node:fs";
import path from "node:path";

/** Small thoughts. The owner room writes content/scratchpad.json; this array is the fallback. */

export type Scratch = {
  id: string;
  date: string; // ISO
  text: string;
  link?: { href: string; label: string };
  image?: { src: string; alt: string };
};

const fallback: Scratch[] = [
  {
    id: "s-001",
    date: "2026-10-10",
    text: "atlantis, from the water",
    image: { src: "/images/dubai-atlantis-night.webp", alt: "atlantis, from the water" },
  },
];

export function getScratchpad(): Scratch[] {
  try {
    const file = path.join(process.cwd(), "content", "scratchpad.json");
    if (!fs.existsSync(file)) return fallback;
    const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Scratch[];
    if (!Array.isArray(parsed)) return fallback;
    return parsed;
  } catch {
    return fallback;
  }
}
