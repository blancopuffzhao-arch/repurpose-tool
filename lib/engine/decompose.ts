import type { SourceAnalysis } from "./types";

/**
 * 拆解模块：在本地用启发式规则抽取金句 / 要点 / 数据点。
 * 纯函数、零网络、零成本——mock 引擎直接使用它，
 * 真实模式下也作为 prompt 之外的兜底分析（LLM 输出解析失败时回退用）。
 */

export function hasCJK(text: string): boolean {
  return /[\u4e00-\u9fff]/.test(text);
}

export function detectLanguage(text: string): { lang: "zh" | "en" } {
  const cjk = (text.match(/[\u4e00-\u9fff]/g) ?? []).length;
  return cjk / Math.max(text.length, 1) > 0.15 ? { lang: "zh" } : { lang: "en" };
}

export function splitSentences(text: string): string[] {
  const normalized = text.replace(/\s*\n+\s*/g, " ");
  const sentences = normalized.match(/[^.!?。！？…]+[.!?。！？…]*/g) ?? [];
  return sentences.map((s) => s.trim()).filter((s) => s.length >= 4);
}

function dedupe(arr: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const item of arr) {
    const key = item.toLowerCase().replace(/\s+/g, " ").trim();
    if (key && !seen.has(key)) {
      seen.add(key);
      out.push(item.trim());
    }
  }
  return out;
}

/** 抽取带数字/单位/百分比/年份的句子（数据点） */
export function extractDataPoints(text: string): string[] {
  const NUMBER =
    /(?:[0-9]+(?:[.,][0-9]+)?\s*(?:%|％|倍|x|k|K|M|万|亿|美元|美金|元|USD|€|£|¥|￥|\$|分钟|分|秒|小时|天|周|个月|月|年|米|厘米|次|个|字|hours?|hrs?|days?|weeks?|months?|years?|times?))|\b(?:19|20)\d{2}\b/;
  const hits = splitSentences(text).filter((s) => NUMBER.test(s));
  return dedupe(hits).slice(0, 8);
}

/** 抽取金句：引号内的原话 + 带修辞/断言标记的短句 */
export function extractGoldenQuotes(text: string): string[] {
  const out: string[] = [];
  const quoted = text.match(/["“”]([^"“”\n]{8,140})["“”]/g) ?? [];
  for (const q of quoted) out.push(q.replace(/["“”]/g, "").trim());

  const APHORISM =
    /(不是|不要|别|真正|永远|记住|本质|最好的|最大的|最深的|其实|never|always|remember|the truth|actually|people don't|\bnot\b|don't|can't|isn't|wasn't|nothing|everything|fewer|less is|stop)/i;
  for (const s of splitSentences(text)) {
    if (s.length >= 10 && s.length <= 110 && APHORISM.test(s)) out.push(s);
  }

  const uniq = dedupe(out);
  if (uniq.length) return uniq.slice(0, 6);
  return splitSentences(text)
    .filter((s) => s.length >= 15 && s.length <= 90)
    .slice(0, 3);
}

/** 抽取要点：标题式标记、带数字、长度适中的句子打高分 */
export function extractKeyPoints(text: string): string[] {
  const HEADING =
    /^(#+\s*|第[一二三四五六七八九十百0-9]+[章节部分课条]|[一二三四五六七八九十]+[、.．]|[0-9]+[、.．)]|step\s*\d|first|second|third|finally|lastly|another|also|(首先|其次|然后|最后|另外|此外|同时|第一|第二|第三|还有|记住|重点|关键|核心)[，,:，。])/i;
  const NUMBER = /[0-9]+(?:[.,][0-9]+)?\s*(?:%|％|倍|x|万|亿|元|美元|USD|€|£|¥|￥|\$)|[0-9]+/;
  const sentences = splitSentences(text);
  const scored = sentences
    .map((s) => {
      let score = 0;
      if (HEADING.test(s)) score += 3;
      if (NUMBER.test(s)) score += 2;
      if (s.length >= 25 && s.length <= 220) score += 1;
      if (s.length < 15) score -= 1;
      return { s, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.s);
  return dedupe(scored).slice(0, 8);
}

/** 摘要：首段的前几句话，最长 240 字符 */
export function summarize(text: string): string {
  const para = (text.split(/\n{2,}/)[0] ?? text).replace(/\s+/g, " ").trim();
  const sentences = splitSentences(para);
  let out = "";
  for (const s of sentences) {
    if ((out + " " + s).length > 240) break;
    out = out ? `${out} ${s}` : s;
  }
  if (out) return out;
  return text.replace(/\s+/g, " ").trim().slice(0, 200);
}

export function detectAudience(text: string): string {
  const AUDIENCES: Array<[RegExp, string]> = [
    [/(developer|developers|code|coding|api|software|engineer)/i, "builders & developers"],
    [/(founder|startup|创业|副业|business|revenue)/i, "founders & operators"],
    [/(marketing|marketer|brand|content|运营|营销|文案)/i, "marketers & creators"],
    [/(health|sleep|fitness|健康|睡眠|运动)/i, "health-conscious readers"],
    [/(career|work|team|职场|工作|团队|管理)/i, "working professionals"],
    [/(student|learn|学习|学生|课程)/i, "learners"],
  ];
  for (const [re, label] of AUDIENCES) if (re.test(text)) return label;
  return "general readers";
}

export function detectTone(text: string, dataPoints: string[]): string {
  const emoji = (text.match(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF]/gu) ?? []).length;
  const bangs = (text.match(/[!！]/g) ?? []).length;
  const questions = (text.match(/[?？]/g) ?? []).length;
  if (emoji >= 2) return "conversational";
  if (dataPoints.length >= 3) return "data-driven";
  if (bangs + questions >= 4) return "energetic";
  return "professional";
}

export function decompose(rawText: string): SourceAnalysis {
  const text = (rawText ?? "").slice(0, 20000).trim();
  if (!text) {
    return {
      summary: "",
      goldenQuotes: [],
      keyPoints: [],
      dataPoints: [],
      audience: "general readers",
      tone: "professional",
    };
  }
  const dataPoints = extractDataPoints(text);
  return {
    summary: summarize(text),
    goldenQuotes: extractGoldenQuotes(text),
    keyPoints: extractKeyPoints(text),
    dataPoints,
    audience: detectAudience(text),
    tone: detectTone(text, dataPoints),
  };
}
