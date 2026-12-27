/**
 * Gumroad license key 衔接（stub）。
 * 真实校验需接入 Gumroad License API / Webhook —— 见 README「Gumroad 收款衔接」。
 * 本地开发可用 DEV key 直接激活对应档位（仅体验层，不影响服务端）。
 */

export type Plan = "free" | "starter" | "pro" | "lifetime";

export interface LicenseInfo {
  key: string;
  plan: Plan;
  planLabel: string;
  monthlyLimit: number | null;
  source: "dev" | "self" | "gumroad";
  expiresAt: string | null;
}

export const PLAN_LABELS: Record<Plan, string> = {
  free: "Free trial",
  starter: "Starter（$19/mo，50 篇/月）",
  pro: "Pro（$39/mo，不限篇数）",
  lifetime: "Lifetime（$79 买断，不限篇数）",
};

export const PLAN_MONTHLY_LIMITS: Record<Plan, number | null> = {
  free: null,
  starter: 50,
  pro: null,
  lifetime: null,
};

/** 本地开发测试 key（仅开发环境体验用，见 LicenseModal 提示） */
const DEV_KEYS: Record<string, Plan> = {
  "DEV-REPURPOSE-STARTER": "starter",
  "DEV-REPURPOSE-PRO": "pro",
  "DEV-REPURPOSE-LTD": "lifetime",
};

export interface ParsedLicenseKey {
  key: string;
  source: "dev" | "self" | "gumroad";
  plan?: Plan;
  planLabel?: string;
  monthlyLimit?: number | null;
}

/**
 * 自签发 license key（生产环境手动履约用）：
 * 环境变量 LICENSE_KEYS_JSON = {"RP-ST-ABC123":"starter","RP-PR-ABC123":"pro","RP-LT-ABC123":"lifetime"}
 * 生成命令：node -e "console.log('RP-ST-'+require('crypto').randomBytes(4).toString('hex').toUpperCase())"
 *
 * 静态演示版（GitHub Pages）没有服务端，改为读取 NEXT_PUBLIC_LICENSE_KEYS_JSON
 * （构建时内联进客户端 bundle；为空则仅剩 DEV key 可用）。
 * 注意：NEXT_PUBLIC_* 会打进公开 bundle，key 可被反编译提取，
 * 仅用于演示/低风险场景；生产履约仍走服务端 LICENSE_KEYS_JSON。
 */
function loadSelfIssuedKeys(): Record<string, Plan> {
  try {
    const raw =
      process.env.NEXT_PUBLIC_LICENSE_KEYS_JSON ??
      process.env.LICENSE_KEYS_JSON ??
      "{}";
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    const out: Record<string, Plan> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (v === "starter" || v === "pro" || v === "lifetime") out[k.toUpperCase()] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function parseLicenseKey(key: string): ParsedLicenseKey | null {
  const k = (key ?? "").trim().toUpperCase();
  if (!k) return null;
  if (DEV_KEYS[k]) {
    const plan = DEV_KEYS[k];
    return {
      key: k,
      source: "dev",
      plan,
      planLabel: PLAN_LABELS[plan],
      monthlyLimit: PLAN_MONTHLY_LIMITS[plan],
    };
  }
  const self = loadSelfIssuedKeys()[k];
  if (self) {
    return {
      key: k,
      source: "self",
      plan: self,
      planLabel: PLAN_LABELS[self],
      monthlyLimit: PLAN_MONTHLY_LIMITS[self],
    };
  }
  // Gumroad license key 形如 XXXXXXXX-XXXXXXXX-XXXXXXXX-XXXXXXXX
  if (/^[A-Z0-9]{8}(-[A-Z0-9]{8}){2,4}$/.test(k)) {
    return { key: k, source: "gumroad" };
  }
  return null;
}
