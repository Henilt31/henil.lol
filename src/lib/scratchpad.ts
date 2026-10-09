/**
 * The scratchpad — small thoughts, one-liners, links, fragments.
 * Add entries to the top of the array. Newest first.
 * This is intentionally a plain data file so it stays trivial to edit.
 */
export type Scratch = {
  id: string;
  date: string; // ISO
  text: string;
  link?: { href: string; label: string };
  image?: { src: string; alt: string };
};

export const scratchpad: Scratch[] = [
  {
    id: "s-001",
    date: "2026-10-10",
    text: "atlantis, from the water",
    image: { src: "/images/dubai-atlantis-night.webp", alt: "atlantis, from the water" },
  },
];
