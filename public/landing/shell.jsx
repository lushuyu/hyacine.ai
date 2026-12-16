// Shared page chrome for every page on hyacine.ai (/, /daily/, /cerydra/).
// Depends on brand.jsx (HyacineLogo) and site-brand.jsx (LAND, COPY, t, useBreakpoint).

const ORG_GITHUB = 'https://github.com/lushuyu';

// "Hyacine / Product" breadcrumb. The org part always links home ("/").
// With no product, it renders the plain org wordmark.
function BrandCrumb({ product, productHref = '#', color = LAND.ink, size = 28 }) {
  const isMobile = useBreakpoint();
  const linkStyle = { textDecoration: 'none', color, display: 'inline-flex', alignItems: 'center' };
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: isMobile ? 6 : 10, minWidth: 0 }}>
      <a href="/" aria-label="Hyacine — home" style={linkStyle}>
        <HyacineLogo size={size} color={color} label="Hyacine" />
      </a>
      {product && (
        <>
          <span aria-hidden="true" style={{ color, opacity: 0.3, fontSize: size * 0.55 }}>/</span>
          <a href={productHref} style={{ ...linkStyle, fontSize: size * 0.55, fontWeight: 500, letterSpacing: 0.5, fontFamily: '"Inter", "Noto Sans SC", sans-serif', whiteSpace: 'nowrap' }}>
            {product}
          </a>
        </>
      )}
    </div>
  );
}

function LangToggle({ lang, setLang }) {
  return (
    <button onClick={() => setLang(lang === 'zh' ? 'en' : 'zh')}
      aria-label={lang === 'zh' ? 'Switch to English' : '切换到中文'}
      style={{ background: 'transparent', border: `1px solid ${LAND.lavender}66`, color: LAND.plum, padding: '6px 12px', borderRadius: 20, fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
      {lang === 'zh' ? 'EN' : '中'}
    </button>
  );
}

// Slim top bar for the org pages. Turns frosted once the page scrolls.
function SiteNav({ lang, setLang, product, productHref }) {
  const [scrolled, setScrolled] = React.useState(false);
  const isMobile = useBreakpoint();
  React.useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on(); window.addEventListener('scroll', on, { passive: true });
    return () => window.removeEventListener('scroll', on);
  }, []);
  return (
    <div style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50,
      background: scrolled ? 'rgba(253,250,255,.78)' : 'transparent',
      backdropFilter: scrolled ? 'saturate(180%) blur(20px)' : 'none',
      borderBottom: scrolled ? `1px solid ${LAND.lavender}33` : '1px solid transparent',
      transition: 'all .4s cubic-bezier(.2,.7,.2,1)',
    }}>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: isMobile ? '12px 18px' : '14px 32px', display: 'flex', alignItems: 'center', gap: 16 }}>
        <BrandCrumb product={product} productHref={productHref} />
        <div style={{ flex: 1 }} />
        <a href={ORG_GITHUB} target="_blank" rel="noreferrer"
          style={{ fontSize: 13, color: LAND.ink, opacity: 0.75, textDecoration: 'none', fontWeight: 450, display: isMobile ? 'none' : 'inline' }}>
          {t(COPY.shell.github, lang)}
        </a>
        <LangToggle lang={lang} setLang={setLang} />
      </div>
    </div>
  );
}

// Dark footer strip shared by the org pages.
function SiteFooter({ lang }) {
  const isMobile = useBreakpoint();
  return (
    <footer style={{ padding: isMobile ? '48px 20px 28px' : '64px 32px 40px', background: LAND.dusk, color: '#fff' }}>
      <div style={{ maxWidth: 1100, margin: '0 auto' }}>
        <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 20 : 32, justifyContent: 'space-between', alignItems: isMobile ? 'flex-start' : 'center', marginBottom: isMobile ? 32 : 44 }}>
          <div>
            <a href="/" style={{ textDecoration: 'none' }}><HyacineLogo size={32} color="#fff" label="Hyacine" /></a>
            <div style={{ marginTop: 14, fontFamily: '"Noto Serif SC", serif', fontSize: 15, color: '#fff', opacity: 0.7 }}>
              {t(COPY.shell.tag, lang)}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', fontSize: 13 }}>
            <a href="/daily/" style={{ color: '#fff', opacity: 0.75, textDecoration: 'none' }}>Hyacine Daily</a>
            <a href="https://bench.hyacine.ai" style={{ color: '#fff', opacity: 0.75, textDecoration: 'none' }}>Bench</a>
            <a href="/cerydra/" style={{ color: '#fff', opacity: 0.75, textDecoration: 'none' }}>Cerydra</a>
          </div>
        </div>
        <div style={{ paddingTop: 24, borderTop: '1px solid rgba(255,255,255,.12)', display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 8 : 0, justifyContent: 'space-between', fontSize: 11, color: '#fff', opacity: 0.4, fontFamily: '"JetBrains Mono", monospace' }}>
          <span>hyacine.ai · © 2026</span>
          <a href={ORG_GITHUB} target="_blank" rel="noreferrer" style={{ color: '#fff', textDecoration: 'none' }}>github.com/lushuyu</a>
        </div>
      </div>
    </footer>
  );
}

// Boot-screen fade + <html lang> sync, shared by every page's App().
function usePageChrome(lang) {
  React.useEffect(() => {
    const boot = document.getElementById('hy-boot');
    if (boot) {
      boot.classList.add('out');
      setTimeout(() => boot.remove(), 500);
    }
    try { document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en'; } catch (e) {}
  }, [lang]);
  // Section anchors are rendered by React, after the browser has already tried
  // to jump to location.hash — so honour it once on first mount.
  React.useEffect(() => {
    try {
      const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
      if (el) el.scrollIntoView();
    } catch (e) {}
  }, []);
}

Object.assign(window, { ORG_GITHUB, BrandCrumb, LangToggle, SiteNav, SiteFooter, usePageChrome });
