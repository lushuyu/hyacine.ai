import { useEffect, useState, type ReactNode } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import type { Language } from '@/lib/language'
import { Arrow } from './marks'

type Section = { id: string } & Record<Language, string>

// The section the reader is in: the last one whose top has passed a third of the way down.
export function useSection(ids: string[]) {
  const [current, setCurrent] = useState(ids[0])
  const key = ids.join(' ')
  useEffect(() => {
    const list = key.split(' ')
    const update = () => {
      const line = innerHeight / 3
      let found = list[0]
      for (const id of list) {
        const top = document.getElementById(id)?.getBoundingClientRect().top
        if (top !== undefined && top <= line) found = id
      }
      setCurrent(found)
    }
    update()
    addEventListener('scroll', update, { passive: true })
    addEventListener('resize', update)
    return () => {
      removeEventListener('scroll', update)
      removeEventListener('resize', update)
    }
  }, [key])
  return current
}

// A page's sections down the left edge on wide screens, the current one marked.
export function SectionNav({ sections, current, lang }: { sections: Section[]; current: string; lang: Language }) {
  return (
    <nav className="section-nav" aria-label={lang === 'zh' ? '本页' : 'On this page'}>
      <ol>
        {sections.map((section) => (
          <li key={section.id}>
            <a href={'#' + section.id} aria-current={section.id === current ? 'location' : undefined}>{section[lang]}</a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

// A section's opening: its name and what it holds, with the way into it at the far end.
export function SectionHead({ id, title, children, more }: { id: string; title: string; children?: ReactNode; more?: { href: string; label: string } }) {
  return (
    <div className="section-head">
      <h2 id={id + '-title'}>{title}</h2>
      {more && (
        <GlassButton asChild size="md" material="tinted" className="bg-white text-[#18182c]" icon={<Arrow direction="right" />} iconPosition="end">
          <a href={more.href}>{more.label}</a>
        </GlassButton>
      )}
      {children && <p>{children}</p>}
    </div>
  )
}
