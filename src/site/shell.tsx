import { useEffect, useState } from 'react'

import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassTabs } from '@/components/liquid-glass/glass-tabs'
import { LAND, MONO, ORG_GITHUB, BENCH_URL, SANS, SERIF } from '@/lib/brand'
import { COPY, t, type Lang } from '@/lib/copy'
import { useBreakpoint } from '@/lib/hooks'

import { HyacineLogo } from './brand'

// "Hyacine / Product" breadcrumb. The org part always links home.
export function BrandCrumb({ product, productHref = '#' }: { product?: string; productHref?: string }) {
  const isMobile = useBreakpoint()
  const size = 28
  const link = { textDecoration: 'none', color: LAND.ink, display: 'inline-flex', alignItems: 'center' } as const
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: isMobile ? 6 : 10, minWidth: 0 }}>
      <a href="/" aria-label="Hyacine — home" style={link}>
        <HyacineLogo size={size} color={LAND.ink} label="Hyacine" />
      </a>
      {product && (
        <>
          <span aria-hidden="true" style={{ color: LAND.ink, opacity: 0.3, fontSize: size * 0.55 }}>/</span>
          <a href={productHref} style={{ ...link, fontSize: size * 0.55, fontWeight: 500, letterSpacing: 0.5, fontFamily: SANS, whiteSpace: 'nowrap' }}>
            {product}
          </a>
        </>
      )}
    </div>
  )
}

// One 40 px row: breadcrumb at one end; GitHub (GlassButton md) and the language
// switch (GlassTabs md) at the other. Frosted once the page scrolls.
export function SiteNav({ lang, setLang, product, productHref }: { lang: Lang; setLang: (l: Lang) => void; product?: string; productHref?: string }) {
  const [scrolled, setScrolled] = useState(false)
  const isMobile = useBreakpoint()
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40)
    on()
    window.addEventListener('scroll', on, { passive: true })
    return () => window.removeEventListener('scroll', on)
  }, [])
  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        zIndex: 50,
        background: scrolled ? 'rgba(253,250,255,.78)' : 'transparent',
        backdropFilter: scrolled ? 'saturate(180%) blur(20px)' : 'none',
        borderBottom: scrolled ? `1px solid ${LAND.lavender}33` : '1px solid transparent',
        transition: 'all .4s cubic-bezier(.2,.7,.2,1)',
      }}
    >
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: isMobile ? '10px 18px' : '12px 32px', display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <BrandCrumb product={product} productHref={productHref} />
        </div>
        {!isMobile && (
          <GlassButton asChild size="md" tint={0.35}>
            <a href={ORG_GITHUB} target="_blank" rel="noreferrer">
              {t(COPY.shell.github, lang)}
            </a>
          </GlassButton>
        )}
        <GlassTabs
          aria-label={t(COPY.shell.language, lang)}
          size="md"
          value={lang}
          onValueChange={setLang}
          options={[
            { value: 'zh', label: '中' },
            { value: 'en', label: 'EN' },
          ]}
        />
      </div>
    </div>
  )
}

// Dark footer strip. Plain, no glass.
export function SiteFooter({ lang }: { lang: Lang }) {
  const isMobile = useBreakpoint()
  const link = { color: '#fff', opacity: 0.75, textDecoration: 'none' } as const
  return (
    <footer style={{ padding: isMobile ? '48px 20px 28px' : '64px 32px 40px', background: LAND.dusk, color: '#fff' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div
          style={{
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            gap: isMobile ? 20 : 32,
            justifyContent: 'space-between',
            alignItems: isMobile ? 'flex-start' : 'center',
            marginBottom: isMobile ? 32 : 44,
          }}
        >
          <div>
            <a href="/" style={{ textDecoration: 'none' }}>
              <HyacineLogo size={32} color="#fff" label="Hyacine" />
            </a>
            <div style={{ marginTop: 14, fontFamily: SERIF, fontSize: 15, color: '#fff', opacity: 0.7 }}>{t(COPY.shell.tag, lang)}</div>
          </div>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 13 }}>
            <a href="/daily/" style={link}>Hyacine Daily</a>
            <a href={BENCH_URL} style={link}>Bench</a>
            <a href="/cerydra/" style={link}>Cerydra</a>
          </div>
        </div>
        <div
          style={{
            paddingTop: 24,
            borderTop: '1px solid rgba(255,255,255,.12)',
            display: 'flex',
            flexDirection: isMobile ? 'column' : 'row',
            gap: isMobile ? 8 : 0,
            justifyContent: 'space-between',
            fontSize: 11,
            color: '#fff',
            opacity: 0.4,
            fontFamily: MONO,
          }}
        >
          <span>hyacine.ai · © 2026</span>
          <a href={ORG_GITHUB} target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none' }}>
            github.com/lushuyu
          </a>
        </div>
      </div>
    </footer>
  )
}
