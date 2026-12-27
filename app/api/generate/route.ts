import { generatePosts, type GenerateResult } from "@/lib/engine";
import { estimateCostUsd } from "@/lib/engine/cost";
import { getLLMConfig } from "@/lib/engine/llm";
import { checkAndRecord } from "@/lib/cost-guard";

export const maxDuration = 120;

/**
 * POST /api/generate
 * body: { text: string }
 * headers: X-User-Id（客户端本地生成的匿名 ID，用于成本护栏按用户统计）
 *
 * 无 DEEPSEEK_API_KEY 时引擎自动走 mock，因此本地零配置即可跑通。
 */
export async function POST(req: Request) {
  const userId =
    req.headers.get("x-user-id") ??
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "anonymous";

  let body: { text?: unknown } | null = null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }

  const text = typeof body?.text === "string" ? body.text.trim() : "";
  if (!text) return Response.json({ error: "text is required" }, { status: 400 });
  if (text.length < 80) {
    return Response.json(
      { error: "原文太短：请粘贴至少 80 字符（约 2–3 句话）。" },
      { status: 400 }
    );
  }
  if (text.length > 40000) {
    return Response.json({ error: "原文过长：单次最多 40,000 字符。" }, { status: 400 });
  }

  // 成本护栏：按用户每日上限 + 累计成本告警（内存实现，见 lib/cost-guard.ts）
  const est = estimateCostUsd(text, text, getLLMConfig().model);
  const guard = checkAndRecord(userId, est);
  if (!guard.allowed) {
    return Response.json({ error: guard.message, code: guard.code }, { status: 429 });
  }

  try {
    const result: GenerateResult = await generatePosts(text);
    return Response.json(result);
  } catch (err) {
    console.error("[api/generate]", err);
    return Response.json({ error: "生成失败，请稍后重试。" }, { status: 500 });
  }
}
