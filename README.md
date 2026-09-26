<div align="center">

# cool shit ✳

### a personal corner of the internet — *notes on building, learning & the space between*

A hand-crafted personal website and developer's notebook: writing, a scratchpad,
and small moments worth remembering. Warm editorial design, a live illustrated
greeting, and an MDX-powered journal — built to feel like paper, not a template.

[![Next.js](https://img.shields.io/badge/Next.js-16-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MDX](https://img.shields.io/badge/MDX-3-1B1F24?style=for-the-badge&logo=mdx&logoColor=white)](https://mdxjs.com/)

[![Turbopack](https://img.shields.io/badge/Turbopack-enabled-EF4444?style=flat-square&logo=turbopack&logoColor=white)](https://turbo.build/pack)
[![Deployed on Vercel](https://img.shields.io/badge/Vercel-ready-000000?style=flat-square&logo=vercel&logoColor=white)](https://vercel.com/)
[![Node](https://img.shields.io/badge/Node-%E2%89%A520-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
![Status](https://img.shields.io/badge/status-actively_tinkered-brightgreen?style=flat-square)
![Made with love](https://img.shields.io/badge/made_with-%E2%9D%A4-ff69b4?style=flat-square)

</div>

---

## ✳ Overview

`cool shit` is my personal website — part portfolio, part public lab notebook.
It's a statically-generated Next.js app with a warm, editorial "paper" aesthetic:
a handwritten display face, a soft grain texture, notebook rules, and an
illustrated character in the hero that greets you by your own clock. Long-form
posts live in **writing**, quick offcuts in the **scratchpad**, and everything
is authored in MDX with a rich set of journal media components.

- 🎨 **Editorial, notebook-inspired design** — warm paper light theme + charcoal dark theme, not a plain inversion.
- 🕒 **Live illustrated greeting** — the hero character says *good morning / afternoon / evening / night* based on the visitor's local time (hydration-safe via `useSyncExternalStore`).
- ✍️ **MDX journal** — write posts in Markdown with custom media components (full-bleed, notebook, polaroid, floated, duo, trio, gallery).
- 🖼️ **Site-wide image lightbox** — click any image to zoom; close with a button, backdrop click, or `Escape`.
- 🌗 **Flash-free theme switching** — theme is resolved before paint via an inline script; respects `prefers-color-scheme`.
- ⚡ **Fully static & fast** — SSG for every route, local image optimization (AVIF/WebP) with blur placeholders.
- 🔎 **SEO out of the box** — per-page metadata, generated OG images, `sitemap.xml`, `robots.txt`, and an RSS feed.
- 🔐 **Sensible security headers** — HSTS, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, and a locked-down `Permissions-Policy`.

## 🧰 Tech Stack

| Area | Choice |
| --- | --- |
| Framework | [Next.js 16](https://nextjs.org/) (App Router, Turbopack, SSG) |
| Language | [TypeScript](https://www.typescriptlang.org/) |
| UI | [React 19](https://react.dev/) |
| Styling | [Tailwind CSS v4](https://tailwindcss.com/) (CSS-first `@theme`) + CSS custom properties |
| Content | [MDX](https://mdxjs.com/) via `@mdx-js/mdx`, `remark-gfm`, `rehype-slug`, `gray-matter` |
| Fonts | `next/font` — Newsreader (serif), Caveat (hand), JetBrains Mono (mono) |
| Images | `next/image` + [sharp](https://sharp.pixelplumbing.com/) for the local asset pipeline |
| Deploy | [Vercel](https://vercel.com/) (or any Node host) |

## 🚀 Getting Started

**Prerequisites:** Node.js ≥ 20 and npm.

```bash
# 1. install dependencies
npm install

# 2. start the dev server (Turbopack)
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the site. Edit any
file under `src/` and the page hot-reloads.

```bash
# production build + local preview
npm run build
npm run start
```

## 📜 Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Start the local dev server (Turbopack) |
| `npm run build` | Production build (static export of all routes) |
| `npm run start` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check with `tsc --noEmit` |
| `npm run gen:blur` | Regenerate tiny blur placeholders for every image in `public/images` |
| `npm run gen:images` | Process source art into optimized WebP/PNG assets |
| `npm run new:post` | Scaffold a new MDX post |

> The hero illustration is produced by `scripts/make-character.mjs`, which lifts
> the drawing off its background (luminance key for light mode, colour-distance
> key for the shaded dark version) so it sits cleanly on either theme.

## 🗂️ Project Structure

```text
henil/
├── content/writing/          # MDX posts (frontmatter + body)
├── public/images/            # optimized journal & character images
├── scripts/                  # image pipeline + post scaffolding
│   ├── make-character.mjs    # builds the light/dark hero illustration
│   ├── gen-blur.mjs          # generates blur placeholders
│   ├── gen-images.mjs        # source → optimized WebP/PNG
│   └── new-post.mjs          # scaffolds a new MDX post
└── src/
    ├── app/                  # App Router: routes, metadata, OG images
    │   ├── page.tsx          # home (hero + writing + about)
    │   ├── writing/          # blog index + [slug] post pages
    │   ├── scratchpad/       # quick offcuts
    │   ├── icon.tsx          # generated favicon
    │   ├── opengraph-image.tsx
    │   ├── sitemap.ts · robots.ts · rss.xml/
    │   └── globals.css       # design tokens + base styles
    ├── components/
    │   ├── journal/media.tsx # MDX image components (Frame, Polaroid, …)
    │   ├── ui/lightbox.tsx   # site-wide image zoom
    │   ├── hero-character.tsx · daily-thought.tsx
    │   └── writing/          # featured note, archive, cards
    └── lib/                  # site config, content loader, helpers
```

## ✍️ Writing Content

Posts are MDX files in `content/writing/`. Frontmatter drives the metadata:

```yaml
---
title: welcome to the lab
subtitle: what this corner of the internet is for
date: 2026-09-27
category: notes
tags: [meta, notes]
excerpt: A short note on why this place exists.
cover: /images/random-bullshit.webp
coverAlt: Descriptive alt text for the cover.
featured: false
---
```

Inside the body you can drop in journal media components, e.g.:

```mdx
<Inline src="/images/random-bullshit.webp" alt="…" ratio="16/9" caption="…" />
<Polaroid src="/images/dubai-burj-dawn.webp" alt="…" rotate={2} caption="…" />
```

Every image is automatically zoomable via the site-wide lightbox.

## ⚙️ Configuration

- **Site metadata** lives in [`src/lib/site.ts`](src/lib/site.ts) — name, wordmark, tagline, description, nav, and social links.
- **Production URL** is read from `NEXT_PUBLIC_SITE_URL` (defaults to `https://henil.lol`).
- **Theme tokens** (light + dark palettes) live at the top of [`src/app/globals.css`](src/app/globals.css).
- **Security headers** are configured in [`next.config.ts`](next.config.ts).

## ☁️ Deployment

Optimized for [Vercel](https://vercel.com/): push the repo, import the project,
set `NEXT_PUBLIC_SITE_URL`, and deploy. Because every route is statically
generated, it also runs on any Node host via `npm run build && npm run start`.

## 📄 License & Credits

A personal project — the code is mine to share, but the writing, illustrations,
and brand (**cool shit**) are personal content, not a template to re-publish
as your own. Feel free to browse for ideas.

<div align="center">

*built with care · Next.js + Tailwind + MDX*

</div>




