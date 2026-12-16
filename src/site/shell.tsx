import { useEffect, type ReactNode } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import type { Language } from '@/lib/language'
import { Arrow, GitHub, Pansy } from './marks'

export const projects = [
  { id: 'daily', name: 'Hyacine Daily', href: '/daily/' },
  { id: 'bench', name: 'Hyacine LLM Research', href: 'https://bench.hyacine.ai' },
  { id: 'cerydra', name: 'Cerydra', href: '/cerydra/' },
] as const

export function GitHubLink() {
  return (
    <a className="github" href="https://github.com/lushuyu">
      <GitHub /> GitHub <Arrow direction="out" />
    </a>
  )
}

export function JumpLink({ href, children }: { href: string; children: string }) {
  return (
    <GlassButton asChild size="lg" material="tinted" className="bg-[#4839bd] text-white" icon={<Arrow direction="down" />}>
      <a href={href}>{children}</a>
    </GlassButton>
  )
}

type ShellProps = {
  lang: Language
  setLang: (language: Language) => void
  product?: boolean
  children: ReactNode
}

export function Shell({ lang, setLang, product, children }: ShellProps) {
  const zh = lang === 'zh'
  useEffect(() => {
    // A direct visit with a fragment can precede the React mount.
    document.getElementById(location.hash.slice(1))?.scrollIntoView()
  }, [])

  const links = projects.map(({ id, name, href }) => (
    <a key={id} href={href} aria-current={product && id === 'cerydra' ? 'page' : undefined}>
      {name}{id === 'bench' && <Arrow direction="out" />}
    </a>
  ))

  return (
    <div className="page" id="top">
      <header className="masthead">
        <a className="wordmark" href="/" aria-label={zh ? 'Hyacine.AI 首页' : 'Hyacine.AI home'}>
          <Pansy /> Hyacine.AI
        </a>
        <nav aria-label={zh ? '项目' : 'Projects'}>{links}</nav>
        <GlassTabs
          aria-label={zh ? '语言' : 'Language'}
          value={lang}
          onValueChange={setLang}
          options={[
            { label: <span lang="zh-CN">中文</span>, value: 'zh', 'aria-label': '中文' },
            { label: <span lang="en">EN</span>, value: 'en', 'aria-label': 'English' },
          ]}
        />
      </header>
      <main>{children}</main>
      <footer>
        <div className="signature">
          <a href="/" aria-label={zh ? 'Hyacine.AI 首页' : 'Hyacine.AI home'}><Pansy /></a>
          <span>© 2026 Hyacine.AI by <a href="https://lushuyu.com">Lu Shuyu</a></span>
        </div>
        <nav aria-label={zh ? '页尾导航' : 'Footer'}>{links}<GitHubLink /></nav>
        <a className="top-link" href="#top" aria-label={zh ? '回到顶部' : 'Back to top'}><Arrow direction="up" /></a>
      </footer>
    </div>
  )
}
