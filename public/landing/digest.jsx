// Abstract mail-chaos-to-digest morph + stylized preview used in Hero + Demo.
// No real email content — minimal stylized rectangles that read as "inbox".

// Inbox chaos → digest morph component, driven by progress 0..1
function InboxMorph({ progress = 0, w = 900, h = 600 }) {
  // 12 messy chips; at p=0 scattered, at p=1 collapsed into 4 neat rows
  const chips = React.useMemo(() => Array.from({ length: 12 }, (_, i) => {
    const seed = (i * 9301 + 49297) % 233280 / 233280;
    const seed2 = (i * 4241 + 73211) % 233280 / 233280;
    return {
      i,
      chaosX: 40 + seed * (w - 320),
      chaosY: 40 + seed2 * (h - 120),
      chaosRot: (seed - 0.5) * 24,
      chaosW: 240 + seed2 * 100,
      bucket: i % 4, // 0 today, 1 work, 2 ops, 3 fyi
      bucketIndex: Math.floor(i / 4),
    };
  }), [w, h]);

  const bucketColors = [LAND.pinkDeep, LAND.lavenderDeep, LAND.sky, LAND.gold];
  const bucketLabels = ['Today', 'Work', 'Ops', 'FYI'];

  // digest layout
  const digestX = 80, digestY = 80, digestW = w - 160;
  const headerH = 54;
  const bucketH = (h - 160 - headerH) / 4;

  const p = Math.max(0, Math.min(1, progress));
  const collapse = p; // eased by caller

  return (
    <svg viewBox={`0 0 ${w} ${h}`} width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="paperGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity="1" />
          <stop offset="1" stopColor="#FDFAFF" stopOpacity="1" />
        </linearGradient>
        <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur in="SourceAlpha" stdDeviation="6" />
          <feOffset dy="4" />
          <feComponentTransfer><feFuncA type="linear" slope="0.15" /></feComponentTransfer>
          <feMerge><feMergeNode /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      {/* target digest card behind */}
      <g opacity={collapse * 0.4 + 0.05}>
        <rect x={digestX} y={digestY} width={digestW} height={h - 160} rx="14"
          fill="url(#paperGrad)" stroke={LAND.lavender} strokeWidth="1" filter="url(#softShadow)" />
        <text x={digestX + 24} y={digestY + 34} fontFamily="'Noto Serif SC', serif"
          fontSize="20" fill={LAND.ink} fontWeight="600">Hyacine Daily · Digest</text>
      </g>

      {chips.map((c) => {
        const targetY = digestY + headerH + c.bucket * bucketH + 14 + c.bucketIndex * 16;
        const targetX = digestX + 24;
        const targetW = digestW - 48;
        const x = c.chaosX * (1 - collapse) + targetX * collapse;
        const y = c.chaosY * (1 - collapse) + targetY * collapse;
        const rot = c.chaosRot * (1 - collapse);
        const ww = c.chaosW * (1 - collapse) + targetW * collapse;
        const hh = 36 * (1 - collapse) + 10 * collapse;
        const fill = collapse > 0.6 ? bucketColors[c.bucket] : '#fff';
        const opacity = collapse > 0.85 ? 0.85 : 1;
        return (
          <g key={c.i} transform={`translate(${x} ${y}) rotate(${rot})`}>
            <rect width={ww} height={hh} rx={hh / 2} fill={fill} opacity={opacity}
              stroke={collapse < 0.6 ? LAND.lavender + '88' : 'none'}
              strokeWidth={1} filter={collapse < 0.5 ? 'url(#softShadow)' : undefined} />
            {collapse < 0.4 && (
              <>
                <circle cx={18} cy={18} r="7" fill={bucketColors[c.bucket]} opacity={0.7} />
                <rect x={34} y={12} width={ww * 0.5} height={4} rx={2} fill={LAND.plum} opacity={0.5} />
                <rect x={34} y={22} width={ww * 0.3} height={3} rx={1.5} fill={LAND.plum} opacity={0.3} />
              </>
            )}
          </g>
        );
      })}

      {/* bucket labels fade in */}
      {collapse > 0.7 && bucketLabels.map((lab, i) => (
        <g key={lab} opacity={(collapse - 0.7) / 0.3}>
          <text x={digestX + 24} y={digestY + headerH + i * bucketH + 4}
            fontFamily="'Inter', sans-serif" fontSize="11" fontWeight="600"
            fill={bucketColors[i]} letterSpacing="2">{lab.toUpperCase()}</text>
        </g>
      ))}
    </svg>
  );
}

