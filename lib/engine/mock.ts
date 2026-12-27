import { decompose, detectLanguage, splitSentences } from "./decompose";
import {
  PLATFORMS,
  type GenerateResult,
  type Platform,
  type PostDraft,
  type PostsMap,
  type SourceAnalysis,
} from "./types";

/**
 * Mock 引擎：无 API key 时的完整可用路径。
 * 基于本地拆解结果（金句/要点/数据点）按各平台模板组装草稿，
 * 输出确定性强（同一输入输出相同），便于测试与演示。
 */

const XHS_EMOJI = ["📌", "💡", "🔑", "🎯"];

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function pick<T>(arr: T[], seed: number, i = 0): T | undefined {
  return arr.length ? arr[(seed + i) % arr.length] : undefined;
}

function truncate(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…";
}

function stripPunct(s: string): string {
  return s.replace(/[。！？!?，,.；;：:\s]+$/g, "");
}

const TAG_MAP: Array<[string, string[]]> = [
  ["ai", ["#AI", "#AITools"]],
  ["artificial", ["#AI"]],
  ["tech", ["#Tech"]],
  ["software", ["#Software"]],
  ["startup", ["#Startups"]],
  ["founder", ["#Founders"]],
  ["business", ["#Business"]],
  ["market", ["#Marketing"]],
  ["brand", ["#Brand"]],
  ["content", ["#ContentCreation"]],
  ["product", ["#ProductManagement"]],
  ["productivity", ["#Productivity"]],
  ["health", ["#Health"]],
  ["sleep", ["#Sleep"]],
  ["fitness", ["#Fitness"]],
  ["finance", ["#Finance"]],
  ["career", ["#Careers"]],
  ["writing", ["#Writing"]],
  ["职场", ["#职场"]],
  ["副业", ["#副业"]],
  ["创业", ["#创业"]],
  ["健康", ["#健康"]],
  ["自媒体", ["#自媒体"]],
  ["运营", ["#运营"]],
  ["效率", ["#效率"]],
  ["产品", ["#产品"]],
  ["营销", ["#营销"]],
];

const FALLBACK_TAGS: Record<Platform, string[]> = {
  linkedin: ["#BuildInPublic", "#GrowthMindset"],
  x: ["#BuildInPublic"],
  xiaohongshu: ["#干货分享", "#内容创作"],
  weibo: ["今日分享"],
  newsletter: [],
  telegram: [],
  gongzhonghao: [],
};

function tagsFor(platform: Platform, s: SourceAnalysis): string[] {
  const joined = `${s.summary} ${s.keyPoints.join(" ")}`.toLowerCase();
  const found: string[] = [];
  for (const [kw, tags] of TAG_MAP) if (joined.includes(kw)) found.push(...tags);
  const max = platform === "x" ? 1 : platform === "newsletter" || platform === "telegram" || platform === "gongzhonghao" ? 0 : 4;
  return [...new Set([...found, ...FALLBACK_TAGS[platform]])].slice(0, max);
}

function buildLinkedIn(s: SourceAnalysis, seed: number): PostDraft {
  const hook = truncate(s.goldenQuotes[0] ?? s.keyPoints[0] ?? s.summary, 150);
  const points = s.keyPoints.slice(0, 3);
  const quote = s.goldenQuotes[1] ?? s.keyPoints[1];
  const paras: string[] = [hook];
  for (const p of points) paras.push(p);
  if (quote) paras.push(`“${quote}”`);
  if (s.dataPoints[0]) paras.push(`The numbers: ${s.dataPoints[0]}`);
  paras.push(
    pick(
      [
        "What's one small step you could ship this week?",
        "Which of these resonates most? Let me know in the comments.",
        "What would you add? I read every comment.",
      ],
      seed
    ) ?? "What's one small step you could ship this week?"
  );
  return { platform: "linkedin", content: paras.join("\n\n"), hashtags: tagsFor("linkedin", s) };
}

