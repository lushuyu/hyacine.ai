import { fileURLToPath, URL } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Three built pages (/, /research/ and /cerydra/). Everything under public/ — /daily/, the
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
        cerydra: fileURLToPath(new URL('./cerydra/index.html', import.meta.url)),
      },
    },
  },
})
