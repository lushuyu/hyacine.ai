import { useState } from 'react'
import { GlassButton } from '@/components/liquid-glass/glass-button'
import type { Language } from '@/lib/language'

export function Figure({ src, lang }: { src: string; lang: Language }) {
  const [moving, setMoving] = useState(() => !matchMedia('(prefers-reduced-motion: reduce)').matches)
  const pause = lang === 'zh' ? '暂停插图动画' : 'Pause illustration'
  const play = lang === 'zh' ? '播放插图动画' : 'Play illustration'

  return (
    <div className="figure">
      <div className="drawing" data-moving={moving} aria-hidden="true">
        <img src={src} width="1400" height="1200" fetchPriority="high" alt="" />
        <svg viewBox="0 0 700 600" fill="none">
          <path d="M25 65h14m-7-7v14M661 65h14m-7-7v14M25 535h14m-7-7v14M661 535h14m-7-7v14"
            stroke="#9a98ae" strokeWidth="1.3" />
          <g transform="rotate(-28 350 300)">
            <ellipse cx="350" cy="300" rx="369" ry="156" stroke="#625796" strokeOpacity=".55" strokeDasharray="3 5" />
            <g className="tracer" fill="#6950d9" stroke="#fff" strokeWidth="2">
              <circle r="5.5" />
              <circle r="4" fill="#f379a9" />
              <circle r="4.5" fill="#6495fc" />
            </g>
          </g>
        </svg>
      </div>
      <div className="motion">
        <GlassButton className="w-10 !px-0" tint={0.32} aria-label={moving ? pause : play}
          title={moving ? pause : play} onClick={() => setMoving(!moving)}>
          <svg key={String(moving)} aria-hidden="true" viewBox="0 0 20 20" fill="currentColor">
            <path d={moving ? 'M5 3h3.5v14H5zM11.5 3H15v14h-3.5z' : 'M5 2 18 10 5 18Z'} />
          </svg>
        </GlassButton>
      </div>
    </div>
  )
}
