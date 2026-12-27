export const PLATFORMS = [
  "linkedin",
  "x",
  "xiaohongshu",
  "weibo",
  "newsletter",
  "telegram",
  "gongzhonghao",
] as const;

export type Platform = (typeof PLATFORMS)[number];

export const PLATFORM_LABELS: Record<Platform, string> = {
  linkedin: "LinkedIn",
  x: "X (Twitter)",
  xiaohongshu: "小红书",
  weibo: "微博",
  newsletter: "Newsletter",
  telegram: "Telegram",
  gongzhonghao: "公众号",
};

/** 原文拆解结果（金句 / 要点 / 数据点等） */
export interface SourceAnalysis {
  summary: string;
  goldenQuotes: string[];
  keyPoints: string[];
  dataPoints: string[];
  audience: string;
  tone: string;
}

/** 单个平台的贴文草稿 */
export interface PostDraft {
  platform: Platform;
  /** 小红书标题 / newsletter subject */
  title?: string;
  content: string;
  /** X thread 逐条 tweet（每条 ≤280 字符） */
  thread?: string[];
  hashtags: string[];
}

export type PostsMap = Record<Platform, PostDraft>;

export interface GenerateMeta {
  engine: "mock" | "deepseek" | "deepseek-fallback";
  model: string;
  inputChars: number;
  outputChars: number;
  estimatedCostUsd: number;
  warning?: string;
}

export interface GenerateResult {
  source: SourceAnalysis;
  posts: PostsMap;
  meta: GenerateMeta;
}
