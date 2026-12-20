import { useCallback, useLayoutEffect, useState } from 'react'
import { flushSync } from 'react-dom'

export type Language = 'zh' | 'en'

// A first visit follows the browser; after that, the reader's last choice.
// Daily reads the same preference. Storage can be unavailable in private browsing.
function initial(): Language {
  try {
    const stored = localStorage.getItem('hy-lang')
    if (stored === 'zh' || stored === 'en') return stored
  } catch {
    // Fall through to the browser's languages.
  }
  const preferred = navigator.languages?.length ? navigator.languages : [navigator.language]
  const first = preferred.find((tag) => /^(zh|en)\b/i.test(tag)) ?? 'zh'
  return first.toLowerCase().startsWith('en') ? 'en' : 'zh'
}

// The block being read when the language changes: the first one marked
// `data-anchor` that reaches past the reading line, a third of the way down.
function readingAnchor() {
  const line = innerHeight / 3
  for (const element of document.querySelectorAll<HTMLElement>('[data-anchor]')) {
    const { top, bottom } = element.getBoundingClientRect()
    if (bottom > line) {
      // How far through the block the line is, so a long paragraph keeps its place too.
      const through = top < line ? (line - top) / Math.max(1, bottom - top) : 0
      return { key: element.dataset.anchor!, top, through }
    }
  }
  return null
}

function restore(anchor: ReturnType<typeof readingAnchor>) {
  if (!anchor) return
  const element = document.querySelector<HTMLElement>(`[data-anchor="${CSS.escape(anchor.key)}"]`)
  if (!element) return
  const { top, bottom } = element.getBoundingClientRect()
  const line = innerHeight / 3
  // Put the same share of the block at the reading line, or its top where it was.
  const target = anchor.through > 0 ? top + anchor.through * (bottom - top) - line : top - anchor.top
  window.scrollBy({ top: target, behavior: 'instant' })
}

export function useLanguage() {
  const [language, setLanguage] = useState<Language>(initial)

  useLayoutEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en'
    try {
      localStorage.setItem('hy-lang', language)
    } catch {
      // Switching still works within this page.
    }
  }, [language])

  // The page keeps the reader's place and crossfades to the other language,
  // where the browser can; otherwise it switches at once, still in place.
  const change = useCallback((next: Language) => {
    if (next === language) return
    const anchor = readingAnchor()
    const swap = () => {
      flushSync(() => setLanguage(next))
      restore(anchor)
    }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches
    if (still || !document.startViewTransition) {
      swap()
      return
    }
    document.startViewTransition(swap)
  }, [language])

  return [language, change] as const
}
