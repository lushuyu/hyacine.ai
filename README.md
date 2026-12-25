# hyacine.ai

Hyacine.AI by Lu Shuyu. This repository builds the public site for Cloudflare Pages.
See [DESIGN.md](DESIGN.md) for the visual direction and review checklist.

| Address | Purpose |
|---|---|
| `/` | Lab introduction and project index |
| `/daily/` | [Hyacine Daily](https://github.com/lushuyu/Hyacine), a self-hostable Outlook digest |
| `/research/` | Hyacine Research: index of benchmarks. `/research/bench-deepseek-v4.1-flash-1214/`, `/research/bench-muse-glimmer-1.5/` and `/research/bench-kimi-k3.2-flash/` are served by Pages Functions from the separately hosted bench service (shared code in `server/bench-page.js`) |
| `/cerydra/` | Agent for private finance communities, example questions, deployment and trading limits |

## Local development

Use Node 22.12 or newer. The lockfile pins the build dependencies.

```sh
source ~/.nvm/nvm.sh
nvm use 22
npm ci
npm run dev
```

To check what Pages will serve, build both entries and serve the output directory.

```sh
npm run build
python3 -m http.server 5173 --bind 127.0.0.1 --directory dist
```

Open [the lab](http://127.0.0.1:5173/) and [Cerydra](http://127.0.0.1:5173/cerydra/).
The build runs TypeScript and Vite 8 with React 19 and Tailwind CSS v4.

## Structure

| Path | Responsibility |
|---|---|
| `index.html`, `cerydra/index.html` | Entry points, metadata and no-script content. Home also forwards the five old Daily fragments. |
| `src/main-home.tsx`, `src/main-cerydra.tsx` | Mount each React page |
| `src/pages/home.tsx`, `src/pages/cerydra.tsx` | Page composition and bilingual text |
| `src/site/shell.tsx` | Project links, navigation, language switch and footer |
| `src/site/marks.tsx` | Pansy mark, project symbols and navigation icons |
| `src/site/figure.tsx`, `src/art/` | Animated markers, pause control and original WebP illustrations |
| `src/lib/language.ts` | Chinese default, document language and shared `localStorage['hy-lang']` preference (`zh` or `en`) |
| `src/index.css` | Fonts, colour, responsive layout and illustration motion |
| `scripts/import-togawa.py`, `scripts/fetch-files.mjs` | The Togawa test articles (`research/togawa-test/<model>/`), and their raw files, which the build unpacks into `dist/` from a GitHub release |
| `src/components/liquid-glass/` | Verbatim Liquid Glass UI components |
| `public/fonts/` | Local WOFF2 subsets and their SIL Open Font Licenses |
| `public/daily/index.html`, `public/landing/*.jsx`, `public/site.css` | Original Daily site using React 18 UMD and Babel Standalone |
| `public/_headers`, `public/_redirects` | Cloudflare caching, security headers and shortcuts |

Vite copies `public/` verbatim, including Daily, the 404 page, favicon, robots file and sitemap.
Daily has its own copy and styling. It shares the language preference with the lab pages.
Edit Daily’s text in `public/landing/site-brand.jsx` and its provider list in
`public/landing/sections-b.jsx` only when working on Daily.

## Typography and illustration

The two built pages make no external font requests. Display text pairs Newsreader with
Noto Serif SC. Smaller text pairs DM Sans with Noto Sans SC. Each stack selects the Latin
face first. The Chinese fonts cover the characters in the copy, with platform fonts for new glyphs.
When adding Chinese text, update the corresponding subset and check the rendered line breaks.
Short spans inside Chinese paragraphs keep a term or clause together.

The font sources are the variable TTFs in the Google Fonts repository under
[newsreader](https://github.com/google/fonts/tree/main/ofl/newsreader),
[dmsans](https://github.com/google/fonts/tree/main/ofl/dmsans),
[notoserifsc](https://github.com/google/fonts/tree/main/ofl/notoserifsc) and
[notosanssc](https://github.com/google/fonts/tree/main/ofl/notosanssc).
After changing Chinese text, run `python3 scripts/subset-fonts.py` (needs FontTools and brotli). It
adds every character in the copy to both Chinese subsets; a character missing from a subset is
drawn in a platform font and looks different from its neighbours. Keep the license files with the
fonts. The current settings are below.

| Family | Glyphs | Axes |
|---|---|---|
| Newsreader regular and italic | Printable ASCII and common punctuation | Optical size 54, weight 460 |
| DM Sans | Printable ASCII and common punctuation | Optical size 16, weights 400–700 |
| Noto Serif SC | Chinese headings | Weight 560 |
| Noto Sans SC | Chinese copy, labels and punctuation | Weights 400–650 |

The pansy and knot are pre-rendered drawings made from curves and particles. Each page loads
one image. The play/pause button controls its gentle movement and the dots on the orbit.
Visitors who prefer reduced motion start with the illustration paused.

## Liquid Glass UI

Read the [kit documentation](https://liquidglass.onemorethink.dev/llms-full.txt) before changing
controls. The pages use GlassTabs for the language choice, a tinted GlassButton for section links
and a clear GlassButton over the illustration. Import components directly from their files.
Leave the engine, component files and animations intact. Customise through documented props,
`className` and `--glass-tint`. Keep the UI SDK versions pinned.

Installed items are `button`, `tabs`, `card` and `badge`. For a new item, follow the same shadcn CLI pattern as this button example.

```sh
npx shadcn@latest add https://liquidglass.onemorethink.dev/r/button.json
```

## Review before deployment

- Inspect both pages in Chinese and English at desktop and phone widths. Check mixed-script
  lines, punctuation, labels, contrast over the artwork and the browser console.
- Switch languages with the keyboard, reload and follow a project link. Try the illustration controls.
- Verify that `/#features`, `/#how`, `/#demo`, `/#privacy` and `/#providers` go to the matching Daily section.
- Check the no-script content and compare Daily’s source and output after building.

```sh
diff -r public/daily dist/daily
diff -r public/landing dist/landing
cmp public/site.css dist/site.css
```

## Deploy

Cloudflare Pages watches `main`. Use the repository root, `npm run build`, output directory
`dist` and `NODE_VERSION=22`. The custom domains are `hyacine.ai` and `www.hyacine.ai`.

## License

MIT for the site. See `public/fonts/*-OFL.txt` for the font licenses.
