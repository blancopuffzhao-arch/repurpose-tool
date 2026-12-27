import { parseLicenseKey } from "@/lib/license";

/**
 * POST /api/license/validate（stub）
 * body: { key: string }
 *
 * 当前行为：
 * - DEV-REPURPOSE-* 本地测试 key → 返回 valid_dev + 档位（仅客户端体验层激活额度）
 * - Gumroad 格式 key → 返回 pending（真实校验需接入 Gumroad License API / Webhook，
 *   见 README「Gumroad 收款衔接」）
 */
export async function POST(req: Request) {
  let body: { key?: unknown } | null = null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }
  const key = typeof body?.key === "string" ? body.key.trim() : "";
  if (!key) return Response.json({ error: "请输入 license key。" }, { status: 400 });

  const parsed = parseLicenseKey(key);
  if (!parsed) return Response.json({ status: "invalid", message: "Key 格式不正确。" }, { status: 400 });

  if (parsed.source === "dev") {
    return Response.json({
      status: "valid_dev",
      key: parsed.key,
      plan: parsed.plan,
      planLabel: parsed.planLabel,
      monthlyLimit: parsed.monthlyLimit ?? null,
    });
  }

  if (parsed.source === "self") {
    return Response.json({
      status: "valid",
      key: parsed.key,
      plan: parsed.plan,
      planLabel: parsed.planLabel,
      monthlyLimit: parsed.monthlyLimit ?? null,
    });
  }

  return Response.json({
    status: "pending",
    message:
      "已识别为 Gumroad 格式的 license key。真实校验将在接入 Gumroad License API / Webhook 后启用（见 README「Gumroad 收款衔接」）。本地测试可用 DEV key。",
  });
}
