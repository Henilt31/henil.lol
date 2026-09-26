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
    id: "s-009",
    date: "2026-09-25",
    text: "finally got ollama behaving. turns out the problem was me, not the model.",
  },
  {
    id: "s-008",
    date: "2026-09-24",
    text: "this UI took longer than the backend. it always does.",
  },
  {
    id: "s-007",
    date: "2026-09-22",
    text: "reading about how retrieval actually works instead of pretending I know.",
    link: { href: "https://github.com/Henilt31", label: "notes on github" },
  },
  {
    id: "s-006",
    date: "2026-09-20",
    text: "maybe local AI is just more fun. no bill, no latency anxiety, no one watching.",
  },
  {
    id: "s-005",
    date: "2026-09-18",
    text: "spent an hour naming a function. worth it.",
  },
  {
    id: "s-004",
    date: "2026-09-15",
    text: "a quiet evening, a warm terminal, and something that finally compiled.",
    image: { src: "/images/scratch-02.webp", alt: "A warm, grainy abstract scene at dusk." },
  },
  {
    id: "s-003",
    date: "2026-09-12",
    text: "need to revisit this idea when I'm less tired. writing it down so I don't lose it.",
  },
  {
    id: "s-002",
    date: "2026-09-09",
    text: "the best debugging tool is still a walk.",
  },
  {
    id: "s-001",
    date: "2026-09-06",
    text: "starting this little corner. no plan, just a place to keep things.",
    image: { src: "/images/scratch-01.webp", alt: "A deep blue grainy abstract scene at night." },
  },
];
