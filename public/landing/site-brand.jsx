// Landing-page palette, reused tokens, small utilities.
// Extends brand.jsx (Pansy/HyacineLogo already available on window).

const LAND = {
  ink: '#2A1F3D',
  plum: '#5A4873',
  paper: '#FDFAFF',
  cream: '#FFF4F8',
  dusk: '#1A1028',
  duskCard: '#241838',
  pink: '#F4B6C9',
  pinkDeep: '#E88BA8',
  lavender: '#C8B4E8',
  lavenderDeep: '#9A7ECC',
  sky: '#B8D4EC',
  skyDeep: '#7BA8D4',
  mint: '#C4E0CE',
  gold: '#E8C87A',
};

const AURORA_LANDING = `
  radial-gradient(ellipse at 20% 10%, ${LAND.pink}55 0%, transparent 45%),
  radial-gradient(ellipse at 85% 20%, ${LAND.lavender}55 0%, transparent 50%),
  radial-gradient(ellipse at 50% 80%, ${LAND.sky}44 0%, transparent 55%),
  radial-gradient(ellipse at 10% 90%, ${LAND.mint}44 0%, transparent 50%),
  linear-gradient(180deg, ${LAND.paper} 0%, ${LAND.cream} 100%)
`;

const AURORA_DUSK = `
  radial-gradient(ellipse at 25% 15%, ${LAND.pinkDeep}44 0%, transparent 50%),
  radial-gradient(ellipse at 80% 30%, ${LAND.lavenderDeep}55 0%, transparent 55%),
  radial-gradient(ellipse at 60% 85%, ${LAND.skyDeep}33 0%, transparent 50%),
  linear-gradient(180deg, ${LAND.dusk} 0%, #0F0818 100%)
`;

