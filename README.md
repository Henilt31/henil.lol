<div align="center">

# cool shit ✳

notes on technology, life, and the things worth keeping.

A personal site with the feel of a paper notebook: handwritten titles, a warm light theme, a charcoal dark theme, and an illustrated greeting that follows the visitor’s clock. Long notes live in writing. Small leftovers live on the scratchpad.

[henillol-work.vercel.app](https://henillol-work.vercel.app)

[![Next.js](https://img.shields.io/badge/Next.js-16-111111?style=flat-square&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-111111?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-111111?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-111111?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)

</div>

---

## What this is

Everyone can read the site. The homepage, the notebook, each note, and the scratchpad are prebuilt static pages, so they open without waiting on a server.

Writing, editing, and attaching pictures are private. Those controls stay off the page until the owner is signed in, and the sign-in screen is not linked from the public site.

## Stack

| | |
| --- | --- |
| App | Next.js 16, App Router, Turbopack |
| UI | React 19, TypeScript, Tailwind CSS 4 |
| Words | MDX, with remark-gfm and rehype-slug |
| Type | Newsreader, Caveat, JetBrains Mono |
| Pictures | WebP and PNG in `public/images`, served directly |
| Host | Vercel |

## Run it locally

You need Node.js 20 or newer.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build
npm run start
```

Copy `env.example` to `.env.local` when you want owner sign-in or publishing from the writing room. `.env.local` stays on your machine.

| Script | |
| --- | --- |
| `npm run dev` | Local server with Turbopack |
| `npm run build` | Production build |
| `npm run start` | Serve that build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run new:post` | Start a new note |
| `npm run gen:images` | Turn source art into WebP and PNG |
| `npm run gen:blur` | Refresh the tiny blur placeholders |

## Map

```text
content/writing/       notes, as MDX
content/scratchpad.json
public/images/         photographs and the hero drawing
scripts/               image pipeline and the new-note helper
src/app/               pages, sitemap, robots, RSS, Open Graph
src/components/        header, journal pictures, lightbox
src/lib/site.ts        name, nav, and the public URL
```

## A new note

Add a file in `content/writing/`. The frontmatter is the card and the page title:

```yaml
---
title: welcome to the lab
subtitle: what this corner of the internet is for
date: 2026-09-27
category: notes
tags: [meta, notes]
excerpt: A short note on why this place exists.
cover: /images/welcome-desk.webp
coverAlt: A desk by a window.
featured: false
draft: false
---
```

In the body, the journal components are available as MDX tags:

```mdx
<Inline src="/images/welcome-desk.webp" alt="A desk by a window." ratio="16/9" />
<Polaroid src="/images/dubai-burj-dawn.webp" alt="Burj Khalifa at dawn." caption="from the notebook" />
```

`FullBleed`, `Notebook`, `Float`, `Duo`, `Trio`, and `Gallery` sit next to those. Clicking a picture opens it. Escape, the backdrop, or Close puts it away.

Drafts stay out of the public index. Set `draft: true` and they are only visible to the signed-in owner.

## Theme, pictures, and the public URL

The theme is chosen before the page paints, from a saved choice or from the system setting. The button in the header flips it and remembers.

Photographs are already small files in `public/images`. The site serves those files directly, with a short blur while the real picture arrives, so a note does not wait on an image optimizer.

Set `NEXT_PUBLIC_SITE_URL` to the public address. It is used for the sitemap, the RSS feed, and link previews. The palettes live at the top of `src/app/globals.css`. The name and the nav live in `src/lib/site.ts`.

## Owner

The public pages never include the writing controls. After signing in, the owner lands on the homepage and can write a note, edit one, or attach a picture. A session lasts eight hours.

On a host that cannot write to disk, publishing needs `GITHUB_TOKEN` so a save can commit the note and let the site rebuild. Create a fine-grained token for this repository with Contents read and write, and keep it in the host’s environment, not in the repo.

## Deploy

The production site is on Vercel. Import the repository, set the environment variables from `env.example`, and deploy. Public pages are static. The owner routes are the only ones that run on demand.

## License

The code is here to read. The writing, the drawings, and the name **cool shit** are personal, not a template to republish as your own.

<div align="center">

built slowly, on paper-colored pixels.

</div>
