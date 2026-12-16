// Brand tokens for the built org pages (/ and /cerydra/).
// Duplicated on purpose from public/landing/brand.jsx and site-brand.jsx, which
// /daily/ still loads as plain in-browser JSX: keep the two in step by hand.

export const BRAND = {
  pink: '#F4B6C9',
  lavender: '#C9B8F0',
  sky: '#A8D5F5',
  gold: '#E8C77A',
  ink: '#2A1F3D',
} as const

export const LAND = {
  ink: '#2A1F3D',
  plum: '#5A4873',
  paper: '#FDFAFF',
  cream: '#FFF4F8',
  dusk: '#1A1028',
  duskCard: '#241838',
  pink: '#F4B6C9',
  pinkDeep: '#E88BA8',
  lavender: '#C8B4E8',
  lavenderDeep: '#9A7ECC',
  sky: '#B8D4EC',
  skyDeep: '#7BA8D4',
  mint: '#C4E0CE',
  gold: '#E8C87A',
} as const

export const AURORA_LANDING = `
  radial-gradient(ellipse at 20% 10%, ${LAND.pink}55 0%, transparent 45%),
  radial-gradient(ellipse at 85% 20%, ${LAND.lavender}55 0%, transparent 50%),
  radial-gradient(ellipse at 50% 80%, ${LAND.sky}44 0%, transparent 55%),
  radial-gradient(ellipse at 10% 90%, ${LAND.mint}44 0%, transparent 50%),
  linear-gradient(180deg, ${LAND.paper} 0%, ${LAND.cream} 100%)
`

export const AURORA_DUSK = `
  radial-gradient(ellipse at 25% 15%, ${LAND.pinkDeep}44 0%, transparent 50%),
  radial-gradient(ellipse at 80% 30%, ${LAND.lavenderDeep}55 0%, transparent 55%),
  radial-gradient(ellipse at 60% 85%, ${LAND.skyDeep}33 0%, transparent 50%),
  linear-gradient(180deg, ${LAND.dusk} 0%, #0F0818 100%)
`

export const SERIF = '"Noto Serif SC", serif'
export const SANS = '"Inter", "Noto Sans SC", sans-serif'
export const MONO = '"JetBrains Mono", monospace'

export const ORG_GITHUB = 'https://github.com/lushuyu'
export const BENCH_URL = 'https://bench.hyacine.ai'
