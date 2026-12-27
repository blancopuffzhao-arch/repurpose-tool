import { PLAN_LABELS, PLAN_MONTHLY_LIMITS, type LicenseInfo, type Plan } from "@/lib/license";
import type { QuotaCheck, QuotaProvider, QuotaState } from "./types";

/**
 * localStorage 配额实现（客户端体验层，可被绕过；真实防滥用靠服务端成本护栏）。
 * 免费 3 篇（终身）；Starter 50 篇/月；Pro / LTD 不限。
 */

const STORAGE_KEY = "repurpose.quota.v1";
export const FREE_TOTAL = 3;

interface Stored {
  userId: string;
  plan: Plan;
  licenseKey: string | null;
  freeUsed: number;
  monthly: Record<string, number>;
  totalGenerated: number;
}

function monthKey(d = new Date()): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function makeUserId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `u-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function defaults(): Stored {
  return {
    userId: makeUserId(),
    plan: "free",
    licenseKey: null,
    freeUsed: 0,
    monthly: {},
    totalGenerated: 0,
  };
}

export class LocalQuotaProvider implements QuotaProvider {
  private load(): Stored {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaults();
      const s = JSON.parse(raw) as Partial<Stored>;
      return { ...defaults(), ...s };
    } catch {
      return defaults();
    }
  }

  private save(s: Stored): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
    } catch {
      // 隐私模式等场景下写入失败：静默降级（本次会话内仍可用）
    }
  }

  async getState(): Promise<QuotaState> {
    const s = this.load();
    return {
      userId: s.userId,
      plan: s.plan,
      planLabel: PLAN_LABELS[s.plan],
      licenseKey: s.licenseKey,
      freeUsed: s.freeUsed,
      freeTotal: FREE_TOTAL,
      monthlyUsed: s.monthly[monthKey()] ?? 0,
      monthlyLimit: PLAN_MONTHLY_LIMITS[s.plan],
      totalGenerated: s.totalGenerated,
    };
  }

  async canGenerate(): Promise<QuotaCheck> {
    const st = await this.getState();
    if (st.plan === "free") {
      const remaining = Math.max(0, FREE_TOTAL - st.freeUsed);
      return remaining > 0
        ? { ok: true, remaining }
        : {
            ok: false,
            remaining: 0,
            reason: "免费额度已用完（3 篇）。升级 Starter / Pro / LTD 或输入 license key 继续使用。",
          };
    }
    if (st.monthlyLimit != null && st.monthlyUsed >= st.monthlyLimit) {
      return {
        ok: false,
        remaining: 0,
        reason: `本月 ${st.monthlyLimit} 篇额度已用完，下月自动重置（或升级 Pro / LTD 不限篇数）。`,
      };
    }
    return {
      ok: true,
      remaining: st.monthlyLimit == null ? null : st.monthlyLimit - st.monthlyUsed,
    };
  }

  async recordSuccess(): Promise<void> {
    const s = this.load();
    if (s.plan === "free") {
      s.freeUsed += 1;
    } else {
      const k = monthKey();
      s.monthly[k] = (s.monthly[k] ?? 0) + 1;
    }
    s.totalGenerated += 1;
    this.save(s);
  }

  async applyLicense(info: LicenseInfo): Promise<void> {
    const s = this.load();
    s.plan = info.plan;
    s.licenseKey = info.key;
    this.save(s);
  }

  async clearLicense(): Promise<void> {
    const s = this.load();
    s.plan = "free";
    s.licenseKey = null;
    this.save(s);
  }
}
