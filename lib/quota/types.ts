import type { LicenseInfo, Plan } from "@/lib/license";

export interface QuotaState {
  userId: string;
  plan: Plan;
  planLabel: string;
  licenseKey: string | null;
  freeUsed: number;
  freeTotal: number;
  monthlyUsed: number;
  monthlyLimit: number | null; // null = 不限
  totalGenerated: number;
}

export interface QuotaCheck {
  ok: boolean;
  remaining: number | null; // null = 不限
  reason?: string;
}

/**
 * 配额抽象接口。
 * MVP 用 localStorage 实现（lib/quota/local.ts）；
 * 生产换 Supabase 时实现同一接口并在 lib/quota/index.ts 切换即可，UI 零改动。
 */
export interface QuotaProvider {
  getState(): Promise<QuotaState>;
  canGenerate(): Promise<QuotaCheck>;
  recordSuccess(): Promise<void>;
  applyLicense(info: LicenseInfo): Promise<void>;
  clearLicense(): Promise<void>;
}