function buildX(s: SourceAnalysis, seed: number): PostDraft {
  const hookQuote = s.goldenQuotes[0] ?? s.keyPoints[0] ?? s.summary;
  const tweets: string[] = [truncate(hookQuote, 240)];
  const points = s.keyPoints.slice(0, 4).filter((p) => p !== hookQuote);
  const prefixes = ["The unlock:", "Here's the shift:", "What changed:", "One rule that helped:"];
  for (let i = 0; i < Math.min(points.length, 3); i++) {
    const prefix = pick(prefixes, seed, i) ?? "";
    tweets.push(truncate(prefix ? `${prefix} ${points[i]}` : points[i], 275));
  }
  if (s.dataPoints[0]) tweets.push(truncate(`The numbers: ${s.dataPoints[0]}`, 275));
  const otherQuote = s.goldenQuotes[1];
  if (otherQuote) tweets.push(truncate(`As the author puts it: “${otherQuote}”`, 275));
  tweets.push(
    pick(
      [
        "The lesson: make the next step smaller.",
        "So: smaller steps, shipped every day.",
        "TL;DR — shrink the unit of work.",
      ],
      seed
    ) ?? "TL;DR — shrink the unit of work."
  );
  return {
    platform: "x",
    content: tweets.join("\n\n"),
    thread: tweets,
    hashtags: tagsFor("x", s),
  };
}

function makeXhsTitle(s: SourceAnalysis, isZh: boolean, seed: number): string {
  if (isZh) {
    const base = splitSentences(s.keyPoints[0] ?? s.summary)[0] ?? s.summary;
    return truncate(stripPunct(base), 20);
  }
  return (
    pick(
      ["一篇好文的精华，帮你拆好了", "这篇文章的几个要点，值得收藏", "刷到就是赚到：好文精华拆解"],
      seed
    ) ?? "一篇好文的精华拆解"
  );
}

function buildXiaohongshu(s: SourceAnalysis, seed: number, isZh: boolean): PostDraft {
  const points = s.keyPoints.length ? s.keyPoints.slice(0, 4) : [s.summary];
  const lines: string[] = [
    isZh
      ? (pick(["这篇内容我读了三遍，把要点整理给大家 👇", "刷到这篇的你，一定要看完 👇"], seed) ??
        "这篇内容值得收藏 👇")
      : "今天读到一篇英文好文，把要点摘录给大家 👇",
  ];
  points.forEach((p, i) => {
    lines.push(`${XHS_EMOJI[i % XHS_EMOJI.length]} ${isZh ? p : `“${p}”`}`);
  });
  if (s.goldenQuotes[0]) lines.push(`💬 “${s.goldenQuotes[0]}”`);
  if (s.dataPoints[0]) lines.push(`📊 数据点：${s.dataPoints[0]}`);
  lines.push(
    "",
    pick(["觉得有用就点个收藏，下次照着做 🌟", "收藏起来，分享给你也在做这件事的朋友 ✨"], seed) ??
      "收藏起来慢慢看 🌟"
  );
  return {
    platform: "xiaohongshu",
    title: makeXhsTitle(s, isZh, seed),
    content: lines.join("\n"),
    hashtags: tagsFor("xiaohongshu", s),
  };
}

function buildWeibo(s: SourceAnalysis, seed: number, isZh: boolean): PostDraft {
  const core = s.goldenQuotes[0] ?? s.keyPoints[0] ?? s.summary;
  const lead = `#今日分享# ${truncate(core, 116)}`;
  const body: string[] = [
    lead,
    "",
    ...s.keyPoints.slice(0, 3).map((p) => (isZh ? p : `“${p}”`)),
    ...(s.dataPoints[0] ? ["", `数据也很说明问题：${s.dataPoints[0]}`] : []),
    "",
    pick(["你怎么看？评论区聊聊 👇", "你有过类似经历吗？来评论区说说 👇"], seed) ??
      "你怎么看？评论区聊聊 👇",
  ];
  return { platform: "weibo", content: body.join("\n"), hashtags: tagsFor("weibo", s) };
}

