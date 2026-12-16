# hyacine.ai

Website of Hyacine, a one-person independent lab, deployed to Cloudflare Pages at [hyacine.ai](https://hyacine.ai).

| Path | Page |
|---|---|
| `/` | Org homepage — positioning line + cards for the projects below |
| `/daily/` | **Hyacine Daily** — Outlook mail + calendar → daily digest ([repo](https://github.com/lushuyu/Hyacine), Python package `hyacine`) |
| `https://bench.hyacine.ai` | **Bench** — LLM benchmarking research (separate site, not in this repo) |
| `/cerydra/` | **Cerydra** — Discord-first group assistant (code and deployment live elsewhere) |

Pure static site — no build step. Edit `landing/*.jsx`, push to `main`, Cloudflare Pages redeploys.

## Stack

- React 18 (UMD, via unpkg)
- Babel Standalone (in-browser JSX compilation)
- Google Fonts: Inter · Noto Serif SC · Noto Sans SC · JetBrains Mono

## Structure

```
.
├── index.html              # / — org homepage (+ forwards old /#section links to /daily/)
├── daily/index.html        # /daily/ — Hyacine Daily product page (the former landing page)
├── cerydra/index.html      # /cerydra/ — Cerydra product page
├── site.css                # shared base styles, keyframes, boot screen
├── favicon.svg             # H monogram, aurora gradient
├── 404.html                # fallback for missing paths
├── landing/                # all JSX, loaded by absolute /landing/… paths
│   ├── brand.jsx           # shared: tokens, Pansy flower, HyacineLogo (label prop)
│   ├── site-brand.jsx      # shared: palette, aurora gradients, COPY dict (all pages), hooks
│   ├── shell.jsx           # shared: BrandCrumb, LangToggle, SiteNav, SiteFooter, usePageChrome
│   ├── org.jsx             # /: OrgHero, OrgWork (project cards)
│   ├── cerydra.jsx         # /cerydra/: CerydraHero, CerydraWhat, CerydraNot
│   ├── app-ui.jsx          # /daily/: onboarding mock (held for reuse; not rendered)
│   ├── digest.jsx          # /daily/: DigestCard, InboxMorph
│   ├── sections-a.jsx      # /daily/: Nav, Hero, Problem, HowItWorks
│   └── sections-b.jsx      # /daily/: Demo, Privacy, Providers, Features, OpenSource, Footer
├── _headers                # Cloudflare Pages — content-types, caching, security
├── _redirects              # Cloudflare Pages — /github, /docs, /bench … shortcuts
├── robots.txt
├── sitemap.xml
└── README.md
```

Every page loads the shared JSX through absolute paths (`/landing/…`, `/site.css`), so
the site must be served from the domain root — which both Cloudflare Pages and a local
`python -m http.server` in the repo root do.

## Local preview

```bash
# any static server will do
python -m http.server 5173
# open http://localhost:5173/  /daily/  /cerydra/
```

No bundler, no `npm install`. All dependencies load from CDN.

## Deploy

Cloudflare Pages watches `main`. Project settings:

| Setting | Value |
|---|---|
| Framework preset | None |
| Build command | *(empty)* |
| Build output directory | `/` |
| Root directory | `/` |

Custom domains: `hyacine.ai` + `www.hyacine.ai`. Apex uses Cloudflare's CNAME flattening.

## Content updates

- **Copy** — `landing/site-brand.jsx` → `COPY`. All strings are `{ zh, en }`. Org homepage copy is under `COPY.org`, Cerydra under `COPY.cerydra`, shared nav/footer under `COPY.shell`; everything else is Hyacine Daily. The language choice is stored in `localStorage['hy-lang']` and shared across pages.
- **Palette** — `landing/site-brand.jsx` → `LAND`.
- **Provider list** — `landing/sections-b.jsx` → `ProvidersSection`.
- **Features grid** — `landing/site-brand.jsx` → `COPY.features.items`.

## Notes for mainland visitors

- Google Fonts works but can be slow. If latency is a problem, swap the `<link>` in each `index.html` to a mirror such as `fonts.loli.net`.
- Cloudflare's free plan does not include the China CDN network; latency from mainland China is on a par with any global CDN (noticeably better than GitHub Pages in practice, worse than a domestic CDN).

## License

MIT — same as the main project.
