import { GlassButton } from '@/components/liquid-glass/glass-button'
import { GlassCard } from '@/components/liquid-glass/glass-card'
import { AURORA_DUSK, AURORA_LANDING, LAND, SERIF } from '@/lib/brand'
import { COPY, t, type Lang } from '@/lib/copy'
import { fadeUp, useBreakpoint, useLang, usePageChrome, useReveal } from '@/lib/hooks'
import { Blobs, eyebrowStyle } from '@/site/scene'
import { SiteFooter, SiteNav } from '@/site/shell'

function Hero({ lang }: { lang: Lang }) {
  const isMobile = useBreakpoint()
  return (
    <section style={{ position: 'relative', paddingTop: isMobile ? 120 : 168, paddingBottom: isMobile ? 56 : 88 }}>
      <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto', padding: isMobile ? '0 20px' : '0 32px', textAlign: 'center' }}>
        <div style={{ ...eyebrowStyle, marginBottom: 24 }}>{t(COPY.cerydra.eyebrow, lang)}</div>
        <h1 style={{ fontFamily: SERIF, fontSize: 'clamp(52px, 9vw, 112px)', fontWeight: 600, color: LAND.ink, lineHeight: 1.05, letterSpacing: -2, margin: '0 0 24px' }}>Cerydra</h1>
        <p style={{ fontFamily: SERIF, fontSize: 'clamp(18px, 2vw, 24px)', color: LAND.plum, opacity: 0.85, margin: 0, lineHeight: 1.6 }}>{t(COPY.cerydra.sub, lang)}</p>
      </div>
    </section>
  )
}

// The capabilities as GlassCards over the drifting aurora. Every fact stays visible:
// these are things everyone should read, so they are not hidden behind an accordion.
function What({ lang }: { lang: Lang }) {
  const [ref, inView] = useReveal<HTMLElement>()
  const isMobile = useBreakpoint()
  const colors = [LAND.pinkDeep, LAND.lavenderDeep, LAND.skyDeep, LAND.mint, LAND.gold]
  const items = COPY.cerydra.items
  return (
    <section ref={ref} style={{ position: 'relative', padding: isMobile ? '0 20px 80px' : '0 32px 120px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ ...fadeUp(inView), ...eyebrowStyle, opacity: inView ? 0.6 : 0, marginBottom: isMobile ? 24 : 36 }}>{t(COPY.cerydra.whatEyebrow, lang)}</div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? 16 : 24 }}>
          {items.map((it, i) => (
            <div key={i} className="hy-reveal" style={fadeUp(inView, 100 + i * 80)}>
              <GlassCard live role="group" aria-label={t(it.t, lang)} className="h-full" style={{ padding: 28, color: LAND.ink }}>
                <span style={{ display: 'block', width: 10, height: 10, borderRadius: 5, background: colors[i % colors.length], marginBottom: 16 }} />
                <div style={{ fontFamily: SERIF, fontSize: 21, fontWeight: 600, color: LAND.ink, marginBottom: 8 }}>{t(it.t, lang)}</div>
                <p style={{ fontSize: 14, color: LAND.plum, lineHeight: 1.6, margin: 0 }}>{t(it.d, lang)}</p>
              </GlassCard>
            </div>
          ))}
          {/* Deployment model: a plain ink panel in the sixth cell, not glass. */}
          <div className="hy-reveal" style={{ ...fadeUp(inView, 100 + items.length * 80), padding: 28, background: LAND.ink, color: '#fff', borderRadius: 28 }}>
            <div style={{ fontSize: 10, letterSpacing: 2, opacity: 0.6, fontWeight: 600, marginBottom: 14 }}>{t(COPY.cerydra.deployEyebrow, lang)}</div>
            <div style={{ fontFamily: SERIF, fontSize: 19, fontWeight: 500, lineHeight: 1.5 }}>{t(COPY.cerydra.deploy, lang)}</div>
          </div>
        </div>
      </div>
    </section>
  )
}

function Not({ lang }: { lang: Lang }) {
  const [ref, inView] = useReveal<HTMLElement>()
  const isMobile = useBreakpoint()
  return (
    <section ref={ref} style={{ padding: isMobile ? '72px 20px' : '112px 32px', background: LAND.dusk, color: '#fff', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: AURORA_DUSK, opacity: 0.7, pointerEvents: 'none' }} />
      <div style={{ position: 'relative', maxWidth: 820, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ ...fadeUp(inView), fontSize: 12, letterSpacing: 6, color: LAND.pink, marginBottom: 24, fontWeight: 500 }}>{t(COPY.cerydra.notEyebrow, lang)}</div>
        <h2
          style={{
            ...fadeUp(inView, 100),
            fontFamily: SERIF,
            fontSize: 'clamp(32px, 5vw, 60px)',
            fontWeight: 600,
            lineHeight: 1.15,
            letterSpacing: -1,
            margin: '0 0 24px',
            paddingBottom: '0.15em',
            background: `linear-gradient(180deg, #fff, ${LAND.pink})`,
            WebkitBackgroundClip: 'text',
            backgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {t(COPY.cerydra.notH, lang)}
        </h2>
        <p style={{ ...fadeUp(inView, 200), fontFamily: SERIF, fontSize: 18, lineHeight: 1.7, margin: '0 auto 40px', maxWidth: 640, color: 'rgba(255,255,255,.8)' }}>
          {t(COPY.cerydra.notBody, lang)}
        </p>
        {/* Clear glass over the dusk gradient: it bends the colour behind it. */}
        <div className="hy-reveal" style={fadeUp(inView, 300)}>
          <GlassButton asChild size="lg" tint={0.15}>
            <a href="/">← {t(COPY.shell.home, lang)}</a>
          </GlassButton>
        </div>
      </div>
    </section>
  )
}

export function CerydraPage() {
  const [lang, setLang] = useLang()
  usePageChrome(lang)
  return (
    <div data-screen-label="Cerydra" style={{ background: LAND.paper }}>
      <SiteNav lang={lang} setLang={setLang} product="Cerydra" productHref="/cerydra/" />
      <div style={{ position: 'relative', overflow: 'hidden', background: AURORA_LANDING }}>
        <Blobs
          blobs={[
            { top: '6%', left: '58%', size: 440, color: `${LAND.skyDeep}3a`, anim: 'hyDrift', seconds: 24 },
            { top: '28%', left: '6%', size: 360, color: `${LAND.lavenderDeep}33`, anim: 'hyDrift2', seconds: 30 },
            // Behind the capability cards.
            { top: '55%', left: '45%', size: 520, color: `${LAND.pinkDeep}33`, anim: 'hyDrift', seconds: 26 },
          ]}
        />
        <Hero lang={lang} />
        <What lang={lang} />
      </div>
      <Not lang={lang} />
      <SiteFooter lang={lang} />
    </div>
  )
}
