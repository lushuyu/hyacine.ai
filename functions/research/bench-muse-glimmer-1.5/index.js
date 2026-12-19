import { benchPage } from '../../../server/bench-page.js'

export const onRequestGet = benchPage('https://bench.hyacine.ai/m/muse-glimmer-1.5/')
