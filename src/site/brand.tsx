import { BRAND, SANS } from '@/lib/brand'

// Pansy / 堇 flower — 5 rounded petals. An accent, never the primary logo.
export function Pansy({ size = 40 }: { size?: number }) {
  const c = [BRAND.pink, '#E89BB4', BRAND.lavender, '#A890E0', BRAND.sky]
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((deg, i) => (
        <ellipse key={i} cx="20" cy="11" rx="6.5" ry="9" transform={`rotate(${deg} 20 20)`} fill={c[i % c.length]} opacity="0.85" />
      ))}
      <circle cx="20" cy="20" r="2.8" fill={BRAND.gold} />
    </svg>
  )
}

// "H" monogram + wordmark.
export function HyacineLogo({ size = 32, color = BRAND.ink, label = 'Hyacine' }: { size?: number; color?: string; label?: string }) {
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size * 0.3 }}>
      <span
        style={{
          width: size,
          height: size,
          borderRadius: size * 0.28,
          background: `linear-gradient(135deg, ${BRAND.pink} 0%, ${BRAND.lavender} 50%, ${BRAND.sky} 100%)`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: `0 2px 8px ${BRAND.lavender}66, inset 0 1px 0 rgba(255,255,255,.5)`,
        }}
      >
        <span style={{ fontSize: size * 0.55, fontWeight: 700, color: '#fff', fontFamily: '"Noto Serif SC", "Times New Roman", serif', letterSpacing: -0.5, textShadow: '0 1px 2px rgba(0,0,0,.15)' }}>H</span>
      </span>
      {label && <span style={{ fontSize: size * 0.55, fontWeight: 500, color, letterSpacing: 0.5, fontFamily: SANS }}>{label}</span>}
    </span>
  )
}
