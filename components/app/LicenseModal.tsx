"use client";

import { useState } from "react";
import { PLAN_MONTHLY_LIMITS, parseLicenseKey, type LicenseInfo } from "@/lib/license";
import type { QuotaState } from "@/lib/quota";
import { IS_STATIC } from "@/lib/runtime";

interface Props {
  current: QuotaState | null;
  onClose: () => void;
  onApply: (info: LicenseInfo) => Promise<void>;
  onClear: () => Promise<void>;
}

export default function LicenseModal({ current, onClose, onApply, onClear }: Props) {
  const [key, setKey] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);

  async function submit() {
    if (!key.trim()) return;
    setBusy(true);
    setMsg(null);
    try {
      // 纯客户端校验（与 app/api/license/validate 的 stub 行为一致）：
      // DEV 测试 key → 直接激活；NEXT_PUBLIC_LICENSE_KEYS_JSON 自签发 key → 激活；
      // Gumroad 格式 key → 提示（真实校验需 Gumroad License API，web 版功能）。
      const parsed = parseLicenseKey(key);
      if (!parsed) {
        setMsg({ ok: false, text: "Key 格式不正确。" });
        return;
      }
      if (parsed.source === "gumroad" || !parsed.plan) {
        setMsg({
          ok: false,
          text: "已识别为 Gumroad 格式 license key。真实校验需接入 Gumroad License API（web 版功能，即将上线）。演示版可用 DEV key 激活额度。",
        });
        return;
      }
      const plan = parsed.plan;
      await onApply({
        key: parsed.key ?? key.trim(),
        plan,
        planLabel: parsed.planLabel ?? plan,
        monthlyLimit: parsed.monthlyLimit ?? PLAN_MONTHLY_LIMITS[plan],
        source: parsed.source === "self" ? "self" : "dev",
        expiresAt: null,
      });
      setMsg({
        ok: true,
        text: `已激活 ${parsed.planLabel}${parsed.source === "dev" ? "（本地开发 key）" : "（自签发 key）"}。`,
      });
      setTimeout(onClose, 1200);
    } catch {
      setMsg({ ok: false, text: "校验请求失败，请重试。" });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-lg font-bold">License Key</h2>
            <p className="mt-1 text-sm text-slate-500">激活 Starter / Pro / Lifetime 额度。</p>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg px-2 py-1 text-slate-400 hover:bg-slate-100"
            aria-label="关闭"
          >
            关闭
          </button>
        </div>

        {current?.licenseKey && (
          <div className="mt-4 flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm">
            <span className="text-slate-600">当前：{current.planLabel}</span>
            <button
              onClick={async () => {
                await onClear();
                setMsg({ ok: true, text: "已清除 license，恢复免费额度。" });
              }}
              className="text-xs font-medium text-rose-600 hover:underline"
            >
              清除
            </button>
          </div>
        )}

        <input
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="DEV-REPURPOSE-PRO 或 Gumroad license key"
          className="mt-4 w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
        />
        {msg && (
          <div
            className={`mt-3 rounded-lg px-3 py-2 text-sm ${
              msg.ok
                ? "border border-emerald-200 bg-emerald-50 text-emerald-700"
                : "border border-rose-200 bg-rose-50 text-rose-700"
            }`}
          >
            {msg.text}
          </div>
        )}

        <button
          onClick={submit}
          disabled={busy || !key.trim()}
          className="mt-4 w-full rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:bg-slate-300"
        >
          {busy ? "校验中…" : "激活"}
        </button>

        <div className="mt-4 rounded-lg bg-slate-50 p-3 text-xs leading-relaxed text-slate-500">
          <p className="font-semibold text-slate-600">本地测试 key（开发/演示环境）：</p>
          <p className="mt-1 font-mono">
            DEV-REPURPOSE-STARTER / DEV-REPURPOSE-PRO / DEV-REPURPOSE-LTD
          </p>
          <p className="mt-2">
            {IS_STATIC
              ? "演示版为纯客户端校验：自签发 key（RP-ST-*/RP-PR-*/RP-LT-*）需在构建时通过 NEXT_PUBLIC_LICENSE_KEYS_JSON 注入；未注入时仅 DEV key 可用。"
              : "Gumroad 真实 license 校验需接入 Gumroad License API / Webhook（stub 已就位，见 README「Gumroad 收款衔接」）。"}
          </p>
        </div>
      </div>
    </div>
  );
}
