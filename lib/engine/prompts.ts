import type { Platform } from "./types";

/**
 * 每个平台的独立 prompt 规格：语气、钩子、长度、emoji/话题标签规则。
 * 小红书和微博使用中文输出模板（要求简体中文）。
 * 这些规格同时用于：LLM prompt 组装 + 前端「本平台要点」提示。
 */

export interface PlatformSpec {
  platform: Platform;
  name: string;
  outputLanguage: string;
  rules: string[];
  jsonFields: string[];
}

export const PLATFORM_SPECS: Record<Platform, PlatformSpec> = {
  linkedin: {
    platform: "linkedin",
    name: "LinkedIn post",
    outputLanguage: "same as the source language",
    rules: [
      "Hook in the very first line — a bold claim, a question, or a counter-intuitive insight (it shows before “see more”).",
      "3–5 short paragraphs; one idea per line; use line breaks generously.",
      "Professional but human tone. No corporate fluff.",
      "End with a question or CTA that invites comments.",
      "2–3 relevant hashtags at the end.",
      "Total length: 800–1,400 characters.",
    ],
    jsonFields: ["content", "hashtags"],
  },
  x: {
    platform: "x",
    name: "X (Twitter) thread",
    outputLanguage: "same as the source language",
    rules: [
      "A thread of 5–8 tweets. Every tweet must be ≤ 280 characters (hard limit).",
      "Tweet 1 is the hook and must work standalone (people retweet the first tweet only).",
      "Each tweet is one idea. Cut ruthlessly — punchy, concrete, zero fluff.",
      "No hashtags inside tweets; at most 1 hashtag on the last tweet.",
      "Return the tweets as the `thread` array, plus `content` as the joined thread.",
    ],
    jsonFields: ["content", "thread", "hashtags"],
  },
  xiaohongshu: {
    platform: "xiaohongshu",
    name: "小红书笔记",
    outputLanguage: "简体中文（如原文非中文，翻译核心要点为中文）",
    rules: [
      "标题 ≤ 20 字：带数字、反差或利益点（放 `title` 字段）。",
      "正文 300–600 字：口语化、干货感强、短句为主，像闺蜜分享。",
      "适度使用 emoji（3–8 个），每段 1–2 个，不滥用。",
      "开头 1–2 句钩子，中间分点讲干货，结尾引导收藏/评论。",
      "3–5 个话题标签（`hashtags`），例如 #内容创作 #自媒体干货。",
    ],
    jsonFields: ["title", "content", "hashtags"],
  },
  weibo: {
    platform: "weibo",
    name: "微博",
    outputLanguage: "简体中文（如原文非中文，翻译核心要点为中文）",
    rules: [
      "开头第一段（≤ 140 字）直接抛出最核心的观点或金句。",
      "正文 200–500 字，可分 2–3 段，观点先行、金句收尾。",
      "带 2–3 个 #话题#，话题写进正文开头或结尾（`hashtags` 里同时列出）。",
      "结尾可用一句问句引导评论互动。",
    ],
    jsonFields: ["content", "hashtags"],
  },
  newsletter: {
    platform: "newsletter",
    name: "Newsletter email",
    outputLanguage: "same as the source language",
    rules: [
      "Subject line ≤ 60 characters: specific + curiosity (put it in `title`).",
      "Body 150–300 words in plain Markdown: greeting, hook, 2–3 short sections with mini-headings, one key quote or data point, closing CTA.",
      "Conversational but polished. No hashtags.",
      "End with a sign-off and a one-line CTA (reply, forward, or one action).",
    ],
    jsonFields: ["title", "content"],
  },
  telegram: {
    platform: "telegram",
    name: "Telegram channel post",
    outputLanguage: "same as the source language",
    rules: [
      "200–500 characters; short paragraphs of 1–3 lines — channel readers skim.",
      "One clear hook in the very first sentence.",
      "No hashtags; at most 2–3 relevant emoji.",
      "End with a light CTA (e.g. “Full breakdown below” or a question to the channel).",
    ],
    jsonFields: ["content"],
  },
  gongzhonghao: {
    platform: "gongzhonghao",
    name: "公众号推文",
    outputLanguage: "简体中文（如原文非中文，翻译核心要点为中文）",
    rules: [
      "标题 10–28 字：观点、数字或悬念（放 `title` 字段）。",
      "正文 600–1200 字：开头 1–2 句钩子 → 2–3 个小标题分点 → 结尾升华或行动建议。",
      "语气克制、专业；可用 1–2 个 emoji 作小标题点缀，不滥用。",
      "不使用话题标签（公众号不支持 hashtag 玩法）。",
    ],
    jsonFields: ["title", "content"],
  },
};

export function buildSystemPrompt(): string {
  return [
    "You are an expert content repurposing editor. You turn ONE long-form source into SEVEN platform-native drafts: LinkedIn, X thread, 小红书, 微博, newsletter, Telegram channel post, and a WeChat Official Account (公众号) post.",
    "Rules:",
    "- Extract only what the source actually says. NEVER invent statistics, quotes, or claims.",
    "- Keep the author's voice; adapt tone/format per platform, don't just paraphrase.",
    "- 小红书, 微博 and 公众号 must be in Simplified Chinese (translate key ideas if the source is not Chinese).",
    "- Other platforms use the source language.",
    '- Respond with ONLY a valid JSON object (no markdown fences, no commentary). The word "json" appears in this prompt to satisfy response_format.',
  ].join("\n");
}

export function buildUserPrompt(text: string): string {
  const specs = (Object.values(PLATFORM_SPECS) as PlatformSpec[])
    .map(
      (s) =>
        `### ${s.name}\nLanguage: ${s.outputLanguage}\n${s.rules.map((r) => `- ${r}`).join("\n")}`
    )
    .join("\n\n");

  return [
    "SOURCE TEXT:",
    "---",
    text,
    "---",
    "",
    "First decompose the source: extract golden quotes (原文金句), key points, data points, a one-sentence summary, the target audience, and the overall tone.",
    "",
    "Then write the seven platform drafts following these specs:",
    specs,
    "",
    "Return JSON with EXACTLY this shape:",
    JSON.stringify(
      {
        analysis: {
          summary: "string",
          goldenQuotes: ["..."],
          keyPoints: ["..."],
          dataPoints: ["..."],
          audience: "string",
          tone: "string",
        },
        posts: {
          linkedin: { content: "string", hashtags: ["..."] },
          x: { content: "string", thread: ["..."], hashtags: ["..."] },
          xiaohongshu: { title: "string", content: "string", hashtags: ["..."] },
          weibo: { content: "string", hashtags: ["..."] },
          newsletter: { title: "string", content: "string" },
          telegram: { content: "string" },
          gongzhonghao: { title: "string", content: "string" },
        },
      },
      null,
      2
    ),
  ].join("\n");
}
