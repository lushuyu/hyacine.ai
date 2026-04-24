// Landing-page sections — each exports a component, composes in app.jsx.

// ───────────── Sticky nav ─────────────
function Nav({ lang, setLang }) {
  const [scrolled, setScrolled] = React.useState(false);
  const isMobile = useBreakpoint();
  React.useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  const items = ['features', 'how', 'privacy', 'providers', 'docs'];
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
      background: scrolled ? 'rgba(253,250,255,.78)' : 'transparent',
      backdropFilter: scrolled ? 'saturate(180%) blur(20px)' : 'none',
      borderBottom: scrolled ? `1px solid ${LAND.lavender}33` : '1px solid transparent',
      transition: 'all .4s cubic-bezier(.2,.7,.2,1)',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: isMobile ? '12px 18px' : '14px 32px', display: 'flex', alignItems: 'center', gap: isMobile ? 10 : 32 }}>
        <HyacineLogo size={28} color={LAND.ink} />
        <div style={{ flex: 1, display: isMobile ? 'none' : 'flex', gap: 28, justifyContent: 'center' }}>
          {items.map(k => (
            <a key={k}
              href={k === 'docs' ? 'https://github.com/lushuyu/Hyacine#quickstart' : `#${k}`}
              target={k === 'docs' ? '_blank' : undefined}
              rel={k === 'docs' ? 'noreferrer' : undefined}
              style={{ fontSize: 13, color: LAND.ink, opacity: 0.75, textDecoration: 'none', fontWeight: 450 }}>
              {t(COPY.nav[k], lang)}
            </a>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
            style={{ background: 'transparent', border: `1px solid ${LAND.lavender}66`, color: LAND.plum, padding: '6px 12px', borderRadius: 20, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
            {lang === 'zh' ? 'EN' : '中'}
          </button>
          <button
            onClick={() => window.open('https://github.com/lushuyu/Hyacine/releases', '_blank', 'noreferrer')}
            style={{
            background: LAND.ink, color: '#fff', border: 'none', padding: '8px 16px', borderRadius: 20, fontSize: 13, cursor: 'pointer', fontWeight: 500,
          }}>{t(COPY.nav.download, lang)}</button>
        </div>
      </div>
    </div>
  );
}

// ───────────── Hero ─────────────
function Hero({ lang }) {
  const ref = React.useRef(null);
  const p = useScrollProgress(ref);
  // Morph runs 0..0.6 of progress — after that the digest settles
  const morph = Math.min(1, p / 0.6);
  // OS-aware primary CTA — mac/win/linux/other → correct COPY key
  const os = useOS();
  const ctaKey = os === 'win' ? 'cta1Alt' : os === 'linux' ? 'cta1Linux' : os === 'other' ? 'cta1Other' : 'cta1';
  const isMobile = useBreakpoint();

  return (
    <section ref={ref} style={{ position: 'relative', minHeight: '100vh', paddingTop: isMobile ? 92 : 120, overflow: 'hidden', background: AURORA_LANDING }}>
      {/* aurora blobs — slow drift */}
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
        <div style={{ position: 'absolute', top: '10%', left: '60%', width: 500, height: 500, borderRadius: '50%', background: `radial-gradient(circle, ${LAND.pinkDeep}44, transparent 70%)`, animation: 'hyDrift 22s ease-in-out infinite', filter: 'blur(10px)' }} />
        <div style={{ position: 'absolute', top: '35%', left: '5%', width: 400, height: 400, borderRadius: '50%', background: `radial-gradient(circle, ${LAND.skyDeep}44, transparent 70%)`, animation: 'hyDrift2 28s ease-in-out infinite', filter: 'blur(10px)' }} />
      </div>

      {/* falling pansies */}
      {[{x: 12, d: 0, s: 32}, {x: 78, d: 4, s: 40}, {x: 45, d: 8, s: 24}, {x: 88, d: 12, s: 28}, {x: 25, d: 16, s: 20}].map((f, i) => (
        <div key={i} style={{
          position: 'absolute', left: `${f.x}%`, top: -60, opacity: 0.6,
          animation: `hyFall 24s ${f.d}s linear infinite`,
        }}>
          <Pansy size={f.s} />
        </div>
      ))}

      <div style={{ position: 'relative', maxWidth: 1100, margin: '0 auto', padding: isMobile ? '48px 20px 44px' : '80px 32px 60px', textAlign: 'center' }}>
        <div style={{ fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.7, marginBottom: 24, fontFamily: '"Inter", sans-serif', fontWeight: 500 }}>
          {t(COPY.hero.eyebrow, lang)}
        </div>
        <h1 style={{
          fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(48px, 8vw, 112px)', fontWeight: 600,
          color: LAND.ink, lineHeight: 1.05, letterSpacing: -2, margin: '0 0 28px', whiteSpace: 'pre-line',
        }}>{t(COPY.hero.h1, lang)}</h1>
        <p style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(16px, 1.6vw, 22px)', color: LAND.plum, opacity: 0.8, maxWidth: 680, margin: '0 auto 36px', lineHeight: 1.6 }}>
          {t(COPY.hero.sub, lang)}
        </p>
        <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
          <button
            onClick={() => window.open('https://github.com/lushuyu/Hyacine/releases', '_blank', 'noreferrer')}
            style={{ background: LAND.ink, color: '#fff', border: 'none', padding: '14px 28px', borderRadius: 28, fontSize: 15, cursor: 'pointer', fontWeight: 500, boxShadow: '0 10px 30px rgba(42,31,61,.25)' }}>
            {t(COPY.hero[ctaKey], lang)}
          </button>
          <button
            onClick={() => window.open('https://github.com/lushuyu/Hyacine', '_blank', 'noreferrer')}
            style={{ background: 'rgba(255,255,255,.7)', color: LAND.ink, border: `1px solid ${LAND.lavender}88`, padding: '14px 28px', borderRadius: 28, fontSize: 15, cursor: 'pointer', fontWeight: 500, backdropFilter: 'blur(10px)' }}>
            ★ {t(COPY.hero.cta2, lang)}
          </button>
        </div>
        <div style={{ fontSize: 12, color: LAND.plum, opacity: 0.55, fontFamily: '"JetBrains Mono", monospace' }}>
          {t(COPY.hero.platforms, lang)}
        </div>

        {/* Hero visual — the digest card itself, with source emails floating in */}
        <div style={{ marginTop: isMobile ? 40 : 72, position: 'relative', maxWidth: 1100, marginLeft: 'auto', marginRight: 'auto', height: isMobile ? 420 : 640 }}>
          <HeroDigestStage progress={p} isMobile={isMobile} />
        </div>
      </div>
    </section>
  );
}

// Hero stage: raw inbox chips on the sides → a beautifully framed DigestCard in center.
// Scroll progress (0..1) deepens parallax; chips gently drift toward the card as you scroll.
function HeroDigestStage({ progress = 0, isMobile = false }) {
  const p = Math.max(0, Math.min(1, progress));
  const ease = 1 - Math.pow(1 - p, 2);

  // Side chips: source-email stubs that converge toward the card.
  const leftChips = [
    { y: 40, label: 'GitHub', sub: '18 new notifications', hint: LAND.lavenderDeep, rot: -4 },
    { y: 160, label: 'arXiv daily', sub: 'Mamba-SSM scaling laws', hint: LAND.skyDeep, rot: 3 },
    { y: 300, label: 'Substack', sub: '5 newsletters', hint: LAND.gold, rot: -6 },
    { y: 450, label: 'Slack digest', sub: '#eng-platform', hint: LAND.mint, rot: 5 },
  ];
  const rightChips = [
    { y: 40, label: 'Sarah Chen', sub: '1:1 — Tuesday 10:30', hint: LAND.pinkDeep, rot: 5 },
    { y: 160, label: 'Legal', sub: 'NDA follow-up', hint: LAND.pinkDeep, rot: -3 },
    { y: 300, label: 'Expedia', sub: 'Flight confirmation', hint: LAND.lavenderDeep, rot: 4 },
    { y: 450, label: 'PR #2341', sub: 'hyacine/pipeline', hint: LAND.skyDeep, rot: -5 },
  ];

  return (
    <div style={{ position: 'relative', width: '100%', height: '100%' }}>
      {/* Soft glow behind card */}
      <div style={{ position: 'absolute', top: '10%', left: '50%', width: 640, height: 500, transform: 'translateX(-50%)', borderRadius: '50%', background: `radial-gradient(ellipse, ${LAND.lavender}77, transparent 70%)`, filter: 'blur(40px)', pointerEvents: 'none' }} />

      {/* Side chips — hidden on mobile where there's no room for them */}
      {!isMobile && leftChips.map((c, i) => (
        <SourceChip key={'L' + i} side="left" {...c} p={ease} delay={i * 0.06} />
      ))}
      {!isMobile && rightChips.map((c, i) => (
        <SourceChip key={'R' + i} side="right" {...c} p={ease} delay={i * 0.06} />
      ))}

      {/* The digest card — center, floating */}
      <div style={{
        position: 'absolute', top: 0, left: '50%',
        transform: `translateX(-50%) translateY(${-p * 20}px)`,
        width: isMobile ? 'min(360px, 92%)' : 'min(620px, 62%)',
        transition: 'transform .15s linear',
      }}>
        <DigestCard compact={true} />
      </div>
    </div>
  );
}

function SourceChip({ side, y, label, sub, hint, rot, p, delay }) {
  // As p grows, chips drift toward card and fade.
  const local = Math.max(0, Math.min(1, (p - delay) / (1 - delay)));
  const pullX = local * (side === 'left' ? 120 : -120);
  const opacity = 1 - local * 0.7;
  const scale = 1 - local * 0.08;
  return (
    <div style={{
      position: 'absolute',
      [side]: '2%',
      top: y,
      transform: `translateX(${pullX}px) rotate(${rot}deg) scale(${scale})`,
      opacity,
      transition: 'transform .2s linear, opacity .2s linear',
      width: 220,
      background: '#fff',
      borderRadius: 12,
      padding: '12px 14px',
      boxShadow: `0 10px 30px ${LAND.lavender}44, 0 2px 8px rgba(42,31,61,.06)`,
      border: `1px solid ${LAND.lavender}22`,
      pointerEvents: 'none',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <div style={{ width: 6, height: 6, borderRadius: 3, background: hint }} />
        <div style={{ fontSize: 12, fontWeight: 600, color: LAND.ink, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</div>
        <div style={{ fontSize: 9, color: LAND.plum, opacity: 0.5, fontFamily: '"JetBrains Mono", monospace' }}>now</div>
      </div>
      <div style={{ fontSize: 11, color: LAND.plum, opacity: 0.7, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub}</div>
    </div>
  );
}

// ───────────── Problem ─────────────
function ProblemSection({ lang }) {
  const [ref, inView] = useReveal();
  const isMobile = useBreakpoint();
  return (
    <section ref={ref} style={{ padding: isMobile ? '96px 20px' : '160px 32px', background: '#fff' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ ...fadeUp(inView), fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.6, marginBottom: 20, fontWeight: 500 }}>
          {t(COPY.problem.eyebrow, lang)}
        </div>
        <h2 style={{
          ...fadeUp(inView, 100),
          fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(40px, 6vw, 80px)', fontWeight: 600,
          color: LAND.ink, lineHeight: 1.1, letterSpacing: -1.5, margin: isMobile ? '0 0 48px' : '0 0 80px', whiteSpace: 'pre-line',
        }}>{t(COPY.problem.h2, lang)}</h2>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? 44 : 40 }}>
          {[
            { n: 121, s: '', col: LAND.pinkDeep, lab: COPY.problem.stat1Label, sub: COPY.problem.stat1Sub },
            { n: 2.6, s: 'h', col: LAND.lavenderDeep, lab: COPY.problem.stat2Label, sub: COPY.problem.stat2Sub, dec: 1 },
            { n: 4, s: '', col: LAND.skyDeep, lab: COPY.problem.stat3Label, sub: COPY.problem.stat3Sub },
          ].map((st, i) => (
            <div key={i} style={{ ...fadeUp(inView, 200 + i * 120) }}>
              <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(60px, 8vw, 120px)', fontWeight: 600, color: st.col, lineHeight: 1, letterSpacing: -3, marginBottom: 16 }}>
                <CountUp to={st.n} suffix={st.s} decimals={st.dec || 0} />
              </div>
              <div style={{ fontSize: 15, color: LAND.ink, fontWeight: 500, marginBottom: 6 }}>{t(st.lab, lang)}</div>
              <div style={{ fontSize: 13, color: LAND.plum, opacity: 0.65 }}>{t(st.sub, lang)}</div>
            </div>
          ))}
        </div>

        <div style={{ ...fadeUp(inView, 600), marginTop: isMobile ? 56 : 100, fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(22px, 4vw, 36px)', color: LAND.plum, textAlign: 'center', fontWeight: 500, letterSpacing: -0.5 }}>
          {t(COPY.problem.kicker, lang)}
        </div>
      </div>
    </section>
  );
}

// ───────────── How it works — pinned scroll ─────────────
// Scroll drives a single progress 0..1. We carve it into three windows:
//   step 0: 0.00 .. 0.33  (device code → paste → connected)
//   step 1: 0.33 .. 0.66  (scan providers → pick one → connected)
//   step 2: 0.66 .. 1.00  (mail icon → opens → morphs into digest)
// Each window maps to its own local progress (0..1) so animations play smoothly.
function HowItWorks({ lang }) {
  const ref = React.useRef(null);
  const isMobile = useBreakpoint();
  const p = useScrollProgress(ref);

  const steps = [
    { t: COPY.how.s1Title, b: COPY.how.s1Body, color: LAND.pinkDeep },
    { t: COPY.how.s2Title, b: COPY.how.s2Body, color: LAND.lavenderDeep },
    { t: COPY.how.s3Title, b: COPY.how.s3Body, color: LAND.skyDeep },
  ];

  // Mobile: the 480vh sticky + scroll-driven visualization is unreadable
  // on a phone. Fall back to a plain 3-card stack with ordinary reveal.
  if (isMobile) {
    return (
      <section ref={ref} id="how" style={{ padding: '96px 20px', background: '#FDFAFF' }}>
        <div style={{ maxWidth: 560, margin: '0 auto' }}>
          <div style={{ fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.6, marginBottom: 20, fontWeight: 500 }}>
            {t(COPY.how.eyebrow, lang)}
          </div>
          <h2 style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(32px, 8vw, 52px)', fontWeight: 600, color: LAND.ink, lineHeight: 1.1, letterSpacing: -1, margin: '0 0 40px', whiteSpace: 'pre-line' }}>
            {t(COPY.how.h2, lang)}
          </h2>
          {steps.map((s, i) => (
            <div key={i} style={{
              padding: '22px 20px', marginBottom: 14, borderRadius: 14,
              background: '#fff', boxShadow: `0 10px 30px ${s.color}22`,
              border: `1px solid ${s.color}44`,
            }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{
                  width: 34, height: 34, borderRadius: 17, background: s.color,
                  color: '#fff', fontFamily: '"Noto Serif SC", serif', fontSize: 17, fontWeight: 600,
                  display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                }}>{i + 1}</div>
                <div>
                  <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 20, fontWeight: 600, color: LAND.ink, marginBottom: 6 }}>{t(s.t, lang)}</div>
                  <div style={{ fontSize: 14, color: LAND.plum, opacity: 0.85, lineHeight: 1.6 }}>{t(s.b, lang)}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  // Desktop: sticky pin drives a single 0..1 progress carved into three
  // windows (one per step). Budget math documented below.
  //
  // Three animation windows. sticky pin releases around p ≈ (H - 100vh)/H
  // where H = 480vh → ~0.79. So ALL animation must finish before ~0.78.
  // Budget: steps use 0..0.78 for animation, 0.78..1 is scroll-out runway.
  // Each step: 0.26 wide, anim in middle 60% (0.052 head dwell, 0.156 anim, 0.052 tail dwell)
  //   step 0 window: 0.00 .. 0.26  anim: 0.052 .. 0.208
  //   step 1 window: 0.26 .. 0.52  anim: 0.312 .. 0.468
  //   step 2 window: 0.52 .. 0.78  anim: 0.572 .. 0.728
  // After 0.78 everything is locked at final state while the section scrolls away.
  const active = p < 0.26 ? 0 : p < 0.52 ? 1 : 2;

  function stepLp(i) {
    if (i !== active) return 0;
    const animStart = i * 0.26 + 0.052;
    const animEnd   = i * 0.26 + 0.208;
    return Math.max(0, Math.min(1, (p - animStart) / (animEnd - animStart)));
  }
  const lp = [stepLp(0), stepLp(1), stepLp(2)];

  return (
    <section ref={ref} id="how" style={{ height: '480vh', position: 'relative', background: '#FDFAFF' }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', display: 'flex', alignItems: 'center', overflow: 'hidden' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 32px', width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 80, alignItems: 'center' }}>
          <div>
            <div style={{ fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.6, marginBottom: 20, fontWeight: 500 }}>
              {t(COPY.how.eyebrow, lang)}
            </div>
            <h2 style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(36px, 5vw, 64px)', fontWeight: 600, color: LAND.ink, lineHeight: 1.1, letterSpacing: -1, margin: '0 0 48px', whiteSpace: 'pre-line' }}>
              {t(COPY.how.h2, lang)}
            </h2>
            {steps.map((s, i) => (
              <div key={i} style={{
                padding: '20px 24px', marginBottom: 14, borderRadius: 14,
                background: active === i ? '#fff' : 'transparent',
                boxShadow: active === i ? `0 10px 30px ${s.color}22` : 'none',
                border: `1px solid ${active === i ? s.color + '55' : 'transparent'}`,
                transition: 'all .5s cubic-bezier(.2,.7,.2,1)',
                opacity: active === i ? 1 : 0.35,
              }}>
                <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                  <div style={{
                    width: 36, height: 36, borderRadius: 18, background: s.color,
                    color: '#fff', fontFamily: '"Noto Serif SC", serif', fontSize: 18, fontWeight: 600,
                    display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
                  }}>{i + 1}</div>
                  <div>
                    <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 22, fontWeight: 600, color: LAND.ink, marginBottom: 6 }}>{t(s.t, lang)}</div>
                    <div style={{ fontSize: 14, color: LAND.plum, opacity: 0.85, lineHeight: 1.6 }}>{t(s.b, lang)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ position: 'relative', height: 520 }}>
            <StepOneConnect lp={lp[0]} visible={active === 0} />
            <StepTwoPick    lp={lp[1]} visible={active === 1} />
            <StepThreeOpen  lp={lp[2]} visible={active === 2} />
          </div>
        </div>
      </div>
    </section>
  );
}

// Utility: ease-out-cubic
function eoc(x) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3); }
// Utility: map a sub-window of 0..1 → 0..1
function win(p, a, b) { return Math.max(0, Math.min(1, (p - a) / (b - a))); }

// ── Step 1 — device-code auth ──
// 0.00–0.25: card appears, device code fades in digit-by-digit
// 0.25–0.55: code "copies" (highlight pulse), browser window slides in from right showing microsoft.com/devicelogin
// 0.55–0.80: code types itself into browser input, "Continue" button highlights
// 0.80–1.00: card flips to "Connected" with green check + mail list appears
function StepOneConnect({ lp, visible }) {
  // Freeze lp at whatever value it had the moment we lose visibility, so the exit
  // animation plays from the finished state (not from lp=0 which would snap the
  // browser back off-screen before exitP fades it out).
  const frozenLp = React.useRef(lp);
  if (visible) frozenLp.current = lp;
  const useLp = visible ? lp : frozenLp.current;

  const codeP       = win(useLp, 0.00, 0.22);
  const copyP       = win(useLp, 0.25, 0.40);
  const browserP    = win(useLp, 0.30, 0.55);
  const typeP       = win(useLp, 0.55, 0.80);
  const connectedP  = win(useLp, 0.82, 1.00);

  // Smooth exit progress: when we leave step 1, animate outward over 0.45s instead of snapping.
  const [exitP, setExitP] = React.useState(visible ? 0 : 1);
  React.useEffect(() => {
    const start = performance.now();
    const from = exitP;
    const to = visible ? 0 : 1;
    if (from === to) return;
    let raf;
    const tick = (now) => {
      const e = Math.min(1, (now - start) / 450);
      const eased = 1 - Math.pow(1 - e, 2);
      setExitP(from + (to - from) * eased);
      if (e < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [visible]);

  const code = 'H7X2-9KQB';
  const shownCode = code.slice(0, Math.round(codeP * code.length));
  const shownTyped = code.slice(0, Math.round(typeP * code.length));

  return (
    <div style={{
      position: 'absolute', inset: 0,
      opacity: 1 - exitP, pointerEvents: 'none',
    }}>
      {/* Card — left — slides left and fades on exit */}
      <div style={{
        position: 'absolute', top: '50%', left: '4%',
        transform: `translateY(-50%) translateX(${(browserP > 0 ? -20 * browserP : 0) - exitP * 80}px) scale(${1 - exitP * 0.08})`,
        opacity: 1 - exitP,
        width: 320, background: '#fff', borderRadius: 18, padding: 24,
        boxShadow: `0 30px 80px ${LAND.lavender}55`, border: `1px solid ${LAND.lavender}22`,
      }}>
        {/* Microsoft glyph */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 18 }}>
          <div style={{ width: 20, height: 20, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 2 }}>
            <div style={{ background: '#F25022' }} />
            <div style={{ background: '#7FBA00' }} />
            <div style={{ background: '#00A4EF' }} />
            <div style={{ background: '#FFB900' }} />
          </div>
          <div style={{ fontSize: 12, color: LAND.plum, opacity: 0.7, fontWeight: 500 }}>Microsoft · Outlook</div>
        </div>

        {connectedP < 0.4 ? (
          <>
            <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 17, fontWeight: 600, color: LAND.ink, marginBottom: 6 }}>
              Enter this code
            </div>
            <div style={{ fontSize: 11, color: LAND.plum, opacity: 0.6, marginBottom: 14 }}>
              at microsoft.com/devicelogin
            </div>
            <div style={{
              padding: '14px 16px', borderRadius: 10,
              background: copyP > 0 ? `${LAND.mint}55` : `${LAND.lavender}22`,
              border: `1px dashed ${copyP > 0 ? LAND.mintDeep : LAND.lavender}`,
              fontFamily: '"JetBrains Mono", monospace', fontSize: 20, letterSpacing: 3,
              color: LAND.ink, fontWeight: 600, textAlign: 'center',
              transition: 'background .4s, border-color .4s',
              position: 'relative',
            }}>
              {shownCode || '\u00A0'}
              {codeP < 1 && codeP > 0 && <span style={{ opacity: 0.6 }}>▌</span>}
              {copyP > 0.1 && copyP < 1 && (
                <div style={{
                  position: 'absolute', inset: 0, borderRadius: 10,
                  background: `${LAND.mintDeep}33`,
                  opacity: 1 - copyP,
                  transform: `scale(${1 + copyP * 0.15})`,
                  pointerEvents: 'none',
                }} />
              )}
            </div>
            <div style={{ marginTop: 12, fontSize: 10, color: LAND.plum, opacity: 0.5, fontFamily: '"JetBrains Mono", monospace', textAlign: 'center' }}>
              Expires in 15:00
            </div>
          </>
        ) : (
          <div style={{ opacity: eoc(connectedP), transition: 'opacity .4s' }}>
            <div style={{
              width: 48, height: 48, borderRadius: 24, background: LAND.mintDeep,
              display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14,
              color: '#fff', fontSize: 22,
            }}>✓</div>
            <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 17, fontWeight: 600, color: LAND.ink, marginBottom: 4 }}>
              Connected
            </div>
            <div style={{ fontSize: 12, color: LAND.plum, opacity: 0.7, marginBottom: 14 }}>
              sarah@company.com
            </div>
            {/* mail list stubs */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {['Q3 Planning', 'arXiv · Daily', 'GitHub · Issues'].map((m, i) => (
                <div key={i} style={{
                  padding: '8px 10px', background: `${LAND.lavender}22`, borderRadius: 6,
                  fontSize: 11, color: LAND.ink,
                  opacity: eoc(Math.max(0, Math.min(1, (connectedP - 0.3 - i * 0.15) / 0.3))),
                  transform: `translateX(${(1 - eoc(Math.max(0, Math.min(1, (connectedP - 0.3 - i * 0.15) / 0.3)))) * -8}px)`,
                }}>{m}</div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Browser — slides in from right, slides OUT to right on exit */}
      <div style={{
        position: 'absolute', top: '50%', right: '2%',
        transform: `translateY(-50%) translateX(${(1 - eoc(browserP)) * 120 + exitP * 140}%) scale(${1 - exitP * 0.1})`,
        opacity: eoc(browserP) * (1 - exitP),
        width: 280, background: '#fff', borderRadius: 14,
        boxShadow: `0 20px 60px ${LAND.lavender}44`, border: `1px solid ${LAND.lavender}22`,
        overflow: 'hidden',
      }}>
        {/* browser chrome */}
        <div style={{ padding: '10px 12px', background: '#F7F5FB', borderBottom: `1px solid ${LAND.lavender}22`, display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 8, height: 8, borderRadius: 4, background: '#FF6058' }} />
          <div style={{ width: 8, height: 8, borderRadius: 4, background: '#FFBD2E' }} />
          <div style={{ width: 8, height: 8, borderRadius: 4, background: '#28C840' }} />
          <div style={{ marginLeft: 8, padding: '3px 10px', background: '#fff', borderRadius: 4, fontSize: 9, color: LAND.plum, fontFamily: '"JetBrains Mono", monospace', flex: 1, textAlign: 'center' }}>
            microsoft.com/devicelogin
          </div>
        </div>
        <div style={{ padding: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: LAND.ink, marginBottom: 14 }}>Enter code</div>
          <div style={{
            padding: '10px 12px', border: `2px solid ${typeP > 0.95 ? LAND.mintDeep : LAND.lavender}88`,
            borderRadius: 6, fontFamily: '"JetBrains Mono", monospace', fontSize: 16,
            letterSpacing: 2, color: LAND.ink, minHeight: 24, marginBottom: 14,
            transition: 'border-color .3s',
          }}>
            {shownTyped}
            {typeP > 0 && typeP < 1 && <span style={{ opacity: 0.5 }}>▌</span>}
          </div>
          <div style={{
            padding: '8px 14px', background: typeP > 0.95 ? LAND.ink : `${LAND.lavender}55`,
            color: typeP > 0.95 ? '#fff' : LAND.plum, borderRadius: 6, fontSize: 11,
            textAlign: 'center', fontWeight: 500, transition: 'all .3s',
            transform: typeP > 0.95 ? 'scale(1.02)' : 'scale(1)',
          }}>Continue</div>
        </div>
      </div>
    </div>
  );
}

// ── Step 2 — pick a provider ──
// 0.00–0.30: 8 cards appear, a scan beam sweeps across them
// 0.30–0.55: scan settles on Claude (card highlights + lifts)
// 0.55–0.85: other cards fade; Claude slides to center + grows
// 0.85–1.00: "Connected" chip appears under it
function StepTwoPick({ lp, visible }) {
  const enterP   = win(lp, 0.00, 0.15);
  const scanP    = win(lp, 0.10, 0.45);   // beam sweep
  const pickP    = win(lp, 0.40, 0.60);   // selected card highlights
  const fadeP    = win(lp, 0.55, 0.75);   // ALL grid cards fade out (including chosen)
  const centerP  = win(lp, 0.62, 0.88);   // chosen card materializes at center
  const doneP    = win(lp, 0.88, 1.00);   // connected chip

  const PROVIDERS = ['Claude', 'Claude Code', 'OpenAI', 'DeepSeek', 'Kimi', 'GLM', 'Groq', 'Ollama'];
  const CHOSEN = 0;

  return (
    <div style={{
      position: 'absolute', inset: 0,
      opacity: visible ? 1 : 0, pointerEvents: 'none',
      transition: 'opacity .5s',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ position: 'relative', width: 420, height: 440 }}>
        {/* Scan beam */}
        {scanP > 0 && scanP < 1 && (
          <div style={{
            position: 'absolute', top: 0, bottom: 0,
            left: `${scanP * 100}%`,
            width: 60, marginLeft: -30,
            background: `linear-gradient(90deg, transparent, ${LAND.skyDeep}55, transparent)`,
            filter: 'blur(8px)', pointerEvents: 'none',
            transition: 'left .1s linear',
          }} />
        )}

        {/* 4x2 grid — cards animate to center as pickP grows */}
        <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gridTemplateRows: 'repeat(2, 1fr)', gap: 12 }}>
          {PROVIDERS.map((name, i) => {
            const isChosen = i === CHOSEN;
            const delay = i * 0.05;
            const showP = eoc(Math.max(0, Math.min(1, (enterP - delay) / (1 - delay))));

            // Every grid tile (chosen included) fades completely as centerP takes over.
            // This frees the visual space so only the centered card is on screen.
            const gridFade = 1 - eoc(fadeP);

            return (
              <div key={name} style={{
                position: 'relative',
                opacity: showP * gridFade,
                transform: `translateY(${(1 - showP) * 16}px) scale(${isChosen ? 1 + pickP * 0.06 : 1 - fadeP * 0.1})`,
                transition: 'transform .4s, opacity .4s',
                zIndex: isChosen ? 10 : 1,
              }}>
                <ProviderTile
                  name={name}
                  selected={isChosen && pickP > 0.3}
                  intensity={isChosen ? pickP : 0}
                />
              </div>
            );
          })}
        </div>

        {/* Chosen card — floats to center as centerP grows */}
        {centerP > 0.1 && (
          <div style={{
            position: 'absolute',
            top: '50%', left: '50%',
            transform: `translate(-50%, -50%) scale(${0.9 + eoc(centerP) * 0.6})`,
            opacity: eoc(centerP),
            pointerEvents: 'none',
          }}>
            <div style={{
              padding: '24px 32px', background: LAND.ink, color: '#fff',
              borderRadius: 18, boxShadow: `0 30px 80px ${LAND.lavenderDeep}66`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
              minWidth: 200,
            }}>
              {/* Anthropic mark */}
              <div style={{ width: 36, height: 36, borderRadius: 8, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', color: LAND.ink, fontFamily: '"Noto Serif SC", serif', fontSize: 20, fontWeight: 600 }}>C</div>
              <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 18, fontWeight: 600 }}>Claude</div>
              <div style={{ fontSize: 10, opacity: 0.6, fontFamily: '"JetBrains Mono", monospace' }}>claude-sonnet-4-5</div>
              {doneP > 0 && (
                <div style={{
                  marginTop: 4,
                  padding: '5px 12px', background: LAND.mintDeep, color: '#fff',
                  borderRadius: 12, fontSize: 10, fontWeight: 600, letterSpacing: 0.5,
                  display: 'flex', alignItems: 'center', gap: 6,
                  opacity: eoc(doneP),
                  transform: `scale(${0.85 + eoc(doneP) * 0.15})`,
                }}>
                  <span style={{ width: 5, height: 5, borderRadius: 3, background: '#fff' }} />
                  CONNECTED
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ProviderTile({ name, selected, intensity }) {
  return (
    <div style={{
      width: '100%', height: '100%', minHeight: 90,
      background: selected ? LAND.ink : '#fff',
      color: selected ? '#fff' : LAND.ink,
      borderRadius: 14,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: 12, fontWeight: 500,
      boxShadow: selected
        ? `0 10px 30px ${LAND.lavenderDeep}77, 0 0 0 2px ${LAND.lavenderDeep}`
        : `0 4px 12px ${LAND.lavender}22`,
      border: selected ? 'none' : `1px solid ${LAND.lavender}33`,
      textAlign: 'center', padding: 8,
      transition: 'background .4s, color .4s, box-shadow .4s',
    }}>{name}</div>
  );
}

// ── Step 3 — mail opens and becomes a digest ──
// 0.00–0.25: a closed envelope icon sits center, subtle float
// 0.25–0.50: envelope flap opens, a slip of paper lifts out
// 0.50–0.80: paper expands, envelope fades, a skeleton digest card forms
// 0.80–1.00: skeleton fills with real content (the DigestCard)
function StepThreeOpen({ lp, visible }) {
  const openP   = win(lp, 0.15, 0.45);   // flap opens
  const liftP   = win(lp, 0.30, 0.60);   // paper lifts out
  const morphP  = win(lp, 0.55, 0.85);   // morph into card
  const fillP   = win(lp, 0.80, 1.00);   // content fills

  // envelope shrinks/fades as card appears
  const envOpacity = 1 - eoc(morphP);
  const envScale = 1 - eoc(morphP) * 0.4;

  return (
    <div style={{
      position: 'absolute', inset: 0,
      opacity: visible ? 1 : 0, pointerEvents: 'none',
      transition: 'opacity .5s',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {/* Envelope */}
        <div style={{
          position: 'absolute',
          opacity: envOpacity,
          transform: `scale(${envScale}) translateY(${-liftP * 12}px)`,
          transition: 'transform .2s linear',
          width: 220, height: 150,
        }}>
          {/* envelope body */}
          <div style={{
            position: 'absolute', inset: 0,
            background: '#fff', borderRadius: 10,
            boxShadow: `0 20px 60px ${LAND.lavender}55`,
            border: `1px solid ${LAND.lavender}33`,
            overflow: 'hidden',
          }}>
            {/* back triangle lines (visible when flap open) */}
            <div style={{
              position: 'absolute', inset: 0,
              background: `linear-gradient(135deg, ${LAND.lavender}11 50%, ${LAND.lavender}22 50%)`,
            }} />
          </div>

          {/* paper slip rising out */}
          <div style={{
            position: 'absolute',
            top: liftP > 0 ? -40 * eoc(liftP) : 0,
            left: '12%', right: '12%',
            height: '80%',
            background: '#fff',
            borderRadius: 4,
            boxShadow: liftP > 0 ? `0 8px 20px ${LAND.lavender}44` : 'none',
            padding: 14,
            opacity: liftP,
            transform: `rotate(${-2 + liftP * 2}deg)`,
          }}>
            <div style={{ height: 4, background: `${LAND.ink}22`, borderRadius: 2, marginBottom: 8, width: '70%' }} />
            <div style={{ height: 3, background: `${LAND.ink}11`, borderRadius: 2, marginBottom: 6 }} />
            <div style={{ height: 3, background: `${LAND.ink}11`, borderRadius: 2, marginBottom: 6, width: '85%' }} />
            <div style={{ height: 3, background: `${LAND.ink}11`, borderRadius: 2, width: '60%' }} />
          </div>

          {/* flap — rotates open around top edge */}
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '60%',
            transformOrigin: 'top center',
            transform: `perspective(600px) rotateX(${eoc(openP) * 180}deg)`,
            transition: 'transform .1s linear',
            background: '#fff',
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            borderTop: `1px solid ${LAND.lavender}33`,
            backfaceVisibility: 'hidden',
          }} />
          <div style={{
            position: 'absolute', top: 0, left: 0, right: 0, height: '60%',
            transformOrigin: 'top center',
            transform: `perspective(600px) rotateX(${eoc(openP) * 180 - 180}deg)`,
            transition: 'transform .1s linear',
            background: `${LAND.lavender}11`,
            clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
            borderTop: `1px solid ${LAND.lavender}33`,
            backfaceVisibility: 'hidden',
          }} />
        </div>

        {/* Morphing digest card — grows in place of the paper slip */}
        {morphP > 0.05 && (
          <div style={{
            position: 'absolute',
            width: `min(${220 + eoc(morphP) * 260}px, 92%)`,
            opacity: eoc(morphP),
            transform: `scale(${0.9 + eoc(morphP) * 0.15})`,
            transformOrigin: 'center',
          }}>
            {/* skeleton → real content crossfade */}
            <div style={{ position: 'relative' }}>
              {/* Real digest card */}
              <div style={{ opacity: eoc(fillP) }}>
                <DigestCard compact={true} />
              </div>
              {/* Skeleton overlay, fades out as fillP grows */}
              {fillP < 1 && (
                <div style={{
                  position: 'absolute', inset: 0,
                  background: '#fff',
                  borderRadius: 18,
                  padding: 22,
                  boxShadow: `0 20px 60px ${LAND.lavender}44`,
                  border: `1px solid ${LAND.lavender}22`,
                  opacity: 1 - eoc(fillP),
                }}>
                  <div style={{ height: 8, background: `${LAND.lavender}44`, borderRadius: 4, marginBottom: 10, width: '40%' }} />
                  <div style={{ height: 14, background: `${LAND.ink}22`, borderRadius: 4, marginBottom: 16, width: '75%' }} />
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{ marginBottom: 12 }}>
                      <div style={{ height: 6, background: `${LAND.ink}15`, borderRadius: 3, marginBottom: 5, width: ['85%', '70%', '90%'][i] }} />
                      <div style={{ height: 6, background: `${LAND.ink}0D`, borderRadius: 3, width: ['65%', '50%', '72%'][i] }} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { Nav, Hero, ProblemSection, HowItWorks });