// Copy dictionary — zh + en for every string.
const COPY = {
  nav: {
    features: { zh: '特性', en: 'Features' },
    how: { zh: '工作原理', en: 'How it works' },
    privacy: { zh: '隐私', en: 'Privacy' },
    providers: { zh: '供应商', en: 'Providers' },
    docs: { zh: '文档', en: 'Docs' },
    download: { zh: '下载', en: 'Download' },
    star: { zh: 'GitHub', en: 'GitHub' },
  },
  hero: {
    eyebrow: { zh: 'HYACINE DAILY · 每日晨报', en: 'HYACINE DAILY · MORNING DIGEST' },
    h1: { zh: '你的收件箱，\n已整理。', en: 'Your inbox,\nsummarized.' },
    sub: {
      zh: '每天清晨，一封结构化晨报 —— 把 Outlook 邮件与日历交给 AI，重要的三件事自己浮出水面。',
      en: 'Every morning, one structured digest — hand your Outlook mail & calendar to AI, and the three things that matter surface themselves.',
    },
    cta1: { zh: '下载 macOS 版', en: 'Download for macOS' },
    cta1Alt: { zh: '下载 Windows 版', en: 'Download for Windows' },
    cta1Linux: { zh: '下载 Linux 版', en: 'Download for Linux' },
    cta1Other: { zh: '前往 Releases', en: 'Go to Releases' },
    cta2: { zh: '在 GitHub 上查看', en: 'View on GitHub' },
    platforms: { zh: 'macOS · Windows · Linux · 自部署', en: 'macOS · Windows · Linux · Self-hosted' },
  },
  problem: {
    eyebrow: { zh: 'PROBLEM', en: 'PROBLEM' },
    h2: { zh: '你的一天，\n不该从收件箱开始。', en: 'Your day shouldn\'t\nbegin in the inbox.' },
    stat1Label: { zh: '每位上班族每天收到的邮件', en: 'Emails per knowledge worker per day' },
    stat1Sub: { zh: '大部分是噪音', en: 'Most of it, noise' },
    stat2Label: { zh: '每天花在翻邮件上的时间', en: 'Hours spent triaging email daily' },
    stat2Sub: { zh: '时间都被吞掉啦', en: 'All that time, gone' },
    stat3Label: { zh: '真正需要你今天行动的', en: 'Actually needs you today' },
    stat3Sub: { zh: '剩下的都能被摘要', en: 'The rest can be summarized' },
    kicker: { zh: '让 AI 替你读完剩下的 117 封。', en: 'Let AI read the other 117 for you.' },
  },
  how: {
    eyebrow: { zh: 'HOW IT WORKS', en: 'HOW IT WORKS' },
    h2: { zh: '三步，\n开启每一天。', en: 'Three steps,\nevery morning.' },
    s1Title: { zh: '连接', en: 'Connect' },
    s1Body: { zh: '一次 Microsoft Graph 授权，Outlook 邮件 + 日历尽在掌握。密钥存在系统钥匙串，永不离开你的机器。', en: 'One Microsoft Graph sign-in. Outlook mail + calendar, in scope. Credentials live in your OS keychain, never leaving your machine.' },
    s2Title: { zh: '选择 AI', en: 'Choose your AI' },
    s2Body: { zh: '从 8 个预置供应商里挑 —— Anthropic、OpenAI、DeepSeek、Kimi、智谱、Groq，或本地 Ollama。也可以接入任何 Anthropic / OpenAI 兼容端点。', en: 'Pick from 8 built-in providers — Anthropic, OpenAI, DeepSeek, Kimi, Zhipu, Groq, or local Ollama. Or point at any Anthropic- / OpenAI-compatible endpoint.' },
    s3Title: { zh: '收到摘要', en: 'Receive your digest' },
    s3Body: { zh: '每天固定时间，一封结构化晨报自动发回你的收件箱 —— 今日必做 · 研究工作 · 账户日常 · FYI，四栏分明。', en: 'A structured digest lands in your own inbox, every morning — Today · Work · Ops · FYI. Four neat columns.' },
  },
  demo: {
    eyebrow: { zh: 'DEMO', en: 'DEMO' },
    h2: { zh: '一封真正的晨报，\n长这样。', en: 'A real digest,\nlooks like this.' },
    sub: { zh: '滚动查看，Hyacine Daily 如何把一团乱麻的收件箱，折叠成一封可以一边喝咖啡一边读完的邮件。', en: 'Scroll to see how Hyacine Daily folds a tangled inbox into a single email you can read over coffee.' },
  },
  privacy: {
    eyebrow: { zh: 'PRIVACY', en: 'PRIVACY' },
    h2: { zh: '你的数据，\n从未离开你的设备。', en: 'Your data,\nnever leaves your device.' },
    sub: { zh: '桌面版完全本地运行。Outlook 邮件、API 凭据、AI 上下文 —— 全部留在你的机器上。我们没有服务器，也看不见任何内容。', en: 'The desktop app runs fully local. Outlook mail, API credentials, AI context — all stay on your machine. We have no server, we see nothing.' },
    points: [
      { zh: '凭据存于系统钥匙串', en: 'Credentials in OS keychain' },
      { zh: '本地 SQLite 数据库', en: 'Local SQLite database' },
      { zh: '仅与你选择的 AI 供应商通信', en: 'Only talks to your chosen AI' },
      { zh: '全部开源，可审计', en: 'Fully open, auditable' },
    ],
  },
  providers: {
    eyebrow: { zh: 'MODELS', en: 'MODELS' },
    h2: { zh: '用你信任的 AI。', en: 'Use the AI you trust.' },
    sub: { zh: '八个预置，外加任何兼容端点。Claude、GPT、DeepSeek、Kimi、GLM，或本地模型 —— 你决定。', en: 'Eight built-ins, plus any compatible endpoint. Claude, GPT, DeepSeek, Kimi, GLM — or local models. Your call.' },
  },
  features: {
    eyebrow: { zh: 'FEATURES', en: 'FEATURES' },
    h2: { zh: '一切，都可调。', en: 'Everything,\ndialled in.' },
    items: [
      { t: { zh: '自部署', en: 'Self-hosted' }, d: { zh: '桌面 App 或裸 CLI，都能独立运行', en: 'Desktop app or bare CLI, fully standalone' } },
      { t: { zh: '可定制 prompt', en: 'Custom prompt' }, d: { zh: '编辑一个 markdown 文件，改写它的思考方式', en: 'Edit one markdown file, change how it thinks' } },
      { t: { zh: '多语言', en: 'Multi-lingual' }, d: { zh: '简体/繁体/英文/日文 晨报原生输出', en: 'zh-CN · zh-TW · en · ja, native output' } },
      { t: { zh: '优先级规则', en: 'Priority rules' }, d: { zh: '一份 YAML，定义什么叫"今天必做"', en: 'A YAML file decides what counts as "today"' } },
      { t: { zh: 'Dry-run 预览', en: 'Dry-run preview' }, d: { zh: '先看晨报再决定要不要发', en: 'Preview before it sends' } },
      { t: { zh: '定时运行', en: 'Scheduled runs' }, d: { zh: 'cron / systemd / 任务计划，随你排', en: 'cron, systemd, Task Scheduler — your pick' } },
    ],
  },
  os: {
    eyebrow: { zh: 'OPEN SOURCE', en: 'OPEN SOURCE' },
    h2: { zh: '免费，开源。', en: 'Free and open.' },
    sub: { zh: 'Hyacine Daily 永远免费。代码在 GitHub 上，每一行都可以审计。', en: 'Hyacine Daily will always be free. Every line on GitHub, every line auditable.' },
    cta: { zh: '给个 Star', en: 'Star on GitHub' },
  },
  footer: {
    tag: { zh: '为你守护清晨的那封信。', en: 'Guarding the first letter of your morning.' },
    cols: {
      product: { zh: '产品', en: 'Product' },
      resources: { zh: '资源', en: 'Resources' },
      company: { zh: '关于', en: 'About' },
    },
    org: { zh: 'Hyacine 主页', en: 'Hyacine home' },
  },

  // ── Shared chrome for the org pages (/ and /cerydra/) ──
  shell: {
    home: { zh: '返回 Hyacine', en: 'Back to Hyacine' },
    github: { zh: 'GitHub', en: 'GitHub' },
    tag: { zh: '一个人的独立实验室。', en: 'A one-person independent lab.' },
  },

  // ── Org homepage (/) ──
  org: {
    eyebrow: { zh: 'HYACINE · 独立实验室', en: 'HYACINE · INDEPENDENT LAB' },
    h1: { zh: '评测 LLM，\n也做跑在它上面的 agent。', en: 'Evaluating LLMs,\nand building the agents that run on them.' },
    workEyebrow: { zh: '项目', en: 'WORK' },
    open: { zh: '了解更多', en: 'Learn more' },
    visit: { zh: '打开看板', en: 'Open dashboard' },
    cards: {
      daily: {
        kind: { zh: '产品 · 开源', en: 'PRODUCT · OPEN SOURCE' },
        d: {
          zh: '把 Outlook 邮件与日历交给你选的 AI，每天清晨收到一封结构化晨报。开源、可自部署。',
          en: 'Hand your Outlook mail & calendar to the AI you pick, and get one structured digest every morning. Open source, self-hostable.',
        },
      },
      bench: {
        kind: { zh: '研究 · LLM 评测', en: 'RESEARCH · BENCHMARKS' },
        d: {
          zh: 'LLM 评测研究线。MaxxBench 与 DeepSWE 的运行在看板上实时更新。',
          en: 'Our LLM benchmarking research line. MaxxBench and DeepSWE runs, live on a dashboard.',
        },
      },
      cerydra: {
        kind: { zh: '产品 · Discord', en: 'PRODUCT · DISCORD' },
        d: {
          zh: '以 Discord 为主场的群组助手：群内问答、群组记忆、内容研究、运维诊断。每个群一套独立部署。',
          en: 'A Discord-first group assistant: group Q&A, group memory, content research, ops diagnostics. One isolated deployment per group.',
        },
      },
    },
  },

  // ── Cerydra product page (/cerydra/) ──
  cerydra: {
    eyebrow: { zh: 'HYACINE · CERYDRA', en: 'HYACINE · CERYDRA' },
    sub: { zh: '以 Discord 为主场的群组助手。', en: 'A Discord-first group assistant.' },
    whatEyebrow: { zh: '它做什么', en: 'WHAT IT DOES' },
    items: [
      { t: { zh: '群内问答', en: 'Group Q&A' }, d: { zh: '在群里直接提问，在群里直接回答。', en: 'Ask in the channel, get the answer in the channel.' } },
      { t: { zh: '群组记忆', en: 'Group memory' }, d: { zh: '记住这个群自己的上下文。', en: "Keeps the group's own context." } },
      { t: { zh: '内容研究', en: 'Content research' }, d: { zh: '替群里查资料、整理内容。', en: 'Looks things up and pulls content together for the group.' } },
      { t: { zh: '运维诊断', en: 'Ops diagnostics' }, d: { zh: '帮忙排查运维问题。', en: 'Helps diagnose operational issues.' } },
      { t: { zh: '美股信息包（可选）', en: 'US-stock info pack (optional)' }, d: { zh: '只读的美股信息，按需开启。', en: 'Read-only US-stock information, switched on only if wanted.' } },
    ],
    deployEyebrow: { zh: '部署', en: 'DEPLOYMENT' },
    deploy: {
      zh: '每个客户 / 每个群一套独立部署，彼此隔离。',
      en: 'One isolated deployment per customer or group.',
    },
    notEyebrow: { zh: '它不是什么', en: 'WHAT IT IS NOT' },
    notH: { zh: 'Cerydra 不是交易机器人。', en: 'Cerydra is not a trading bot.' },
    notBody: {
      zh: '它不执行任何交易，不下单，也不托管任何账户。美股信息包只读，只提供信息。',
      en: 'It does not execute trades, does not place orders, and does not hold custody of any account. The US-stock pack is read-only information.',
    },
  },
};

