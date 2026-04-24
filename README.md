# hyacine.ai

Landing page for [HyacineAI](https://github.com/lushuyu/Hyacine), deployed to Cloudflare Pages at [hyacine.ai](https://hyacine.ai).

Pure static site — no build step. Edit `landing/*.jsx`, push to `main`, Cloudflare Pages redeploys.

## Stack

- React 18 (UMD, via unpkg)
- Babel Standalone (in-browser JSX compilation)
- Google Fonts: Inter · Noto Serif SC · Noto Sans SC · JetBrains Mono

## Structure

```
.
├── index.html              # entry — head, boot screen, script tags
├── favicon.svg             # H monogram, aurora gradient
├── 404.html                # fallback for missing paths
├── landing/
│   ├── brand.jsx           # tokens, Pansy flower, HyacineLogo
│   ├── site-brand.jsx      # palette, aurora gradients, COPY dict, hooks
│   ├── app-ui.jsx          # onboarding mock (held for reuse; not rendered here)
│   ├── digest.jsx          # DigestCard, InboxMorph
│   ├── sections-a.jsx      # Nav, Hero, Problem, HowItWorks
│   └── sections-b.jsx      # Demo, Privacy, Providers, Features, OpenSource, Footer
├── _headers                # Cloudflare Pages — content-types, caching, security
├── _redirects              # Cloudflare Pages — /github, /docs shortcuts
├── robots.txt
├── sitemap.xml
└── README.md
```

## Local preview

```bash
# any static server will do
python -m http.server 5173
# open http://localhost:5173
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

- **Copy** — `landing/site-brand.jsx` → `COPY`. All strings are `{ zh, en }`.
- **Palette** — `landing/site-brand.jsx` → `LAND`.
- **Provider list** — `landing/sections-b.jsx` → `ProvidersSection`.
- **Features grid** — `landing/site-brand.jsx` → `COPY.features.items`.

## Notes for mainland visitors

- Google Fonts works but can be slow. If latency is a problem, swap the `<link>` in `index.html` to a mirror such as `fonts.loli.net`.
- Cloudflare's free plan does not include the China CDN network; latency from mainland China is on a par with any global CDN (noticeably better than GitHub Pages in practice, worse than a domestic CDN).

## License

MIT — same as the main project.
