import type { QuotaProvider } from "./types";
import { LocalQuotaProvider } from "./local";

export * from "./types";
export { LocalQuotaProvider, FREE_TOTAL } from "./local";

/**
 * 配额工厂：唯一的切换点。
 * 生产环境接入 Supabase 时，实现 SupabaseQuotaProvider（同一 QuotaProvider 接口）
 * 并在这里返回它即可，所有 UI 调用零改动。见 README「Supabase 可选接入点」。
 */
export function getQuotaProvider(): QuotaProvider {
  return new LocalQuotaProvider();
}
