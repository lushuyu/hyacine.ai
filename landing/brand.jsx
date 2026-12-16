// Shared brand tokens, logo, flower motif, and placeholder components

const BRAND = {
  pink: '#F4B6C9',
  pinkDeep: '#E89BB4',
  lavender: '#C9B8F0',
  lavenderDeep: '#A890E0',
  sky: '#A8D5F5',
  skyDeep: '#7FB8E8',
  mint: '#BDE3C8',
  gold: '#E8C77A',
  goldDeep: '#C9A856',
  cream: '#FAF5E8',
  creamWarm: '#F3EBD7',
  ink: '#2A1F3D',
  inkDeep: '#1A1028',
  plum: '#3D2A5A',
};

// Aurora sky gradient — the signature Hyacine look
const AURORA_BG = `
  radial-gradient(ellipse 80% 60% at 20% 20%, ${BRAND.pink}cc 0%, transparent 55%),
  radial-gradient(ellipse 70% 55% at 85% 25%, ${BRAND.lavender}dd 0%, transparent 55%),
  radial-gradient(ellipse 90% 65% at 70% 85%, ${BRAND.sky}cc 0%, transparent 60%),
  radial-gradient(ellipse 60% 50% at 15% 85%, ${BRAND.mint}aa 0%, transparent 55%),
  linear-gradient(160deg, #FFF4F8 0%, #F0E8FB 50%, #E6F2FB 100%)
`;

const AURORA_BG_DEEP = `
  radial-gradient(ellipse 80% 60% at 20% 20%, ${BRAND.pink}88 0%, transparent 55%),
  radial-gradient(ellipse 70% 55% at 85% 25%, ${BRAND.lavender}99 0%, transparent 55%),
  radial-gradient(ellipse 90% 65% at 70% 85%, ${BRAND.sky}88 0%, transparent 60%),
  linear-gradient(160deg, #2A1F3D 0%, #3D2A5A 50%, #1A1028 100%)
`;

// Pansy / 堇 flower — 5 rounded petals. Used as an accent, never as primary logo.
function Pansy({ size = 40, colors, style }) {
  const c = colors || [BRAND.pink, BRAND.pinkDeep, BRAND.lavender, BRAND.lavenderDeep, BRAND.sky];
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" style={style}>
      {[0, 72, 144, 216, 288].map((deg, i) => (
        <ellipse key={i} cx="20" cy="11" rx="6.5" ry="9"
          transform={`rotate(${deg} 20 20)`}
          fill={c[i % c.length]} opacity="0.85" />
      ))}
      <circle cx="20" cy="20" r="2.8" fill={BRAND.gold} />
    </svg>
  );
}

// Brand logo — "H" monogram + wordmark. `label` defaults to the org name;
// product pages pass their own (e.g. "Hyacine Daily").
function HyacineLogo({ size = 32, color = BRAND.ink, withFlower = true, showText = true, label = 'Hyacine' }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.3, fontFamily: '"Noto Serif SC", serif' }}>
      <div style={{
        width: size, height: size, borderRadius: size * 0.28,
        background: `linear-gradient(135deg, ${BRAND.pink} 0%, ${BRAND.lavender} 50%, ${BRAND.sky} 100%)`,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        boxShadow: `0 2px 8px ${BRAND.lavender}66, inset 0 1px 0 rgba(255,255,255,.5)`,
        position: 'relative',
      }}>
        <span style={{
          fontSize: size * 0.55, fontWeight: 700, color: '#fff',
          fontFamily: '"Noto Serif SC", "Times New Roman", serif',
          letterSpacing: -0.5,
          textShadow: '0 1px 2px rgba(0,0,0,.15)',
        }}>H</span>
      </div>
      {showText && <span style={{ fontSize: size * 0.55, fontWeight: 500, color, letterSpacing: 0.5, fontFamily: '"Inter", "Noto Sans SC", sans-serif' }}>{label}</span>}
    </div>
  );
}

// Simple decorative sparkle/star
function Sparkle({ size = 12, color = BRAND.gold, style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 12 12" style={style}>
      <path d="M6 0 L7 5 L12 6 L7 7 L6 12 L5 7 L0 6 L5 5 Z" fill={color} />
    </svg>
  );
}

// Ribbon/cloud motif — soft bezier blob
function Cloud({ w = 120, h = 60, color = '#fff', opacity = 0.7, style }) {
  return (
    <svg width={w} height={h} viewBox="0 0 120 60" style={style}>
      <path d="M20 45 Q5 45 10 30 Q10 15 25 18 Q30 5 50 10 Q65 0 75 12 Q95 8 100 25 Q115 25 110 45 Z"
        fill={color} opacity={opacity} />
    </svg>
  );
}

// Striped placeholder for images we don't have
function Placeholder({ w, h, label, style }) {
  return (
    <div style={{
      width: w, height: h,
      background: `repeating-linear-gradient(45deg, #F3EBD7 0 8px, #EBE0C3 8px 16px)`,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontFamily: '"JetBrains Mono", monospace', fontSize: 11,
      color: '#8a7a4a', textAlign: 'center',
      ...style,
    }}>{label}</div>
  );
}

Object.assign(window, { BRAND, AURORA_BG, AURORA_BG_DEEP, Pansy, HyacineLogo, Sparkle, Cloud, Placeholder });
