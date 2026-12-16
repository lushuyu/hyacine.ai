import type { CSSProperties } from 'react'

import { LAND } from '@/lib/brand'

import { Pansy } from './brand'

// The moving backdrop behind the glass: slow-drifting aurora blobs and falling pansies.
// Plain DOM (radial gradients and inline SVG), which is what the glass paints from.

type Blob = { top: string; left: string; size: number; color: string; anim: 'hyDrift' | 'hyDrift2'; seconds: number }

export function Blobs({ blobs }: { blobs: Blob[] }) {
  return (
    <div aria-hidden="true" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {blobs.map((b, i) => (
        <div
          key={i}
          className="hy-anim"
          style={{
            position: 'absolute',
            top: b.top,
            left: b.left,
            width: b.size,
            height: b.size,
            borderRadius: '50%',
            background: `radial-gradient(circle, ${b.color}, transparent 70%)`,
            animation: `${b.anim} ${b.seconds}s ease-in-out infinite`,
            filter: 'blur(10px)',
          }}
        />
      ))}
    </div>
  )
}

export function FallingPansies({ flowers }: { flowers: { x: number; d: number; s: number }[] }) {
  return (
    <>
      {flowers.map((f, i) => (
        <div
          key={i}
          aria-hidden="true"
          className="hy-anim"
          style={{ position: 'absolute', left: `${f.x}%`, top: -60, opacity: 0.5, animation: `hyFall 26s ${f.d}s linear infinite`, pointerEvents: 'none' } as CSSProperties}
        >
          <Pansy size={f.s} />
        </div>
      ))}
    </>
  )
}

export const eyebrowStyle: CSSProperties = { fontSize: 12, letterSpacing: 6, color: LAND.plum, opacity: 0.7, fontWeight: 500 }
