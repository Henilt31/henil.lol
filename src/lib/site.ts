/**
 * Central site configuration. Edit these values to change global content —
 * no component edits required.
 */
export const site = {
  name: "Henil",
  wordmark: "cool shit",
  title: "cool shit — a personal corner of the internet",
  tagline: "notes on building, learning & the space between",
  description:
    "Henil's personal internet space — a developer's notebook on AI systems, tooling, experiments, and small moments worth remembering.",
  author: "Henil",
  role: "AI Systems Builder · CS student",
  // Set NEXT_PUBLIC_SITE_URL in the environment for production.
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://henil.lol").replace(/\/$/, ""),
  locale: "en-US",
  timezone: "Asia/Kolkata",
  social: {
    github: "https://github.com/Henilt31",
    email: "mailto:hello@henil.lol",
  },
  nav: [
    { href: "/writing", label: "writing" },
    { href: "/scratchpad", label: "scratchpad" },
  ],
} as const;

export type Site = typeof site;
