/**
 * 成本估算：用于成本护栏与 meta.estimatedCostUsd。
 * token 估算规则：中文 ≈ 1.5 字符/token，其他 ≈ 4 字符/token（保守）。
 * 定价以 DeepSeek 官方公开价为准；如账户开通更便宜的 flash 类模型，
 * 在 MODEL_PRICING 补充对应条目并把 DEEPSEEK_MODEL 指向它即可。
 */

export interface ModelPricing {
  inputPerM: number; // USD / 1M tokens
  outputPerM: number;
}

export const MODEL_PRICING: Record<string, ModelPricing> = {
  "deepseek-chat": { inputPerM: 0.27, outputPerM: 1.1 }, // 缓存未命中输入价
  "deepseek-reasoner": { inputPerM: 0.55, outputPerM: 2.19 },
};

export function estimateTokens(text: string): number {
  let cjk = 0;
  let other = 0;
  for (const ch of text) {
    if (/[\u3000-\u9fff\uff00-\uffef]/.test(ch)) cjk++;
    else other++;
  }
  return Math.ceil(cjk / 1.5 + other / 4);
}

export function estimateCostUsd(
  inputText: string,
  outputText: string,
  model = "deepseek-chat"
): number {
  const p = MODEL_PRICING[model] ?? MODEL_PRICING["deepseek-chat"];
  const inTok = estimateTokens(inputText) + 800; // prompt 模板开销
  const outTok = estimateTokens(outputText);
  const usd = (inTok * p.inputPerM + outTok * p.outputPerM) / 1e6;
  return Math.round(usd * 1e6) / 1e6;
}
