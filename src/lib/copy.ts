// Bilingual copy for the built org pages: every string is { zh, en }, the same
// shape as COPY in public/landing/site-brand.jsx (which holds the /daily/ copy).

export type Lang = 'zh' | 'en'
export type Text = { zh: string; en: string }

export const t = (obj: Text, lang: Lang) => obj[lang] || obj.en || obj.zh || ''

export const COPY = {
  shell: {
    home: { zh: '返回 Hyacine', en: 'Back to Hyacine' },
    github: { zh: 'GitHub', en: 'GitHub' },
    tag: { zh: '一个人的独立实验室。', en: 'A one-person independent lab.' },
    language: { zh: '语言', en: 'Language' },
  },

  org: {
    eyebrow: { zh: 'HYACINE · 独立实验室', en: 'HYACINE · INDEPENDENT LAB' },
    h1: { zh: '评测 LLM，\n也做跑在它上面的 agent。', en: 'Evaluating LLMs,\nand building the agents that run on them.' },
    workEyebrow: { zh: '项目', en: 'WORK' },
    open: { zh: '了解更多', en: 'Learn more' },
    visit: { zh: '打开看板', en: 'Open dashboard' },
    live: { zh: 'Live', en: 'Live' },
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
    deploy: { zh: '每个客户 / 每个群一套独立部署，彼此隔离。', en: 'One isolated deployment per customer or group.' },
    notEyebrow: { zh: '它不是什么', en: 'WHAT IT IS NOT' },
    notH: { zh: 'Cerydra 不是交易机器人。', en: 'Cerydra is not a trading bot.' },
    notBody: {
      zh: '它不执行任何交易，不下单，也不托管任何账户。美股信息包只读，只提供信息。',
      en: 'It does not execute trades, does not place orders, and does not hold custody of any account. The US-stock pack is read-only information.',
    },
  },
} as const
