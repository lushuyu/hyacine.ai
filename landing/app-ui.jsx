// Beautified Hyacine app UI — redrawn welcome screen (onboarding 1/8)
// Shown in posters. NOT the real product screenshot, a polished promo version.

function HyacineAppUI({ scale = 1 }) {
  const w = 900, h = 680;
  return (
    <div style={{
      width: w, height: h, background: '#fff', borderRadius: 14,
      boxShadow: '0 30px 80px rgba(61, 42, 90, 0.25), 0 8px 24px rgba(61, 42, 90, 0.12)',
      overflow: 'hidden', position: 'relative',
      fontFamily: '"Inter", "Noto Sans SC", sans-serif',
      transform: `scale(${scale})`, transformOrigin: 'top left',
    }}>
      {/* window chrome */}
      <div style={{
        height: 42, background: '#FBFAFD', borderBottom: '1px solid #EFEAF5',
        display: 'flex', alignItems: 'center', padding: '0 14px', gap: 10,
      }}>
        <HyacineLogo size={20} showText={true} color={BRAND.ink} label="Hyacine Daily" />
        <div style={{ flex: 1 }} />
        <div style={{ display: 'flex', gap: 16, color: '#C8BED6', alignItems: 'center' }}>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 6h8" strokeLinecap="round"/></svg>
          <svg width="11" height="11" viewBox="0 0 11 11" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="1.5" y="1.5" width="8" height="8" rx="1"/></svg>
          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"><path d="M2 2l8 8M10 2l-8 8"/></svg>
        </div>
      </div>

      {/* progress row */}
      <div style={{ padding: '22px 28px 0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="#B8A8D0" strokeWidth="1.8" strokeLinecap="round">
          <path d="M11 4l-5 5 5 5" />
        </svg>
        <div style={{ fontSize: 13, color: '#8B7BA3', fontVariantNumeric: 'tabular-nums', letterSpacing: 0.5 }}>1 / 8</div>
        <div style={{ width: 18 }} />
      </div>

      {/* content */}
      <div style={{ padding: '36px 64px 36px', textAlign: 'center' }}>
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
          <Pansy size={48} />
        </div>
        <div style={{
          fontSize: 40, fontWeight: 600, color: BRAND.ink, letterSpacing: -0.5,
          fontFamily: '"Noto Serif SC", serif', marginBottom: 8,
        }}>欢迎</div>
        <div style={{ fontSize: 14, color: '#8B7BA3', marginBottom: 30 }}>
          你的 Outlook 每日摘要 &nbsp;—&nbsp; 由 Claude 生成
        </div>

        {/* language */}
        <div style={{ textAlign: 'left', marginBottom: 24 }}>
          <div style={{ fontSize: 12, color: '#8B7BA3', marginBottom: 10, fontWeight: 500 }}>语言</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div style={langCard(false)}>English</div>
            <div style={langCard(true)}>中文</div>
          </div>
        </div>

        {/* appearance */}
        <div style={{ textAlign: 'left', marginBottom: 28 }}>
          <div style={{ fontSize: 12, color: '#8B7BA3', marginBottom: 10, fontWeight: 500 }}>外观</div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
            <ApprearanceCard icon="☀" label="Light" selected={false} />
            <ApprearanceCard icon="☾" label="Dark" selected={false} />
            <ApprearanceCard icon="▢" label="System" selected={true} />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
          <button style={{
            background: `linear-gradient(135deg, ${BRAND.lavenderDeep} 0%, ${BRAND.pinkDeep} 100%)`,
            color: '#fff', border: 'none', padding: '10px 22px', borderRadius: 10,
            fontSize: 14, fontWeight: 500, cursor: 'pointer',
            boxShadow: `0 4px 14px ${BRAND.lavender}88`,
          }}>开始设置</button>
        </div>
      </div>
    </div>
  );
}

function langCard(selected) {
  return {
    padding: '16px 20px', borderRadius: 12, textAlign: 'center',
    fontSize: 15, fontWeight: 500, color: selected ? BRAND.lavenderDeep : BRAND.ink,
    border: selected ? `2px solid ${BRAND.lavenderDeep}` : '1.5px solid #EFEAF5',
    background: selected ? `linear-gradient(135deg, #FDFAFF 0%, #F5F0FC 100%)` : '#fff',
    boxShadow: selected ? `0 4px 12px ${BRAND.lavender}44` : 'none',
    cursor: 'pointer',
  };
}

function ApprearanceCard({ icon, label, selected }) {
  return (
    <div style={{
      padding: '20px 16px', borderRadius: 12, textAlign: 'center',
      border: selected ? `2px solid ${BRAND.lavenderDeep}` : '1.5px solid #EFEAF5',
      background: selected ? `linear-gradient(135deg, #FDFAFF 0%, #F5F0FC 100%)` : '#fff',
      boxShadow: selected ? `0 4px 12px ${BRAND.lavender}44` : 'none',
    }}>
      <div style={{ fontSize: 22, marginBottom: 8, color: selected ? BRAND.lavenderDeep : '#8B7BA3' }}>{icon}</div>
      <div style={{ fontSize: 13, fontWeight: 500, color: selected ? BRAND.lavenderDeep : BRAND.ink }}>{label}</div>
    </div>
  );
}

Object.assign(window, { HyacineAppUI });
