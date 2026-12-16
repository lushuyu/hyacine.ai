import { GlassBadge } from '@/components/liquid-glass/glass-badge'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassCard } from '@/components/liquid-glass/glass-card'
import { AURORA_LANDING, BENCH_URL, LAND, MONO, SERIF } from '@/lib/brand'
import { COPY, t, type Lang } from '@/lib/copy'
import { fadeUp, useBreakpoint, useLang, usePageChrome, useReveal } from '@/lib/hooks'
import { HyacineLogo } from '@/site/brand'
import { Blobs, eyebrowStyle, FallingPansies } from '@/site/scene'
import { SiteFooter, SiteNav } from '@/site/shell'

function Hero({ lang }: { lang: Lang }) {
  const isMobile = useBreakpoint()
  return (
    <section style={{ position: 'relative', paddingTop: isMobile ? 120 : 168, paddingBottom: isMobile ? 64 : 96 }}>
      <div style={{ position: 'relative', maxWidth: 1000, margin: '0 auto', padding: isMobile ? '0 20px' : '0 32px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: isMobile ? 28 : 36 }}>
          <HyacineLogo size={isMobile ? 48 : 64} color={LAND.ink} label="Hyacine" />
        </div>
        <div style={{ ...eyebrowStyle, marginBottom: 24 }}>{t(COPY.org.eyebrow, lang)}</div>
        <h1
          style={{
            fontFamily: SERIF,
            fontSize: 'clamp(34px, 5.4vw, 68px)',
            fontWeight: 600,
            color: LAND.ink,
            lineHeight: 1.15,
            letterSpacing: -1.2,
            margin: 0,
            whiteSpace: 'pre-line',
          }}
        >
          {t(COPY.org.h1, lang)}
        </h1>
      </div>
    </section>
  )
}

type Card = {
  href: string
  external?: boolean
  name: string
  kind: string
  desc: string
  cta: string
  color: string
  badge?: string
}

// A GlassCard over the moving aurora (live: the blobs and pansies pass behind it),
// with its one link as a tinted GlassButton — the card face is frosted near-white,
// so clear glass there would read as a grey pill.
function ProjectCard({ card, isMobile }: { card: Card; isMobile: boolean }) {
  return (
    <div style={{ position: 'relative', height: '100%' }}>
      <GlassCard live role="group" aria-label={card.name} className="flex h-full flex-col" style={{ padding: isMobile ? 24 : 30, color: LAND.ink }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <span style={{ width: 10, height: 10, borderRadius: 5, background: card.color }} />
          <span style={{ fontSize: 10, letterSpacing: 2, color: LAND.plum, opacity: 0.8, fontWeight: 600 }}>{card.kind}</span>
        </div>
        <div style={{ fontFamily: SERIF, fontSize: 26, fontWeight: 600, letterSpacing: -0.3, marginBottom: 10, color: LAND.ink }}>{card.name}</div>
        <p style={{ fontSize: 14, color: LAND.plum, lineHeight: 1.65, flex: 1, margin: 0 }}>{card.desc}</p>
        <div style={{ marginTop: 24, display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
          <GlassButton asChild material="tinted" size="md" className="bg-[#2A1F3D] text-white">
            <a href={card.href}>
              {card.cta} {card.external ? '↗' : '→'}
            </a>
          </GlassButton>
          {card.external && <span style={{ fontSize: 11, color: LAND.plum, opacity: 0.6, fontFamily: MONO }}>{card.href.replace(/^https?:\/\//, '')}</span>}
        </div>
      </GlassCard>
      {card.badge && (
        <GlassBadge className="absolute -top-2.5 -right-2.5 bg-[#9A7ECC] text-white" dotColor={LAND.pink}>
          {card.badge}
        </GlassBadge>
      )}
    </div>
  )
}

function Work({ lang }: { lang: Lang }) {
  const [ref, inView] = useReveal<HTMLElement>()
  const isMobile = useBreakpoint()
  const c = COPY.org.cards
  const cards: Card[] = [
    { href: '/daily/', name: 'Hyacine Daily', kind: t(c.daily.kind, lang), desc: t(c.daily.d, lang), cta: t(COPY.org.open, lang), color: LAND.pinkDeep },
    {
      href: BENCH_URL,
      external: true,
      name: 'Bench',
      kind: t(c.bench.kind, lang),
      desc: t(c.bench.d, lang),
      cta: t(COPY.org.visit, lang),
      color: LAND.lavenderDeep,
      badge: t(COPY.org.live, lang),
    },
    { href: '/cerydra/', name: 'Cerydra', kind: t(c.cerydra.kind, lang), desc: t(c.cerydra.d, lang), cta: t(COPY.org.open, lang), color: LAND.skyDeep },
  ]
  return (
    <section ref={ref} id="work" style={{ position: 'relative', padding: isMobile ? '0 20px 96px' : '0 32px 140px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ ...fadeUp(inView), ...eyebrowStyle, opacity: inView ? 0.6 : 0, marginBottom: isMobile ? 24 : 36 }}>{t(COPY.org.workEyebrow, lang)}</div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? 20 : 24 }}>
          {cards.map((card, i) => (
            <div key={card.name} className="hy-reveal" style={fadeUp(inView, 100 + i * 100)}>
              <ProjectCard card={card} isMobile={isMobile} />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function HomePage() {
  const [lang, setLang] = useLang()
  usePageChrome(lang)
  const isMobile = useBreakpoint()
  return (
    <div data-screen-label="Hyacine Home" style={{ background: LAND.paper }}>
      <SiteNav lang={lang} setLang={setLang} />
      {/* Hero and cards share one continuous aurora, and the motion runs behind both. */}
      <div style={{ position: 'relative', overflow: 'hidden', background: AURORA_LANDING }}>
        <Blobs
          blobs={[
            { top: '3%', left: '62%', size: 460, color: `${LAND.pinkDeep}3a`, anim: 'hyDrift', seconds: 22 },
            { top: '30%', left: '4%', size: 380, color: `${LAND.skyDeep}3a`, anim: 'hyDrift2', seconds: 28 },
            // Behind the cards, so the glass has colour moving under it.
            { top: isMobile ? '55%' : '58%', left: '40%', size: 520, color: `${LAND.lavenderDeep}40`, anim: 'hyDrift', seconds: 26 },
          ]}
        />
        <FallingPansies flowers={[{ x: 14, d: 0, s: 26 }, { x: 82, d: 7, s: 32 }, { x: 52, d: 14, s: 20 }]} />
        <Hero lang={lang} />
        <Work lang={lang} />
      </div>
      <SiteFooter lang={lang} />
    </div>
  )
}
