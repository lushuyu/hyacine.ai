# hyacine.ai

Website of Hyacine, a one-person independent lab, deployed to Cloudflare Pages at [hyacine.ai](https://hyacine.ai).

| Path | Page |
|---|---|
| `/` | Org homepage — positioning line + cards for the projects below |
| `/daily/` | **Hyacine Daily** — Outlook mail + calendar → daily digest ([repo](https://github.com/lushuyu/Hyacine), Python package `hyacine`) |
| `https://bench.hyacine.ai` | **Bench** — LLM benchmarking research (separate site, not in this repo) |
| `/cerydra/` | **Cerydra** — Discord-first group assistant (code and deployment live elsewhere) |

Two halves, one deploy:

- **`/` and `/cerydra/`** are built with Vite + React 19 + TypeScript + Tailwind CSS v4 and use
  [Liquid Glass UI](https://liquidglass.onemorethink.dev) for their controls and cards.
- **`/daily/`** is the original no-build page (React 18 UMD + in-browser Babel). It lives in
  `public/`, which Vite copies into `dist/` byte for byte; the build never touches it.

## Stack

- Org pages: Vite 8, React 19, TypeScript, Tailwind CSS v4 (`@tailwindcss/vite`),
  Liquid Glass UI components (installed with the shadcn CLI) on `@ui-sdk/core` / `@ui-sdk/react`
- `/daily/`: React 18 (UMD, via unpkg) + Babel Standalone
- Google Fonts: Inter · Noto Serif SC · Noto Sans SC · JetBrains Mono

## Structure

```
.
├── index.html                  # / — Vite entry (+ forwards old /#section links to /daily/)
├── cerydra/index.html          # /cerydra/ — Vite entry
├── src/
│   ├── main-home.tsx           # mounts pages/home.tsx
│   ├── main-cerydra.tsx        # mounts pages/cerydra.tsx
│   ├── index.css               # Tailwind + base styles, keyframes, boot screen
│   ├── pages/                  # home.tsx, cerydra.tsx
│   ├── site/                   # brand.tsx (Pansy, HyacineLogo), shell.tsx (nav, footer), scene.tsx (blobs, pansies)
│   ├── lib/                    # brand.ts (tokens), copy.ts (COPY, t), hooks.ts
│   └── components/liquid-glass/  # the kit, copied verbatim — never edit
├── public/                     # copied into dist/ as-is
│   ├── daily/index.html        # /daily/ — Hyacine Daily (no build step)
│   ├── landing/*.jsx           # the JSX /daily/ loads in the browser
│   ├── site.css                # /daily/'s base styles
│   ├── 404.html, favicon.svg, robots.txt, sitemap.xml
│   ├── _headers                # Cloudflare Pages — content-types, caching, security
│   └── _redirects              # Cloudflare Pages — /github, /docs, /bench … shortcuts
├── components.json             # shadcn CLI config (for installing more glass components)
├── vite.config.ts, tsconfig.json, package.json, package-lock.json, .nvmrc
└── README.md
```

**Duplication, on purpose.** The brand tokens, the Pansy/logo, the hooks and the org/Cerydra copy
exist twice: as ES modules in `src/lib` and `src/site` for the built pages, and as globals in
`public/landing/brand.jsx` / `site-brand.jsx` / `shell.jsx` for `/daily/`. Change a colour or a
shared string in both. The language choice is shared at runtime through `localStorage['hy-lang']`.

## Liquid Glass UI

Installed with `npx shadcn@latest add https://liquidglass.onemorethink.dev/r/<item>.json`
(items so far: `button`, `tabs`, `card`, `badge`). The files in `src/components/liquid-glass/`
are copied verbatim: never edit them — customise only through props, `className` and
`--glass-tint`. Import each component from its own file (`@/components/liquid-glass/glass-card`).
`@ui-sdk/*` is in beta and pinned to the exact version the installer added.

## Local development

```bash
nvm use            # Node 22 (see .nvmrc)
npm ci
npm run dev        # http://localhost:5173/ and /cerydra/ (also serves /daily/ from public/)
npm run build      # → dist/
cd dist && python3 -m http.server 5173   # check the built site as Cloudflare will serve it
```

## Deploy

Cloudflare Pages watches `main`. Project settings:

| Setting | Value |
|---|---|
| Framework preset | None (or Vite) |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Environment variable | `NODE_VERSION` = `22` (`.nvmrc` says the same) |

Custom domains: `hyacine.ai` + `www.hyacine.ai`. Apex uses Cloudflare's CNAME flattening.

## Content updates

- **Org / Cerydra copy** — `src/lib/copy.ts` → `COPY` (`{ zh, en }` everywhere).
- **Hyacine Daily copy** — `public/landing/site-brand.jsx` → `COPY`.
- **Palette** — `src/lib/brand.ts` and `public/landing/site-brand.jsx` → `LAND`.
- **Provider list** — `public/landing/sections-b.jsx` → `ProvidersSection`.
- **Features grid** — `public/landing/site-brand.jsx` → `COPY.features.items`.

## Notes for mainland visitors

- Google Fonts works but can be slow. If latency is a problem, swap the `<link>` in `index.html`, `cerydra/index.html` and `public/daily/index.html` to a mirror such as `fonts.loli.net`.
- Cloudflare's free plan does not include the China CDN network; latency from mainland China is on a par with any global CDN (noticeably better than GitHub Pages in practice, worse than a domestic CDN).

## License

MIT — same as the main project.
