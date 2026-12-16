import { useLayoutEffect, useState } from 'react'

export type Language = 'zh' | 'en'

// Daily reads the same preference. Storage can be unavailable in private browsing.
export function useLanguage() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      return localStorage.getItem('hy-lang') === 'en' ? 'en' : 'zh'
    } catch {
      return 'zh'
    }
  })

  useLayoutEffect(() => {
    document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en'
    try {
      localStorage.setItem('hy-lang', language)
    } catch {
      // Switching still works within this page.
    }
  }, [language])

  return [language, setLanguage] as const
}
