// Org homepage (/) — wordmark, positioning line, three project cards.
// Depends on brand.jsx, site-brand.jsx, shell.jsx.

function OrgHero({ lang }) {
  const isMobile = useBreakpoint();
  return (
    <section style={{ position: 'relative', paddingTop: isMobile ? 120 : 168, paddingBottom: isMobile ? 64 : 96 }}>
      {/* aurora blobs — slow drift */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '5%', left: '62%', width: 460, height: 460, borderRadius: '50%', background: `radial-gradient(circle, ${LAND.pinkDeep}3a, transparent 70%)`, animation: 'hyDrift 22s ease-in-out infinite', filter: 'blur(10px)' }} />
        <div style={{ position: 'absolute', top: '40%', left: '4%', width: 380, height: 380, borderRadius: '50%', background: `radial-gradient(circle, ${LAND.skyDeep}3a, transparent 70%)`, animation: 'hyDrift2 28s ease-in-out infinite', filter: 'blur(10px)' }} />
      </div>
      {/* a few falling pansies — fewer than on /daily/, on purpose */}
      {[{ x: 14, d: 0, s: 26 }, { x: 82, d: 7, s: 32 }, { x: 52, d: 14, s: 20 }].map((f, i) => (
        <div key={i} aria-hidden="true" style={{ position: 'absolute', left: `${f.x}%`, top: -60, opacity: 0.5, animation: `hyFall 26s ${f.d}s linear infinite`, pointerEvents: 'none' }}>
          <Pansy size={f.s} />
        </div>
      ))}

      <div style={{ position: 'relative', maxWidth: 1000, margin: '0 auto', padding: isMobile ? '0 20px' : '0 32px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: isMobile ? 28 : 36 }}>
          <HyacineLogo size={isMobile ? 48 : 64} color={LAND.ink} label="Hyacine" />
        </div>
        <div style={{ fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.7, marginBottom: 24, fontWeight: 500 }}>
          {t(COPY.org.eyebrow, lang)}
        </div>
        <h1 style={{
          fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(34px, 5.4vw, 68px)', fontWeight: 600,
          color: LAND.ink, lineHeight: 1.15, letterSpacing: -1.2, margin: 0, whiteSpace: 'pre-line',
        }}>{t(COPY.org.h1, lang)}</h1>
      </div>
    </section>
  );
}

function ProjectCard({ href, external, name, kind, desc, cta, color, delay, inView }) {
  const [hover, setHover] = React.useState(false);
  return (
    <a href={href}
      onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)} onBlur={() => setHover(false)}
      style={{
        ...fadeUp(inView, delay),
        display: 'flex', flexDirection: 'column', textDecoration: 'none', color: LAND.ink,
        padding: 30, background: '#fff', borderRadius: 18,
        border: `1px solid ${hover ? color + '66' : LAND.lavender + '33'}`,
        boxShadow: hover ? `0 24px 50px ${color}33` : `0 4px 20px ${LAND.lavender}22`,
        transform: hover ? 'translateY(-4px)' : (inView ? 'translateY(0)' : 'translateY(28px)'),
        transition: 'transform .35s cubic-bezier(.2,.7,.2,1), box-shadow .35s, border-color .35s, opacity .9s',
      }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
        <div style={{ width: 10, height: 10, borderRadius: 5, background: color }} />
        <div style={{ fontSize: 10, letterSpacing: 2, color: LAND.plum, opacity: 0.7, fontWeight: 600 }}>{kind}</div>
      </div>
      <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 26, fontWeight: 600, letterSpacing: -0.3, marginBottom: 10 }}>{name}</div>
      <div style={{ fontSize: 14, color: LAND.plum, opacity: 0.8, lineHeight: 1.65, flex: 1 }}>{desc}</div>
      <div style={{ marginTop: 22, fontSize: 13, fontWeight: 500, color: LAND.ink, display: 'flex', alignItems: 'center', gap: 6 }}>
        {cta} <span style={{ transition: 'transform .3s', transform: hover ? 'translateX(3px)' : 'none' }}>{external ? '↗' : '→'}</span>
        {external && (
          <span style={{ marginLeft: 'auto', fontSize: 11, fontWeight: 400, color: LAND.plum, opacity: 0.5, fontFamily: '"JetBrains Mono", monospace' }}>
            {href.replace(/^https?:\/\//, '')}
          </span>
        )}
      </div>
    </a>
  );
}

function OrgWork({ lang }) {
  const [ref, inView] = useReveal();
  const isMobile = useBreakpoint();
  const c = COPY.org.cards;
  const cards = [
    { href: '/daily/', name: 'Hyacine Daily', kind: t(c.daily.kind, lang), desc: t(c.daily.d, lang), cta: t(COPY.org.open, lang), color: LAND.pinkDeep },
    { href: 'https://bench.hyacine.ai', external: true, name: 'Bench', kind: t(c.bench.kind, lang), desc: t(c.bench.d, lang), cta: t(COPY.org.visit, lang), color: LAND.lavenderDeep },
    { href: '/cerydra/', name: 'Cerydra', kind: t(c.cerydra.kind, lang), desc: t(c.cerydra.d, lang), cta: t(COPY.org.open, lang), color: LAND.skyDeep },
  ];
  return (
    <section ref={ref} id="work" style={{ position: 'relative', padding: isMobile ? '0 20px 96px' : '0 32px 140px' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ ...fadeUp(inView), fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.6, marginBottom: isMobile ? 24 : 36, fontWeight: 500 }}>
          {t(COPY.org.workEyebrow, lang)}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? 14 : 24 }}>
          {cards.map((cd, i) => <ProjectCard key={cd.name} {...cd} delay={100 + i * 100} inView={inView} />)}
        </div>
      </div>
    </section>
  );
}

// Hero + cards share one continuous aurora background (no seam between them).
function OrgHome({ lang }) {
  return (
    <div style={{ position: 'relative', overflow: 'hidden', background: AURORA_LANDING }}>
      <OrgHero lang={lang} />
      <OrgWork lang={lang} />
    </div>
  );
}

Object.assign(window, { OrgHome, OrgHero, OrgWork, ProjectCard });
