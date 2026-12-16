// Cerydra product page (/cerydra/). Facts only: what it does, how it is
// deployed, and a plain statement of what it is not. No pricing, no sign-up.
// Depends on brand.jsx, site-brand.jsx, shell.jsx.

function CerydraHero({ lang }) {
  const isMobile = useBreakpoint();
  return (
    <section style={{ position: 'relative', paddingTop: isMobile ? 120 : 168, paddingBottom: isMobile ? 56 : 88 }}>
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '8%', left: '58%', width: 440, height: 440, borderRadius: '50%', background: `radial-gradient(circle, ${LAND.skyDeep}3a, transparent 70%)`, animation: 'hyDrift 24s ease-in-out infinite', filter: 'blur(10px)' }} />
        <div style={{ position: 'absolute', top: '35%', left: '6%', width: 360, height: 360, borderRadius: '50%', background: `radial-gradient(circle, ${LAND.lavenderDeep}33, transparent 70%)`, animation: 'hyDrift2 30s ease-in-out infinite', filter: 'blur(10px)' }} />
      </div>
      <div style={{ position: 'relative', maxWidth: 900, margin: '0 auto', padding: isMobile ? '0 20px' : '0 32px', textAlign: 'center' }}>
        <div style={{ fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.7, marginBottom: 24, fontWeight: 500 }}>
          {t(COPY.cerydra.eyebrow, lang)}
        </div>
        <h1 style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(52px, 9vw, 112px)', fontWeight: 600, color: LAND.ink, lineHeight: 1.05, letterSpacing: -2, margin: '0 0 24px' }}>
          Cerydra
        </h1>
        <p style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(18px, 2vw, 24px)', color: LAND.plum, opacity: 0.85, margin: 0, lineHeight: 1.6 }}>
          {t(COPY.cerydra.sub, lang)}
        </p>
      </div>
    </section>
  );
}

function CerydraWhat({ lang }) {
  const [ref, inView] = useReveal();
  const isMobile = useBreakpoint();
  const colors = [LAND.pinkDeep, LAND.lavenderDeep, LAND.skyDeep, LAND.mint, LAND.gold];
  return (
    <section ref={ref} style={{ position: 'relative', padding: isMobile ? '0 20px 80px' : '0 32px 120px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ ...fadeUp(inView), fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.6, marginBottom: isMobile ? 24 : 36, fontWeight: 500 }}>
          {t(COPY.cerydra.whatEyebrow, lang)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? 14 : 24 }}>
          {COPY.cerydra.items.map((it, i) => (
            <div key={i} style={{ ...fadeUp(inView, 100 + i * 80), padding: 28, background: '#fff', borderRadius: 18, border: `1px solid ${LAND.lavender}33` }}>
              <div style={{ width: 10, height: 10, borderRadius: 5, background: colors[i % colors.length], marginBottom: 16 }} />
              <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 21, fontWeight: 600, color: LAND.ink, marginBottom: 8 }}>{t(it.t, lang)}</div>
              <div style={{ fontSize: 14, color: LAND.plum, opacity: 0.75, lineHeight: 1.6 }}>{t(it.d, lang)}</div>
            </div>
          ))}
          {/* Deployment model sits in the same grid as the sixth tile. */}
          <div style={{ ...fadeUp(inView, 100 + COPY.cerydra.items.length * 80), padding: 28, background: LAND.ink, color: '#fff', borderRadius: 18 }}>
            <div style={{ fontSize: 10, letterSpacing: 2, opacity: 0.6, fontWeight: 600, marginBottom: 14 }}>{t(COPY.cerydra.deployEyebrow, lang)}</div>
            <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 19, fontWeight: 500, lineHeight: 1.5 }}>{t(COPY.cerydra.deploy, lang)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function CerydraNot({ lang }) {
  const [ref, inView] = useReveal();
  const isMobile = useBreakpoint();
  return (
    <section ref={ref} style={{ padding: isMobile ? '72px 20px' : '112px 32px', background: LAND.dusk, color: '#fff', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: AURORA_DUSK, opacity: 0.7, pointerEvents: 'none' }} />
      <div style={{ position: 'relative', maxWidth: 820, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ ...fadeUp(inView), fontSize: 12, letterSpacing: 6, color: LAND.pink, opacity: 0.8, marginBottom: 24, fontWeight: 500 }}>
          {t(COPY.cerydra.notEyebrow, lang)}
        </div>
        <h2 style={{ ...fadeUp(inView, 100), fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(32px, 5vw, 60px)', fontWeight: 600, lineHeight: 1.15, letterSpacing: -1, margin: '0 0 24px', paddingBottom: '0.15em', background: `linear-gradient(180deg, #fff, ${LAND.pink})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {t(COPY.cerydra.notH, lang)}
        </h2>
        <p style={{ ...fadeUp(inView, 200), fontFamily: '"Noto Serif SC", serif', fontSize: 18, opacity: 0.8, lineHeight: 1.7, margin: '0 auto 40px', maxWidth: 640 }}>
          {t(COPY.cerydra.notBody, lang)}
        </p>
        <a href="/" style={{ ...fadeUp(inView, 300), display: 'inline-block', padding: '12px 24px', borderRadius: 24, background: 'rgba(255,255,255,.1)', border: '1px solid rgba(255,255,255,.25)', color: '#fff', textDecoration: 'none', fontSize: 14, fontWeight: 500 }}>
          ← {t(COPY.shell.home, lang)}
        </a>
      </div>
    </section>
  );
}

// Hero + feature grid share one continuous aurora background.
function CerydraTop({ lang }) {
  return (
    <div style={{ position: 'relative', overflow: 'hidden', background: AURORA_LANDING }}>
      <CerydraHero lang={lang} />
      <CerydraWhat lang={lang} />
    </div>
  );
}

Object.assign(window, { CerydraTop, CerydraHero, CerydraWhat, CerydraNot });