function t(obj, lang) {
  if (!obj) return '';
  if (typeof obj === 'string') return obj;
  return obj[lang] || obj.en || obj.zh || '';
}

// Language toggle hook
function useLang() {
  const [lang, setLang] = React.useState(() => {
    try { return localStorage.getItem('hy-lang') || 'zh'; } catch { return 'zh'; }
  });
  React.useEffect(() => { try { localStorage.setItem('hy-lang', lang); } catch {} }, [lang]);
  return [lang, setLang];
}

// Platform detection — drives OS-aware download CTA. Synchronous init so the
// first paint already shows the right label on Windows/Linux.
function useOS() {
  const [os] = React.useState(() => {
    try {
      if (typeof navigator === 'undefined') return 'mac';
      const ua = ((navigator.userAgent || '') + ' ' + (navigator.platform || '')).toLowerCase();
      if (ua.includes('win')) return 'win';
      if (ua.includes('mac') || ua.includes('iphone') || ua.includes('ipad')) return 'mac';
      if (ua.includes('linux') || ua.includes('android')) return 'linux';
      return 'other';
    } catch { return 'mac'; }
  });
  return os;
}

// Viewport breakpoint — true when narrower than 720px. Matched via
// matchMedia so it updates on orientation change without throttling scroll.
function useBreakpoint() {
  const query = '(max-width: 720px)';
  const [isMobile, setIsMobile] = React.useState(() => {
    try { return typeof window !== 'undefined' && window.matchMedia(query).matches; } catch { return false; }
  });
  React.useEffect(() => {
    try {
      const mq = window.matchMedia(query);
      const on = (e) => setIsMobile(e.matches);
      if (mq.addEventListener) mq.addEventListener('change', on); else mq.addListener(on);
      return () => { if (mq.removeEventListener) mq.removeEventListener('change', on); else mq.removeListener(on); };
    } catch {}
  }, []);
  return isMobile;
}

