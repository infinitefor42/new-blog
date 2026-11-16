<div align="center">

# INFINITE

**A modern personal blog & tech lab with "Chinese elegance · paper-texture minimalism" aesthetics**

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-61dafb?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?logo=tailwindcss)
![License](https://img.shields.io/badge/License-MIT-green)

[🌐 Live Demo](https://caobowen.top) · [📦 Source](https://github.com/infinitefor42/new-blog) · [📡 RSS](https://caobowen.top/rss.xml)

**🌐 English (current) | [简体中文](README.md)**

</div>

---

## 📖 About The Project

INFINITE is a personal tech blog built on a **rice-paper cream** `#F5EDE0` base, combining **Songti serif** typography with **Glassmorphism** components.

---

## 🛠 Tech Stack

| Layer | Tech | Notes |
|:---|:---|:---|
| **Framework** | Next.js 16 (App Router) | Static export (SSG), hosted on GitHub Pages |
| **Language** | TypeScript 5 | Full type safety |
| **Styling** | Tailwind CSS 4 | Utility CSS + `@theme inline` theme tokens |
| **Animation** | Framer Motion | Page transitions and interaction motion |
| **3D** | Three.js + React Three Fiber | Memory Tree particle scenes |
| **Markdown** | react-markdown + remark-gfm + KaTeX | GFM tables and math formulas |
| **Comments** | GitHub Giscus | Powered by GitHub Discussions, theme-synced |
| **Backend** | Supabase | Guestbook & visit analytics (RLS + rate-limit triggers) |

---

## 📁 Project Structure

```
my-new-blog/
├── .github/workflows/deploy.yml
├── public/
├── src/
│   ├── app/          # Routes: home / blog / guestbook / memory tree
│   ├── components/   # Layout, blog, landing and shared components
│   ├── config/       # site.ts, photos.ts
│   ├── lib/          # posts, supabase, analytics, ...
│   └── posts/        # Markdown posts
├── supabase/page_views.sql
├── next.config.ts
└── package.json
```

---

## ✨ Key Features

### 🎨 Visuals & Theming

- Rice-paper cream base `#F5EDE0` with an SVG noise texture, serif headings throughout, three tiers of glass cards
- Dark mode `#121212` ink black with `#f5f0e8` rice white; the BB-8 switch reveals the new theme as a circle from its center, falling back to an instant swap when View Transitions is unsupported or reduced motion is preferred
- Five accent colors (Ink / Cinnabar / Celadon / Indigo / Crimson) drive headings, hover states, and card borders, with both tiers meeting WCAG AA; theme persists with no first-paint flash

### 📝 Markdown

- KaTeX math, GFM tables, and task lists; single-line `$$formula$$` is normalized into a block formula
- Code blocks with a filename bar and one-click copy; PrismLight loads language bundles on demand
- TOC anchors + reading progress bar + back to top, with automatic heading-ID deduplication

### 🔍 Search, Tags & Archive

- Build-time static search index; the client fetches it once and searches title / excerpt / body with no backend
- Tag cloud scales with post counts on a logarithmic scale, ordered by a deterministic shuffle that keeps SSG and hydration in sync
- Categories grouped in a preset order, archive grouped by year, plus an RSS feed

### 💬 Interaction & Data

- Guestbook with anonymous sticky notes, note color and icon pickers, and draft autosave; likes increment atomically via RPC
- Two-layer anti-spam: client-side keyword filter / throttling / honeypot plus DB trigger rate limiting; the anon role can only read and insert
- Self-hosted PV / UV stats (replacing busuanzi), disabled in local development; write-only for anon, reads via `security definer` RPCs
- Footer shows site-wide traffic and reporting fires on route changes; Giscus comments sync with the theme live

### ⚡ Engineering Quality

- Tiered Service Worker caching: `/_next/` assets Cache First, everything else Network First, with an offline fallback
- Below-fold home sections lazy-loaded; PWA manifest and icons support home-screen install
- Mobile drawer supports Esc to close, background scroll lock, and focus restoration; interactive elements carry ARIA semantics
- `MotionConfig reducedMotion="user"` degrades animations uniformly; hover interactions only on hover-capable devices

### 🌳 Experimental Content

- Three.js Memory Tree: a starfield of ~174,000 particles, scaled across three device tiers
- Built-in CC0 original ambient music (loaded on demand) and grouped albums
- Game lab: an HTML5 Canvas Snake game with keyboard and touch controls

---

## 📄 License

- **Code**: open-sourced under the [MIT License](LICENSE)
- **Articles** (posts under `src/posts/`): licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/) — attribution to **INFINITE (caobowen.top)** with a link to the original article is required; no commercial use; derivatives must be shared under the same license

<div align="center">

**Built with ❤️ by INFINITE**

</div>