// Stylized digest preview card — used in Demo section (final state, pretty version)
function DigestCard({ compact = false }) {
  const pad = compact ? 24 : 36;
  return (
    <div style={{
      background: 'linear-gradient(180deg, #fff, #FDFAFF)', borderRadius: 18,
      boxShadow: '0 40px 100px rgba(61,42,90,.18), 0 10px 30px rgba(61,42,90,.1)',
      border: `1px solid ${LAND.lavender}33`, overflow: 'hidden',
      fontFamily: '"Inter", "Noto Sans SC", sans-serif',
    }}>
      {/* header band */}
      <div style={{
        padding: `${pad}px ${pad}px 20px`, background: AURORA_LANDING,
        borderBottom: `1px solid ${LAND.lavender}33`,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10, opacity: 0.7 }}>
          <Pansy size={22} />
          <div style={{ fontSize: 11, letterSpacing: 3, color: LAND.plum, fontWeight: 600 }}>HYACINE DAILY · DIGEST</div>
        </div>
        <div style={{ fontFamily: '"Noto Serif SC", serif', fontSize: compact ? 22 : 30, fontWeight: 600, color: LAND.ink, letterSpacing: -0.3 }}>
          Tuesday, April 22 — a calm start.
        </div>
        <div style={{ marginTop: 8, fontSize: 12, color: LAND.plum, opacity: 0.7 }}>
          121 new · 4 calendar events · 3 require you today
        </div>
      </div>

      {/* stat row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1, background: LAND.lavender + '22' }}>
        {[
          ['121', 'emails', LAND.pinkDeep],
          ['4', 'events', LAND.lavenderDeep],
          ['3', 'must-do', LAND.skyDeep],
          ['24', 'FYI', LAND.gold],
        ].map(([n, l, c]) => (
          <div key={l} style={{ background: '#fff', padding: '14px 12px', textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 600, color: c, fontFamily: '"Noto Serif SC", serif' }}>{n}</div>
            <div style={{ fontSize: 10, color: LAND.plum, opacity: 0.7, textTransform: 'uppercase', letterSpacing: 1 }}>{l}</div>
          </div>
        ))}
      </div>

      {/* sections */}
      <div style={{ padding: pad }}>
        {[
          { label: '今日必做 · TODAY', color: LAND.pinkDeep, items: [
            { t: '10:30 与 Sarah 的 1:1', s: 'Calendar · 30 min · 议程已列在邮件中' },
            { t: '回复法务关于 NDA 的追问', s: 'Legal · 昨天提过两次 · 需今日响应' },
            { t: '确认周四航班', s: 'Travel · 最迟今晚 · Expedia 提醒' },
          ] },
          { label: '研究工作 · WORK', color: LAND.lavenderDeep, items: [
            { t: 'arXiv: Mamba-SSM scaling laws', s: '与你上周读的 RWKV 论文互补，值得一看' },
            { t: 'PR #2341 等你 review', s: 'hyacine/pipeline · 中等复杂度 · 无 merge 冲突' },
          ] },
          { label: '账户日常 · OPS', color: LAND.skyDeep, items: [
            { t: '5 封订阅 · 已折叠', s: 'Substack / Medium / arXiv daily / HN / Paul Graham' },
          ] },
          { label: 'FYI', color: LAND.gold, items: [
            { t: '18 封通知类 · 已摘要', s: 'GitHub 18 条，Notion 3 条，Calendar 4 条' },
          ] },
        ].map((sec, i) => (
          <div key={i} style={{ marginBottom: i === 3 ? 0 : 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <div style={{ width: 8, height: 8, borderRadius: 4, background: sec.color }} />
              <div style={{ fontSize: 10, fontWeight: 700, letterSpacing: 2, color: sec.color }}>{sec.label}</div>
              <div style={{ flex: 1, height: 1, background: `${sec.color}22` }} />
            </div>
            {sec.items.map((it, j) => (
              <div key={j} style={{ padding: '10px 0 10px 18px', borderLeft: `2px solid ${sec.color}33`, marginBottom: 6 }}>
                <div style={{ fontSize: 13, color: LAND.ink, fontWeight: 500, fontFamily: '"Noto Serif SC", serif' }}>{it.t}</div>
                <div style={{ fontSize: 11, color: LAND.plum, opacity: 0.75, marginTop: 3 }}>{it.s}</div>
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* footer */}
      <div style={{ padding: `14px ${pad}px`, borderTop: `1px solid ${LAND.lavender}33`, background: '#FDFAFF', fontSize: 10, color: LAND.plum, opacity: 0.55, fontFamily: '"JetBrains Mono", monospace', display: 'flex', justifyContent: 'space-between' }}>
        <span>hyacine · {new Date().toISOString().slice(0, 10)}</span>
        <span>claude-sonnet-4-5</span>
      </div>
    </div>
  );
}

Object.assign(window, { InboxMorph, DigestCard });