function buildNewsletter(s: SourceAnalysis): PostDraft {
  const subject = truncate((s.goldenQuotes[0] ?? s.keyPoints[0] ?? s.summary).replace(/\s+/g, " "), 58);
  const p = s.keyPoints;
  const body: string[] = [
    "Hi there,",
    "",
    s.summary
      ? `${s.summary} Here's what's worth keeping — and what to do with it.`
      : "Here's the one idea worth your attention this week.",
    "",
    "## Why it matters",
    p[0] ?? s.summary,
    "",
    "## The details",
    p[1] ?? p[0] ?? s.summary,
    ...(s.dataPoints[0] ? ["", `The numbers back this up: ${s.dataPoints[0]}`] : []),
    ...(s.goldenQuotes[0] ? ["", `> “${s.goldenQuotes[0]}”`] : []),
    "",
    "### One thing to try this week",
    p[2] ??
      "Take the idea above and apply it to one thing you're working on — then reply and tell me how it went.",
    "",
    "Reply with your take — I read every reply.",
    "",
    "— Repurpose (draft generated from your source text)",
  ];
  return { platform: "newsletter", title: subject, content: body.join("\n"), hashtags: [] };
}

function buildTelegram(s: SourceAnalysis, seed: number): PostDraft {
  const hook = truncate(s.goldenQuotes[0] ?? s.keyPoints[0] ?? s.summary, 120);
  const body: string[] = [
    `${hook} 🚀`,
    "",
    ...s.keyPoints.slice(0, 3).map((p) => `• ${p}`),
    ...(s.dataPoints[0] ? ["", `📊 ${s.dataPoints[0]}`] : []),
    "",
    pick(["Full breakdown below 👇", "Agree? Drop your take in the comments 👇", "Save this one for later 📌"], seed) ??
      "Full breakdown below 👇",
  ];
  return { platform: "telegram", content: body.join("\n"), hashtags: [] };
}

function buildGongzhonghao(s: SourceAnalysis, seed: number, isZh: boolean): PostDraft {
  const title = truncate((s.summary || s.keyPoints[0] || "").replace(/\s+/g, " "), 28);
  const p = s.keyPoints;
  const body: string[] = [
    truncate(s.summary, 90),
    "",
    "## 为什么值得关注",
    p[0] ?? s.summary,
    "",
    "## 关键细节",
    p[1] ?? p[0] ?? s.summary,
    ...(s.dataPoints[0] ? ["", `数据也在印证这一点：${s.dataPoints[0]}`] : []),
    ...(s.goldenQuotes[0] ? ["", `> “${s.goldenQuotes[0]}”`] : []),
    "",
    "## 给你的行动建议",
    p[2] ?? "把上面的思路用在你正在做的事情上，一周后回来看结果。",
    "",
    pick(["如果这篇对你有启发，欢迎转发给需要的人。", "点击「在看」，让更多朋友看到这篇内容。"], seed) ??
      "如果这篇对你有启发，欢迎转发给需要的人。",
  ];
  return { platform: "gongzhonghao", title, content: body.join("\n"), hashtags: [] };
}

export function mockGenerate(rawText: string): GenerateResult {
  const text = (rawText ?? "").slice(0, 16000);
  const source = decompose(text);
  const seed = hashSeed(text || "seed");
  const isZh = detectLanguage(text).lang === "zh";
  const posts: PostsMap = {
    linkedin: buildLinkedIn(source, seed),
    x: buildX(source, seed),
    xiaohongshu: buildXiaohongshu(source, seed, isZh),
    weibo: buildWeibo(source, seed, isZh),
    newsletter: buildNewsletter(source),
    telegram: buildTelegram(source, seed),
    gongzhonghao: buildGongzhonghao(source, seed, isZh),
  };
  let outputChars = 0;
  for (const p of PLATFORMS) outputChars += posts[p].content.length + posts[p].hashtags.join(" ").length;
  return {
    source,
    posts,
    meta: {
      engine: "mock",
      model: "mock-template-v1",
      inputChars: text.length,
      outputChars,
      estimatedCostUsd: 0,
    },
  };
}
