// Remaining landing sections — Demo (pinned email reveal), Privacy (dark), Providers (orbit), Features, OpenSource, Footer.

// Easing + window helpers (duplicated from sections-a so this file is self-contained)
function eoc(x) { return 1 - Math.pow(1 - Math.max(0, Math.min(1, x)), 3); }
function win(p, a, b) { return Math.max(0, Math.min(1, (p - a) / (b - a))); }

// ───────────── Demo — scroll-choreographed: 6 messy emails → stack → skeleton → real digest ─────────────
// Section is 360vh tall. sticky pin releases around p≈0.72 (since pin height = 100vh of 360vh = 27.8%
// remaining after section bottom hits viewport bottom). So all animation must finish by p=0.72; after that
// the final digest stays locked while the section scrolls away.
//
// Animation windows (within p 0..0.72, budget 0.72 total):
//   0.00 .. 0.08  dwell — messy emails visible, no motion
//   0.08 .. 0.30  gatherP — emails fly toward the center point, rotations relax toward 0
//   0.30 .. 0.42  stackP — they overlap into a tight card stack, z-stagger by 4px
//   0.42 .. 0.55  collapseP — stack collapses into a single blank card outline
//   0.55 .. 0.66  skelP — skeleton lines paint in row by row
//   0.66 .. 0.72  fillP — skeleton crossfades to real DigestCard
//   0.72 .. 1.00  locked final state (runway)
function DemoSection({ lang }) {
  const ref = React.useRef(null);
  const isMobile = useBreakpoint();
  const p = useScrollProgress(ref);

  // Mobile: bail out of the 360vh sticky choreography — the flying emails
  // rely on fixed pixel offsets that don't fit narrow viewports. Show a
  // static dark intro with the DigestCard below.
  if (isMobile) {
    return (
      <section ref={ref} id="demo" style={{ padding: '96px 20px', background: LAND.dusk, position: 'relative', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: AURORA_DUSK, opacity: 0.7, pointerEvents: 'none' }} />
        <div style={{ position: 'relative', maxWidth: 560, margin: '0 auto', color: '#fff' }}>
          <div style={{ fontSize: 12, letterSpacing: 6, color: LAND.pink, opacity: 0.8, marginBottom: 20, fontWeight: 500 }}>
            {t(COPY.demo.eyebrow, lang)}
          </div>
          <h2 style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(32px, 8vw, 52px)', fontWeight: 600, lineHeight: 1.1, letterSpacing: -1, margin: '0 0 20px', paddingBottom: '0.15em', whiteSpace: 'pre-line', background: `linear-gradient(180deg, #fff, ${LAND.pink})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {t(COPY.demo.h2, lang)}
          </h2>
          <p style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 16, color: '#fff', opacity: 0.75, lineHeight: 1.7, marginBottom: 40 }}>
            {t(COPY.demo.sub, lang)}
          </p>
          <div style={{ width: '100%' }}>
            <DigestCard compact={true} />
          </div>
        </div>
      </section>
    );
  }

  const dwellP    = win(p, 0.00, 0.08);
  const gatherP   = win(p, 0.08, 0.30);
  const stackP    = win(p, 0.30, 0.42);
  const collapseP = win(p, 0.42, 0.55);
  const skelP     = win(p, 0.55, 0.66);
  const fillP     = win(p, 0.66, 0.72);

  // 6 source emails — each has a starting offset (px, relative to card center) + rotation + color
  const EMAILS = [
    { x: -280, y: -180, rot: -14, color: LAND.pinkDeep,     label: 'Sarah Chen',     sub: 'Q3 planning — can we sync tomorrow?',     tag: 'Team' },
    { x:  300, y: -160, rot:  11, color: LAND.lavenderDeep, label: 'arXiv · Daily',  sub: '12 new papers in cs.CL',                   tag: 'Research' },
    { x: -320, y:   40, rot:   7, color: LAND.skyDeep,      label: 'GitHub',         sub: '3 PRs awaiting review in hyacine/core',    tag: 'Code' },
    { x:  260, y:   60, rot: -10, color: LAND.mintDeep,     label: 'Legal · Dropbox',sub: 'MSA v4 signed — countersigned PDF',        tag: 'Admin' },
    { x: -240, y:  200, rot:  15, color: LAND.gold,         label: 'Slack · #design',sub: '8 unread · Jordan mentioned you',          tag: 'Chat' },
    { x:  280, y:  220, rot:  -6, color: LAND.pink,         label: 'AWS Billing',    sub: 'October invoice — $1,284.22',              tag: 'Ops' },
  ];

  return (
    <section ref={ref} id="demo" style={{ height: '360vh', position: 'relative', background: LAND.dusk }}>
      <div style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden', background: AURORA_DUSK, display: 'flex', alignItems: 'center' }}>
        {/* soft dusk glow */}
        <div style={{ position: 'absolute', top: '20%', left: '10%', width: 500, height: 500, borderRadius: '50%', background: `radial-gradient(circle, ${LAND.pinkDeep}22, transparent 70%)`, filter: 'blur(40px)' }} />
        <div style={{ position: 'absolute', bottom: '10%', right: '10%', width: 600, height: 600, borderRadius: '50%', background: `radial-gradient(circle, ${LAND.lavenderDeep}33, transparent 70%)`, filter: 'blur(40px)' }} />

        <div style={{ position: 'relative', maxWidth: 1280, margin: '0 auto', padding: '0 32px', display: 'grid', gridTemplateColumns: '1fr 1.3fr', gap: 60, alignItems: 'center', width: '100%' }}>
          {/* Left — copy */}
          <div style={{ color: '#fff' }}>
            <div style={{ fontSize: 12, letterSpacing: 6, color: LAND.pink, opacity: 0.8, marginBottom: 20, fontWeight: 500 }}>
              {t(COPY.demo.eyebrow, lang)}
            </div>
            <h2 style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(40px, 5vw, 72px)', fontWeight: 600, lineHeight: 1.1, letterSpacing: -1.5, margin: '0 0 28px', paddingBottom: '0.15em', whiteSpace: 'pre-line', background: `linear-gradient(180deg, #fff, ${LAND.pink})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
              {t(COPY.demo.h2, lang)}
            </h2>
            <p style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 18, color: '#fff', opacity: 0.7, lineHeight: 1.7, maxWidth: 480 }}>
              {t(COPY.demo.sub, lang)}
            </p>
            {/* Scroll hint — only during dwell */}
            <div style={{
              marginTop: 32, fontSize: 11, letterSpacing: 3, color: '#fff', opacity: Math.max(0, 0.45 - gatherP * 0.9),
              fontFamily: '"JetBrains Mono", monospace',
            }}>
              ↓ SCROLL
            </div>
          </div>

          {/* Right — stage */}
          <div style={{ position: 'relative', height: 560, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {/* Source emails — fly to center, stack, then fade */}
            {EMAILS.map((em, i) => {
              // Per-email stagger so they don't all move in unison
              const emGather = eoc(Math.max(0, Math.min(1, (gatherP * 1.3) - i * 0.04)));
              const emStack  = eoc(stackP);
              const emCollapse = eoc(collapseP);

              // Position: starting offset lerps toward 0 during gather, then small stack offset
              const stackOffsetX = (i - 2.5) * 3;         // tiny horizontal nudge in the stack
              const stackOffsetY = i * 4 - 10;            // vertical stagger in the stack
              const currentX = em.x * (1 - emGather) + stackOffsetX * emGather;
              const currentY = em.y * (1 - emGather) + stackOffsetY * emGather;

              // Rotation: starting rot → 0 during gather, tiny wobble during stack
              const stackRot = (i - 2.5) * 1.5;
              const currentRot = em.rot * (1 - emGather) + stackRot * emGather;

              // Scale: 1 → 0.9 during stack → 0 during collapse
              const currentScale = (1 - emStack * 0.08) * (1 - emCollapse);

              // Opacity: 1 throughout, then fades during collapse
              const currentOpacity = 1 - emCollapse;

              return (
                <div key={i} style={{
                  position: 'absolute',
                  width: 240,
                  transform: `translate(${currentX}px, ${currentY}px) rotate(${currentRot}deg) scale(${currentScale})`,
                  opacity: currentOpacity,
                  zIndex: 10 + i,
                  transition: 'transform .1s linear, opacity .2s linear',
                  pointerEvents: 'none',
                }}>
                  <MiniEmail {...em} />
                </div>
              );
            })}

            {/* The emerging digest card — shell grows first (0.8 scale → 1), then content fills */}
            {collapseP > 0.05 && (
              <div style={{
                position: 'absolute',
                width: 'min(560px, 100%)',
                zIndex: 30,
                // Shell scales up evenly from the center — NOT a fade-in-after-reveal
                transform: `scale(${0.6 + eoc(collapseP) * 0.4})`,
                opacity: eoc(collapseP),
                transformOrigin: 'center center',
              }}>
                {/* Inner stage — both skeleton and real digest live here, both absolute-positioned
                    so the container height never jumps when we crossfade between them. */}
                <div style={{ position: 'relative' }}>
                  {/* Empty shell — visible early, anchors the card's height before content fills */}
                  <div style={{
                    background: '#fff',
                    borderRadius: 20,
                    boxShadow: `0 40px 100px ${LAND.lavenderDeep}55`,
                    border: `1px solid ${LAND.lavender}22`,
                    // Match DigestCard's natural height by rendering it invisibly as the spacer
                    visibility: 'hidden',
                  }}>
                    <DigestCard />
                  </div>

                  {/* Skeleton layer — paints rows in, fades as fillP grows */}
                  <div style={{
                    position: 'absolute', inset: 0,
                    background: '#fff',
                    borderRadius: 20,
                    padding: 36,
                    boxShadow: `0 40px 100px ${LAND.lavenderDeep}55`,
                    border: `1px solid ${LAND.lavender}22`,
                    opacity: 1 - eoc(fillP),
                    pointerEvents: fillP > 0.9 ? 'none' : 'auto',
                  }}>
                    <SkeletonRows progress={skelP} />
                  </div>

                  {/* Real digest layer — crossfades in, always in the same position */}
                  <div style={{
                    position: 'absolute', inset: 0,
                    opacity: eoc(fillP),
                  }}>
                    <DigestCard />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

// Tiny email card used in the messy → stacked phases of DemoSection
function MiniEmail({ label, sub, tag, color }) {
  return (
    <div style={{
      background: '#fff',
      borderRadius: 12,
      padding: '14px 16px',
      boxShadow: `0 20px 40px rgba(20,10,40,.35), 0 2px 6px rgba(0,0,0,.15)`,
      border: `1px solid ${color}44`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
        <div style={{ width: 8, height: 8, borderRadius: 4, background: color }} />
        <div style={{ fontSize: 12, fontWeight: 600, color: LAND.ink, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{label}</div>
        <div style={{ fontSize: 9, color: color, fontWeight: 600, letterSpacing: 0.5, textTransform: 'uppercase', padding: '2px 6px', background: `${color}18`, borderRadius: 4 }}>{tag}</div>
      </div>
      <div style={{ fontSize: 11, color: LAND.plum, opacity: 0.75, lineHeight: 1.4, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{sub}</div>
    </div>
  );
}

// Skeleton shimmer rows that "type in" as progress grows 0..1
function SkeletonRows({ progress }) {
  const ROWS = [
    { w: '35%', h: 10, mb: 14, tint: 0.25 },  // eyebrow
    { w: '75%', h: 18, mb: 24, tint: 0.55 },  // headline
    // section 1
    { w: '20%', h: 8,  mb: 10, tint: 0.35 },
    { w: '92%', h: 8,  mb: 7,  tint: 0.15 },
    { w: '78%', h: 8,  mb: 22, tint: 0.15 },
    // section 2
    { w: '22%', h: 8,  mb: 10, tint: 0.35 },
    { w: '88%', h: 8,  mb: 7,  tint: 0.15 },
    { w: '70%', h: 8,  mb: 22, tint: 0.15 },
    // section 3
    { w: '18%', h: 8,  mb: 10, tint: 0.35 },
    { w: '84%', h: 8,  mb: 7,  tint: 0.15 },
    { w: '64%', h: 8,  mb: 0,  tint: 0.15 },
  ];
  const n = ROWS.length;
  return (
    <div>
      {ROWS.map((r, i) => {
        // Each row has its own 0..1 window within overall progress
        const rowStart = i / n;
        const rowEnd   = (i + 0.6) / n;
        const rp = Math.max(0, Math.min(1, (progress - rowStart) / (rowEnd - rowStart)));
        const eased = eoc(rp);
        return (
          <div key={i} style={{
            position: 'relative',
            height: r.h,
            width: r.w,
            marginBottom: r.mb,
            borderRadius: r.h / 2,
            background: `rgba(42,31,61,${r.tint * 0.25})`,
            overflow: 'hidden',
          }}>
            {/* Fill bar — grows left→right like being typed */}
            <div style={{
              position: 'absolute',
              inset: 0,
              width: `${eased * 100}%`,
              background: `rgba(42,31,61,${r.tint})`,
              transition: 'width .15s linear',
            }} />
            {/* Caret at the leading edge */}
            {rp > 0 && rp < 1 && (
              <div style={{
                position: 'absolute',
                top: -2, bottom: -2,
                left: `calc(${eased * 100}% - 1px)`,
                width: 2,
                background: LAND.lavenderDeep,
                opacity: 0.7,
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ───────────── Privacy — dark section ─────────────
function PrivacySection({ lang }) {
  const [ref, inView] = useReveal();
  const isMobile = useBreakpoint();
  return (
    <section ref={ref} id="privacy" style={{ padding: isMobile ? '96px 20px' : '160px 32px', background: LAND.dusk, color: '#fff', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, background: AURORA_DUSK, opacity: 0.7 }} />
      <div style={{ position: 'relative', maxWidth: 1100, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ ...fadeUp(inView), fontSize: 12, letterSpacing: 6, color: LAND.pink, opacity: 0.8, marginBottom: 24, fontWeight: 500 }}>
          {t(COPY.privacy.eyebrow, lang)}
        </div>
        <h2 style={{ ...fadeUp(inView, 100), fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(42px, 6vw, 88px)', fontWeight: 600, lineHeight: 1.1, letterSpacing: -2, margin: '0 0 36px', paddingBottom: '0.15em', whiteSpace: 'pre-line', background: `linear-gradient(180deg, #fff, ${LAND.pink})`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          {t(COPY.privacy.h2, lang)}
        </h2>
        <p style={{ ...fadeUp(inView, 200), fontFamily: '"Noto Serif SC", serif', fontSize: 20, color: '#fff', opacity: 0.75, maxWidth: 720, margin: '0 auto 72px', lineHeight: 1.7 }}>
          {t(COPY.privacy.sub, lang)}
        </p>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: isMobile ? 12 : 16, maxWidth: 900, margin: '0 auto' }}>
          {COPY.privacy.points.map((pt, i) => (
            <div key={i} style={{ ...fadeUp(inView, 300 + i * 100), padding: 24, background: 'rgba(255,255,255,.06)', backdropFilter: 'blur(20px)', borderRadius: 16, border: '1px solid rgba(255,255,255,.12)' }}>
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none" style={{ marginBottom: 12 }}>
                <circle cx="14" cy="14" r="13" stroke={LAND.pink} strokeWidth="1.5" />
                <path d="M8 14l4 4 8-9" stroke={LAND.pink} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div style={{ fontSize: 14, color: '#fff', opacity: 0.9, lineHeight: 1.5, fontFamily: '"Noto Serif SC", serif' }}>{t(pt, lang)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ───────────── Providers — ensemble orbit ─────────────
function ProvidersSection({ lang }) {
  const [ref, inView] = useReveal();
  const isMobile = useBreakpoint();
  const providers = [
    { name: 'Anthropic', model: 'claude-sonnet-4-5', fmt: 'anthropic_http', color: LAND.pinkDeep },
    { name: 'Claude Code', model: 'oauth · sonnet', fmt: 'anthropic_cli', color: LAND.pinkDeep },
    { name: 'OpenAI', model: 'gpt-4.1 / 4o', fmt: 'openai_chat', color: LAND.lavenderDeep },
    { name: 'DeepSeek', model: 'deepseek-chat', fmt: 'anthropic_http', color: LAND.skyDeep },
    { name: 'Kimi', model: 'kimi-k2-0905', fmt: 'anthropic_http', color: LAND.gold },
    { name: '智谱 GLM', model: 'glm-4.6', fmt: 'anthropic_http', color: LAND.mint },
    { name: 'Groq', model: 'llama-3.3-70b', fmt: 'openai_chat', color: LAND.pink },
    { name: 'Ollama 本地', model: 'llama3.3', fmt: 'openai_chat', color: LAND.lavender },
  ];
  return (
    <section ref={ref} id="providers" style={{ padding: isMobile ? '96px 20px' : '160px 32px', background: '#fff' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', textAlign: 'center' }}>
        <div style={{ ...fadeUp(inView), fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.6, marginBottom: 20, fontWeight: 500 }}>{t(COPY.providers.eyebrow, lang)}</div>
        <h2 style={{ ...fadeUp(inView, 100), fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(40px, 6vw, 80px)', fontWeight: 600, color: LAND.ink, lineHeight: 1.1, letterSpacing: -1.5, margin: '0 0 24px' }}>{t(COPY.providers.h2, lang)}</h2>
        <p style={{ ...fadeUp(inView, 200), fontSize: 18, color: LAND.plum, opacity: 0.8, maxWidth: 640, margin: '0 auto 72px', lineHeight: 1.7, fontFamily: '"Noto Serif SC", serif' }}>{t(COPY.providers.sub, lang)}</p>

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? 'repeat(2, 1fr)' : 'repeat(4, 1fr)', gap: isMobile ? 12 : 16 }}>
          {providers.map((p, i) => (
            <div key={p.name} style={{
              ...fadeUp(inView, 300 + i * 60),
              padding: 24, background: '#fff', borderRadius: 16, border: `1px solid ${LAND.lavender}33`,
              boxShadow: `0 4px 20px ${LAND.lavender}22`, textAlign: 'left', transition: 'transform .3s, box-shadow .3s',
              cursor: 'default',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = `0 20px 40px ${p.color}33`; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = `0 4px 20px ${LAND.lavender}22`; }}
            >
              <div style={{ width: 10, height: 10, borderRadius: 5, background: p.color, marginBottom: 14 }} />
              <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 18, fontWeight: 600, color: LAND.ink, marginBottom: 6 }}>{p.name}</div>
              <div style={{ fontSize: 11, color: LAND.plum, opacity: 0.7, fontFamily: '"JetBrains Mono", monospace', marginBottom: 10 }}>{p.model}</div>
              <div style={{ fontSize: 10, color: LAND.plum, opacity: 0.5, fontFamily: '"JetBrains Mono", monospace', letterSpacing: 0.5 }}>{p.fmt}</div>
            </div>
          ))}
        </div>
        <div style={{ ...fadeUp(inView, 900), marginTop: 32, fontSize: 13, color: LAND.plum, opacity: 0.65, fontFamily: '"Noto Serif SC", serif' }}>
          {lang === 'zh' ? '或接入任何 Anthropic / OpenAI 兼容端点 —— OpenRouter · AiHubMix · Azure · LM Studio …' : 'Or point at any Anthropic- / OpenAI-compatible endpoint — OpenRouter, AiHubMix, Azure, LM Studio…'}
        </div>
      </div>
    </section>
  );
}

// ───────────── Features grid ─────────────
function FeaturesSection({ lang }) {
  const [ref, inView] = useReveal();
  const isMobile = useBreakpoint();
  return (
    <section ref={ref} id="features" style={{ padding: isMobile ? '96px 20px' : '160px 32px', background: '#FDFAFF' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ ...fadeUp(inView), fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.6, marginBottom: 20, fontWeight: 500 }}>{t(COPY.features.eyebrow, lang)}</div>
        <h2 style={{ ...fadeUp(inView, 100), fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(40px, 6vw, 80px)', fontWeight: 600, color: LAND.ink, lineHeight: 1.1, letterSpacing: -1.5, margin: isMobile ? '0 0 40px' : '0 0 72px', whiteSpace: 'pre-line' }}>{t(COPY.features.h2, lang)}</h2>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, 1fr)', gap: isMobile ? 14 : 28 }}>
          {COPY.features.items.map((f, i) => (
            <div key={i} style={{ ...fadeUp(inView, 200 + i * 80), padding: 32, background: '#fff', borderRadius: 18, border: `1px solid ${LAND.lavender}33` }}>
              <Pansy size={28} />
              <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: 22, fontWeight: 600, color: LAND.ink, marginTop: 14, marginBottom: 8 }}>{t(f.t, lang)}</div>
              <div style={{ fontSize: 14, color: LAND.plum, opacity: 0.75, lineHeight: 1.6 }}>{t(f.d, lang)}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ───────────── OpenSource CTA ─────────────
function OpenSourceSection({ lang }) {
  const [ref, inView] = useReveal();
  const isMobile = useBreakpoint();
  return (
    <section ref={ref} style={{ padding: isMobile ? '96px 20px' : '160px 32px', background: AURORA_LANDING, textAlign: 'center' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ ...fadeUp(inView), fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.6, marginBottom: 20, fontWeight: 500 }}>{t(COPY.os.eyebrow, lang)}</div>
        <h2 style={{ ...fadeUp(inView, 100), fontFamily: '"Noto Serif SC", serif', fontSize: 'clamp(48px, 8vw, 112px)', fontWeight: 600, color: LAND.ink, lineHeight: 1.05, letterSpacing: -2, margin: '0 0 28px' }}>{t(COPY.os.h2, lang)}</h2>
        <p style={{ ...fadeUp(inView, 200), fontFamily: '"Noto Serif SC", serif', fontSize: 20, color: LAND.plum, opacity: 0.8, lineHeight: 1.7, margin: '0 0 40px' }}>{t(COPY.os.sub, lang)}</p>
        <button
          onClick={() => window.open('https://github.com/lushuyu/Hyacine', '_blank', 'noreferrer')}
          style={{ ...fadeUp(inView, 300), background: LAND.ink, color: '#fff', border: 'none', padding: '16px 36px', borderRadius: 32, fontSize: 16, cursor: 'pointer', fontWeight: 500, boxShadow: '0 20px 50px rgba(42,31,61,.3)' }}>
          ★ {t(COPY.os.cta, lang)}
        </button>
      </div>
    </section>
  );
}

// ───────────── Footer ─────────────
function Footer({ lang }) {
  const isMobile = useBreakpoint();
  return (
    <footer style={{ padding: isMobile ? '56px 20px 28px' : '72px 32px 40px', background: LAND.dusk, color: '#fff' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '2fr 1fr 1fr 1fr', gap: isMobile ? 32 : 48, marginBottom: isMobile ? 36 : 60 }}>
          <div>
            <HyacineLogo size={32} color="#fff" label="Hyacine Daily" />
            <div style={{ marginTop: 16, fontFamily: '"Noto Serif SC", serif', fontSize: 15, color: '#fff', opacity: 0.7, lineHeight: 1.6, maxWidth: 300 }}>
              {t(COPY.footer.tag, lang)}
            </div>
          </div>
          {[
            { h: COPY.footer.cols.product, items: [
              { t: 'Download', href: 'https://github.com/lushuyu/Hyacine/releases' },
              { t: 'Changelog', href: 'https://github.com/lushuyu/Hyacine/blob/main/CHANGELOG.md' },
              { t: 'Roadmap', href: 'https://github.com/lushuyu/Hyacine/issues' },
            ] },
            { h: COPY.footer.cols.resources, items: [
              { t: 'Docs', href: 'https://github.com/lushuyu/Hyacine#quickstart' },
              { t: 'GitHub', href: 'https://github.com/lushuyu/Hyacine' },
              { t: 'Onboarding', href: 'https://github.com/lushuyu/Hyacine/blob/main/docs/ONBOARDING.md' },
            ] },
            { h: COPY.footer.cols.company, items: [
              { t: t(COPY.footer.org, lang), href: '/' },
              { t: 'Privacy', href: '#privacy' },
              { t: 'License (MIT)', href: 'https://github.com/lushuyu/Hyacine/blob/main/LICENSE' },
              { t: 'Contact', href: 'https://github.com/lushuyu/Hyacine/issues/new' },
            ] },
          ].map(col => (
            <div key={t(col.h, lang)}>
              <div style={{ fontSize: 11, letterSpacing: 2, color: '#fff', opacity: 0.5, fontWeight: 600, marginBottom: 16, textTransform: 'uppercase' }}>{t(col.h, lang)}</div>
              {col.items.map(it => (
                <a key={it.t}
                  href={it.href}
                  target={it.href.startsWith('http') ? '_blank' : undefined}
                  rel={it.href.startsWith('http') ? 'noreferrer' : undefined}
                  style={{ display: 'block', fontSize: 13, color: '#fff', opacity: 0.75, marginBottom: 10, cursor: 'pointer', textDecoration: 'none' }}>{it.t}</a>
              ))}
            </div>
          ))}
        </div>
        <div style={{ paddingTop: 28, borderTop: '1px solid rgba(255,255,255,.12)', display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 8 : 0, justifyContent: 'space-between', fontSize: 11, color: '#fff', opacity: 0.4, fontFamily: '"JetBrains Mono", monospace' }}>
          <a href="/" style={{ color: '#fff', textDecoration: 'none' }}>hyacine.ai · © 2026</a>
          <a href="https://github.com/lushuyu/Hyacine" target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none' }}>github.com/lushuyu/Hyacine</a>
        </div>
      </div>
    </footer>
  );
}

Object.assign(window, { DemoSection, PrivacySection, ProvidersSection, FeaturesSection, OpenSourceSection, Footer });
