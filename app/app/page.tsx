"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { getQuotaProvider, type QuotaState } from "@/lib/quota";
import type { LicenseInfo } from "@/lib/license";
import { mockGenerate, type GenerateResult } from "@/lib/engine";
import { IS_STATIC } from "@/lib/runtime";
import GeneratorForm from "@/components/app/GeneratorForm";
import ResultView from "@/components/app/ResultView";
import LicenseModal from "@/components/app/LicenseModal";

function QuotaBadge({ quota }: { quota: QuotaState }) {
  const text =
    quota.plan === "free"
      ? `免费试用 · 剩余 ${Math.max(0, quota.freeTotal - quota.freeUsed)} 篇`
      : quota.monthlyLimit != null
        ? `${quota.planLabel} · 本月 ${quota.monthlyUsed}/${quota.monthlyLimit}`
        : `${quota.planLabel} · 不限`;
  return (
    <span className="hidden rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 sm:inline-block">
      {text}
    </span>
  );
}

function EngineBadge({ meta }: { meta: GenerateResult["meta"] }) {
  if (meta.engine === "mock") {
    return (
      <span className="rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700">
        {IS_STATIC
          ? "演示模式（本地生成，零成本）"
          : "Demo 模式（未配置 DeepSeek key，输出为模板草稿）"}
      </span>
    );
  }
  if (meta.engine === "deepseek-fallback") {
    return (
      <span
        title={meta.warning}
        className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700"
      >
        DeepSeek 调用失败，已回退模板草稿
      </span>
    );
  }
  return (
    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
      DeepSeek：{meta.model}；预估成本 ${meta.estimatedCostUsd.toFixed(4)}
    </span>
  );
}

export default function AppPage() {
  const provider = useMemo(() => getQuotaProvider(), []);
  const [quota, setQuota] = useState<QuotaState | null>(null);
  const [result, setResult] = useState<GenerateResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showLicense, setShowLicense] = useState(false);

  const refreshQuota = useCallback(async () => {
    setQuota(await provider.getState());
  }, [provider]);

  useEffect(() => {
    void refreshQuota();
  }, [refreshQuota]);

  async function handleGenerate(input: { text?: string; url?: string }) {
    setBusy(true);
    setError(null);
    try {
      let text = (input.text ?? "").trim();
      if (input.url) {
        if (IS_STATIC) {
          // 静态版无服务端：浏览器直连目标站点受 CORS 限制，优雅降级为提示
          throw new Error("URL 导入是 web 版功能，即将上线（浏览器端受 CORS 限制）。请直接粘贴正文。");
        }
        const r = await fetch("/api/fetch-url", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: input.url }),
        });
        const d = (await r.json().catch(() => ({}))) as { text?: string; error?: string };
        if (!r.ok) throw new Error(d.error ?? "URL 抓取失败，请直接粘贴正文。");
        text = d.text ?? "";
      }
      if (text.length < 80) {
        throw new Error("原文太短：请粘贴至少 80 字符（约 2–3 句话），否则无法抽取足够要点。");
      }

      const check = await provider.canGenerate();
      if (!check.ok) {
        setShowLicense(true);
        throw new Error(check.reason ?? "额度不足");
      }

      const st = await provider.getState();
      let d: GenerateResult;
      if (IS_STATIC) {
        // 静态演示版：直接用客户端 mock 引擎生成七平台结果（零网络、零成本）
        d = mockGenerate(text);
      } else {
        const r = await fetch("/api/generate", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "X-User-Id": st.userId,
            "X-License-Key": st.licenseKey ?? "",
          },
          body: JSON.stringify({ text }),
        });
        const dd = (await r.json().catch(() => ({}))) as GenerateResult & { error?: string };
        if (!r.ok) throw new Error(dd.error ?? "生成失败，请稍后重试。");
        d = dd;
      }

      await provider.recordSuccess();
      setResult(d);
      await refreshQuota();
    } catch (e) {
      setError(e instanceof Error ? e.message : "生成失败，请稍后重试。");
    } finally {
      setBusy(false);
    }
  }

  async function handleApplyLicense(info: LicenseInfo) {
    await provider.applyLicense(info);
    await refreshQuota();
  }

  async function handleClearLicense() {
    await provider.clearLicense();
    await refreshQuota();
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-xs font-black text-white">
              R
            </span>
            Repurpose
          </Link>
          <div className="flex items-center gap-3">
            {quota && <QuotaBadge quota={quota} />}
            <button
              onClick={() => setShowLicense(true)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 active:bg-slate-100"
            >
              License
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {IS_STATIC && (
          <div className="mx-auto mb-6 max-w-3xl rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
            <span className="font-semibold">演示模式（本地生成，零成本）：</span>
            本页为 GitHub Pages 静态演示版，结果由本地 mock 引擎即时生成；DeepSeek
            真实生成、URL 导入与真实 license 校验将在 web 版（Vercel）上线。
          </div>
        )}
        {result ? (
          <>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <button
                onClick={() => {
                  setResult(null);
                  setError(null);
                }}
                className="text-sm font-medium text-brand-600 hover:underline"
              >
                换一篇原文
              </button>
              <EngineBadge meta={result.meta} />
            </div>
            <ResultView result={result} />
          </>
        ) : (
          <GeneratorForm busy={busy} error={error} onGenerate={handleGenerate} quota={quota} />
        )}
      </main>

      {showLicense && (
        <LicenseModal
          current={quota}
          onClose={() => setShowLicense(false)}
          onApply={handleApplyLicense}
          onClear={handleClearLicense}
        />
      )}
    </div>
  );
}
