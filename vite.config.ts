import { readdirSync } from 'node:fs'
import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Each article has its own page, research/<slug>/index.html; a slug can be nested
// (togawa-test/claude-opus-5-6), and the folder above it a page as well.
const research = fileURLToPath(new URL('./research/', import.meta.url))
const articles = Object.fromEntries(
  readdirSync(research, { recursive: true, encoding: 'utf8' })
    .map((path) => path.replaceAll('\\', '/'))
    .filter((path) => path.endsWith('/index.html') && path !== 'hatb/index.html')
    .map((path) => [`article-${path.slice(0, -'/index.html'.length).replaceAll('/', '-')}`, `${research}${path}`]),
)

// The built pages include HATB and the research articles. Everything under public/ — /daily/, the
// landing/*.jsx it loads, site.css and the Cloudflare Pages files — is copied
// into dist/ verbatim, untouched by the build.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  build: {
    outDir: 'dist',
    rollupOptions: {
      input: {
        home: fileURLToPath(new URL('./index.html', import.meta.url)),
        research: fileURLToPath(new URL('./research/index.html', import.meta.url)),
        hatb: fileURLToPath(new URL('./research/hatb/index.html', import.meta.url)),
        cerydra: fileURLToPath(new URL('./cerydra/index.html', import.meta.url)),
        ...articles,
      },
    },
  },
})
