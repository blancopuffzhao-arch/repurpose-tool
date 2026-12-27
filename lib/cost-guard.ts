/**
 * 服务端成本护栏：
 * 1. 每用户每日生成上限（DAILY_GENERATIONS_PER_USER，默认 50，内存统计）；
 * 2. 累计预估成本告警（COST_ALERT_USD，默认 $5，累计每超过一个阈值打印 warn 日志）。
 *
 * 注意：内存实现，进程重启即清零。生产环境建议换 Supabase/Redis，
 * 见 README「成本护栏」与「Supabase 可选接入点」。
 */

export interface GuardState {
  allowed: boolean;
  code?: "daily_limit";
  message?: string;
  remaining: number;
}

interface DayUsage {
  date: string; // YYYY-MM-DD
  count: number;
  costUsd: number;
}

const usageByUser = new Map<string, DayUsage>();
let totalCostUsd = 0;
let lastAlertLevel = 0;

export function dailyCap(): number {
  const v = Number(process.env.DAILY_GENERATIONS_PER_USER ?? "50");
  return Number.isFinite(v) && v > 0 ? Math.floor(v) : 50;
}

export function costAlertThreshold(): number {
  const v = Number(process.env.COST_ALERT_USD ?? "5");
  return Number.isFinite(v) && v > 0 ? v : 5;
}

export function checkAndRecord(userId: string, estCostUsd: number): GuardState {
  const cap = dailyCap();
  const today = new Date().toISOString().slice(0, 10);
  const key = userId || "anonymous";

  let u = usageByUser.get(key);
  if (!u || u.date !== today) {
    u = { date: today, count: 0, costUsd: 0 };
    usageByUser.set(key, u);
  }

  if (u.count >= cap) {
    return {
      allowed: false,
      code: "daily_limit",
      remaining: 0,
      message: `今日生成次数已达上限（${cap} 次/用户/天，成本护栏）。请明天再试或联系作者调整配置。`,
    };
  }

  u.count += 1;
  u.costUsd += estCostUsd;
  totalCostUsd += estCostUsd;

  const level = Math.floor(totalCostUsd / costAlertThreshold());
  if (level > lastAlertLevel) {
    lastAlertLevel = level;
    console.warn(
      `[cost-guard] ⚠️ 累计预估成本 $${totalCostUsd.toFixed(4)} 已超过第 ${level} 级告警阈值（每 $${costAlertThreshold()} 告警一次）。`
    );
  }

  return { allowed: true, remaining: cap - u.count };
}

export function costStats(): {
  totalCostUsd: number;
  dailyCap: number;
  usersTracked: number;
} {
  return {
    totalCostUsd: Number(totalCostUsd.toFixed(4)),
    dailyCap: dailyCap(),
    usersTracked: usageByUser.size,
  };
}
