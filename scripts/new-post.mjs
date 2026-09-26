#!/usr/bin/env node
// Scaffold a new journal entry:  npm run new:post "my new note"
import { writeFileSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";

const title = process.argv.slice(2).join(" ").trim();
if (!title) {
  console.error('Usage: npm run new:post "your title here"');
  process.exit(1);
}

const slug = title
  .toLowerCase()
  .replace(/[^\w\s-]/g, "")
  .replace(/\s+/g, "-")
  .replace(/-+/g, "-");

const dir = path.join(process.cwd(), "content", "writing");
mkdirSync(dir, { recursive: true });
const file = path.join(dir, `${slug}.mdx`);
if (existsSync(file)) {
  console.error(`Already exists: ${file}`);
  process.exit(1);
}

const today = new Date().toISOString().slice(0, 10);
const body = `---
title: ${title}
subtitle: a short, honest one-liner
date: ${today}
category: notes
tags: []
excerpt: One or two sentences that show up in previews, RSS and search results.
cover: /images/welcome-desk.webp
coverAlt: describe the cover image for screen readers
featured: false
draft: true
---

Start writing here. Drop photographs anywhere with the journal components:

<FullBleed src="/images/welcome-desk.webp" alt="describe it" caption="a small caption" />

Plain markdown works too — **bold**, *italic*, [links](/writing), lists, and code.
`;

writeFileSync(file, body, "utf8");
console.log(`✓ Created content/writing/${slug}.mdx (draft)`);
console.log("  Set draft: false when you're ready to publish.");