// IntersectionObserver reveal hook
function useReveal(opts = {}) {
  const ref = React.useRef(null);
  const [inView, setInView] = React.useState(false);
  React.useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { setInView(true); io.disconnect(); }
    }, { threshold: 0.15, ...opts });
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return [ref, inView];
}

// Scroll progress across an element (0 when top of el hits bottom of viewport,
// 1 when bottom of el hits top of viewport).
function useScrollProgress(ref, opts = {}) {
  const [p, setP] = React.useState(0);
  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const update = () => {
      const r = el.getBoundingClientRect();
      const vh = window.innerHeight;
      const span = r.height + vh;
      const traveled = vh - r.top;
      const progress = Math.max(0, Math.min(1, traveled / span));
      setP(progress);
      raf = 0;
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => { window.removeEventListener('scroll', onScroll); window.removeEventListener('resize', onScroll); cancelAnimationFrame(raf); };
  }, []);
  return p;
}

// Count-up when in view
function CountUp({ to, duration = 1800, suffix = '', prefix = '', decimals = 0 }) {
  const [ref, inView] = useReveal();
  const [v, setV] = React.useState(0);
  React.useEffect(() => {
    if (!inView) return;
    const start = performance.now();
    let raf;
    const tick = (now) => {
      const e = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - e, 3);
      setV(to * eased);
      if (e < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref}>{prefix}{v.toFixed(decimals)}{suffix}</span>;
}

// CSS reveal class (used inline as style)
function fadeUp(inView, delay = 0) {
  return {
    opacity: inView ? 1 : 0,
    transform: inView ? 'translateY(0)' : 'translateY(28px)',
    transition: `opacity .9s ${delay}ms cubic-bezier(.2,.7,.2,1), transform .9s ${delay}ms cubic-bezier(.2,.7,.2,1)`,
  };
}

Object.assign(window, { LAND, AURORA_LANDING, AURORA_DUSK, COPY, t, useLang, useOS, useBreakpoint, useReveal, useScrollProgress, CountUp, fadeUp });
