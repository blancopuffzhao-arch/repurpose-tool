import { decompose } from "./decompose";
import { chatCompletion, getLLMConfig, isMockMode } from "./llm";
import { buildSystemPrompt, buildUserPrompt } from "./prompts";
import { normalizeResult, parseStructuredOutput } from "./parse";
import { mockGenerate } from "./mock";
import { estimateCostUsd } from "./cost";
import type { GenerateResult } from "./types";

export * from "./types";
export { decompose, detectLanguage, splitSentences, hasCJK } from "./decompose";
export { PLATFORM_SPECS, buildSystemPrompt, buildUserPrompt } from "./prompts";
export { parseStructuredOutput, normalizeResult, buildFallbackPost } from "./parse";
export { mockGenerate } from "./mock";
export { isMockMode, getLLMConfig, chatCompletion } from "./llm";
export { estimateCostUsd, estimateTokens, MODEL_PRICING } from "./cost";

/**
 * 主入口：一篇文章 → 5 版平台贴文。
 * - 无 DEEPSEEK_API_KEY：mock 引擎（零成本、本地可跑）
 * - 有 key：DeepSeek 生成；调用/解析失败时自动回退模板草稿（meta.warning 说明原因）
 */
export async function generatePosts(rawText: string): Promise<GenerateResult> {
  const input = (rawText ?? "").trim().slice(0, 16000);
  if (!input) throw new Error("empty source text");

  if (isMockMode()) return mockGenerate(input);

  const cfg = getLLMConfig();
  try {
    const raw = await chatCompletion([
      { role: "system", content: buildSystemPrompt() },
      { role: "user", content: buildUserPrompt(input) },
    ]);
    const parsed = parseStructuredOutput(raw);
    const result = normalizeResult(parsed, decompose(input));
    const outputText = JSON.stringify(result);
    return {
      ...result,
      meta: {
        engine: "deepseek",
        model: cfg.model,
        inputChars: input.length,
        outputChars: outputText.length,
        estimatedCostUsd: estimateCostUsd(input, outputText, cfg.model),
      },
    };
  } catch (err) {
    console.error(
      "[engine] DeepSeek generation failed — falling back to template drafts:",
      (err as Error).message
    );
    const mock = mockGenerate(input);
    return {
      ...mock,
      meta: {
        ...mock.meta,
        engine: "deepseek-fallback",
        warning: `DeepSeek API 调用失败（${(err as Error).message.slice(0, 120)}），已回退为模板草稿。`,
      },
    };
  }
}
