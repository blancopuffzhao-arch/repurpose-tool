import {
  PLATFORMS,
  type GenerateResult,
  type Platform,
  type PostDraft,
  type PostsMap,
  type SourceAnalysis,
} from "./types";

/**
 * JSON 输出解析容错：
 * 1. 剥掉 markdown 代码围栏；
 * 2. 截取第一个 { 到最后一个 } 之间的内容；
 * 3. 修复结尾多余逗号；
 * 4. 任何字段缺失/损坏时，用 fallback（本地拆解结果）兜底，保证 UI 永不空白。
 */

export function parseStructuredOutput(raw: string): unknown {
  let s = (raw ?? "").trim();
  const fence = s.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) s = fence[1].trim();
  const start = s.indexOf("{");
  const end = s.lastIndexOf("}");
  if (start === -1 || end <= start) throw new Error("LLM output contained no JSON object");
  s = s.slice(start, end + 1);
  // 修复结尾逗号（LLM 常见错误）
  s = s.replace(/,\s*([}\]])/g, "$1");
  return JSON.parse(s);
}

function asString(v: unknown, fallback = ""): string {
  return typeof v === "string" ? v.trim() : fallback;
}

function asStringArray(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  return v
    .filter((x): x is string => typeof x === "string")
    .map((x) => x.trim())
    .filter(Boolean);
}

function truncate(s: string, n: number): string {
  return s.length <= n ? s : s.slice(0, n - 1).trimEnd() + "…";
}

function inferThread(content: string, platform: Platform): string[] {
  if (platform !== "x") return [];
  const lines = content
    .split(/\n+/)
    .map((l) => l.replace(/^\d+\/\s*/, "").trim())
    .filter(Boolean);
  return lines.length >= 2 ? lines : [];
}

/** 单平台兜底草稿：解析完全失败时也能给出可用内容 */
export function buildFallbackPost(platform: Platform, s: SourceAnalysis): PostDraft {
  const point = s.keyPoints[0] ?? s.summary ?? "Your key message goes here.";
  switch (platform) {
    case "linkedin":
      return {
        platform,
        content: [s.summary, "", point, "", "What do you think? Drop a comment below."]
          .filter(Boolean)
          .join("\n"),
        hashtags: ["#Repurpose"],
      };
    case "x": {
      const thread = [truncate(s.summary, 240), truncate(point, 275), "Thoughts? 👇"].filter(Boolean);
      return { platform, content: thread.join("\n\n"), thread, hashtags: [] };
    }
    case "xiaohongshu":
      return {
        platform,
        title: truncate(point, 20),
        content: [
          "今天这篇内容值得收藏 👇",
          "",
          `📌 ${point}`,
          ...(s.dataPoints[0] ? [`📊 ${s.dataPoints[0]}`] : []),
          "",
          "觉得有用就点个收藏 🌟",
        ].join("\n"),
        hashtags: ["#干货分享"],
      };
    case "weibo":
      return {
        platform,
        content: [`#今日分享# ${truncate(point, 118)}`, "", s.summary, "", "你怎么看？评论区聊聊 👇"].join(
          "\n"
        ),
        hashtags: ["今日分享"],
      };
    case "newsletter":
      return {
        platform,
        title: truncate(s.summary, 58),
        content: [
          "Hi there,",
          "",
          s.summary,
          "",
          "## Why it matters",
          point,
          "",
          "Reply with your take.",
          "",
          "— Repurpose",
        ].join("\n"),
        hashtags: [],
      };
    case "telegram":
      return {
        platform,
        content: [truncate(s.summary, 200), "", point, "", "What do you think? 👇"].join("\n"),
        hashtags: [],
      };
    case "gongzhonghao":
      return {
        platform,
        title: truncate(point, 28),
        content: [
          truncate(s.summary, 80),
          "",
          "## 核心要点",
          point,
          ...(s.dataPoints[0] ? ["", `📊 ${s.dataPoints[0]}`] : []),
          "",
          "如果你觉得有用，欢迎转发给需要的人。",
        ].join("\n"),
        hashtags: [],
      };
  }
}

/** 把任意解析结果规范化成完整 GenerateResult（缺失字段全部兜底） */
export function normalizeResult(raw: unknown, fallback: SourceAnalysis): GenerateResult {
  const obj = raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const aRaw =
    obj.analysis && typeof obj.analysis === "object" ? (obj.analysis as Record<string, unknown>) : {};

  const source: SourceAnalysis = {
    summary: asString(aRaw.summary) || fallback.summary,
    goldenQuotes: asStringArray(aRaw.goldenQuotes).length
      ? asStringArray(aRaw.goldenQuotes)
      : fallback.goldenQuotes,
    keyPoints: asStringArray(aRaw.keyPoints).length
      ? asStringArray(aRaw.keyPoints)
      : fallback.keyPoints,
    dataPoints: asStringArray(aRaw.dataPoints).length
      ? asStringArray(aRaw.dataPoints)
      : fallback.dataPoints,
    audience: asString(aRaw.audience) || fallback.audience,
    tone: asString(aRaw.tone) || fallback.tone,
  };

  const pRaw =
    obj.posts && typeof obj.posts === "object" ? (obj.posts as Record<string, unknown>) : {};
  const posts = {} as PostsMap;

  for (const platform of PLATFORMS) {
    const pr =
      pRaw[platform] && typeof pRaw[platform] === "object"
        ? (pRaw[platform] as Record<string, unknown>)
        : {};
    const content = asString(pr.content);
    if (!content) {
      posts[platform] = buildFallbackPost(platform, source);
      continue;
    }
    const thread = asStringArray(pr.thread);
    const title = asString(pr.title ?? pr.subject);
    const post: PostDraft = {
      platform,
      content,
      hashtags: asStringArray(pr.hashtags),
    };
    if (thread.length) post.thread = thread;
    else if (platform === "x") post.thread = inferThread(content, platform);
    if (title) post.title = title;
    posts[platform] = post;
  }

  return {
    source,
    posts,
    // meta 由调用方覆盖为真实值
    meta: { engine: "deepseek", model: "", inputChars: 0, outputChars: 0, estimatedCostUsd: 0 },
  };
}
