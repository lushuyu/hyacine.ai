import { useEffect, useRef, useState, type CSSProperties } from 'react'

import type { Lang } from './copy'

// Same key as /daily/ (public/landing/site-brand.jsx), so the choice carries between pages.
const LANG_KEY = 'hy-lang'

export function useLang(): [Lang, (l: Lang) => void] {
  const [lang, setLang] = useState<Lang>(() => {
    try {
      return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'zh'
    } catch {
      return 'zh'
    }
  })
  useEffect(() => {
    try {
      localStorage.setItem(LANG_KEY, lang)
    } catch {
      /* private mode */
    }
  }, [lang])
  return [lang, setLang]
}

/** True when narrower than 720px — the same breakpoint as /daily/. */
export function useBreakpoint() {
  const query = '(max-width: 720px)'
  const [isMobile, setIsMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = (e: MediaQueryListEvent) => setIsMobile(e.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return isMobile
}

/** IntersectionObserver reveal: true once the element has scrolled into view. */
export function useReveal<T extends Element>() {
  const ref = useRef<T>(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setInView(true)
          io.disconnect()
        }
      },
      { threshold: 0.15 },
    )
    io.observe(ref.current)
    return () => io.disconnect()
  }, [])
  return [ref, inView] as const
}

/** The site's scroll-reveal fade-up, as inline style. */
export function fadeUp(inView: boolean, delay = 0): CSSProperties {
  return {
    opacity: inView ? 1 : 0,
    transform: inView ? 'translateY(0)' : 'translateY(28px)',
    transition: `opacity .9s ${delay}ms cubic-bezier(.2,.7,.2,1), transform .9s ${delay}ms cubic-bezier(.2,.7,.2,1)`,
  }
}

/** Boot-screen fade, <html lang> sync, and a one-off jump to location.hash once React has rendered. */
export function usePageChrome(lang: Lang) {
  useEffect(() => {
    const boot = document.getElementById('hy-boot')
    if (boot) {
      boot.classList.add('out')
      setTimeout(() => boot.remove(), 500)
    }
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'
  }, [lang])
  useEffect(() => {
    const id = location.hash && decodeURIComponent(location.hash.slice(1))
    if (id) document.getElementById(id)?.scrollIntoView()
  }, [])
}
