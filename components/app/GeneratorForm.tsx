"use client";

import { useState } from "react";
import type { QuotaState } from "@/lib/quota";
import { SAMPLE_EN, SAMPLE_ZH } from "@/lib/sample";
import { IS_STATIC } from "@/lib/runtime";

interface Props {
  busy: boolean;
  error: string | null;
  quota: QuotaState | null;
  onGenerate: (input: { text?: string; url?: string }) => void;
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={
        active
          ? "rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700"
          : "rounded-lg px-3 py-1.5 text-sm font-medium text-slate-500 hover:bg-slate-50"
      }
    >
      {children}
    </button>
  );
}

function QuotaHint({ quota }: { quota: QuotaState }) {
  if (quota.plan === "free") {
    return (
      <p className="mt-3 text-center text-xs text-slate-500">
        免费试用，已用 {quota.freeUsed}/{quota.freeTotal} 篇，无需信用卡
      </p>
    );
  }
  if (quota.monthlyLimit != null) {
    return (
      <p className="mt-3 text-center text-xs text-slate-500">
        {quota.planLabel}，本月已用 {quota.monthlyUsed}/{quota.monthlyLimit} 篇
      </p>
    );
  }
  return <p className="mt-3 text-center text-xs text-slate-500">{quota.planLabel}，不限篇数</p>;
}

export default function GeneratorForm({ busy, error, quota, onGenerate }: Props) {
  const [mode, setMode] = useState<"text" | "url">("text");
  const [text, setText] = useState("");
  const [url, setUrl] = useState("");

  const urlBlocked = IS_STATIC;
  const canSubmit =
    !busy &&
    (mode === "text" ? text.trim().length >= 80 : !urlBlocked && url.trim().length > 0);

  function submit() {
    if (!canSubmit) return;
    onGenerate(mode === "text" ? { text } : { url });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
        一篇文章 → 7 版平台贴文
      </h1>
      <p className="mt-2 text-slate-600">
        粘贴长文（博客 / 通讯 / 演讲稿 / 采访稿），生成 LinkedIn、X、小红书、微博、Newsletter
        、Telegram、公众号七个版本的原生草稿。
      </p>

      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-3">
          <TabButton active={mode === "text"} onClick={() => setMode("text")}>
            粘贴正文
          </TabButton>
          <TabButton active={mode === "url"} onClick={() => setMode("url")}>
            导入 URL
          </TabButton>
          <div className="ml-auto flex gap-2">
            <button
              type="button"
              onClick={() => {
                setMode("text");
                setText(SAMPLE_EN);
              }}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              示例（EN）
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("text");
                setText(SAMPLE_ZH);
              }}
              className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
            >
              示例（中文）
            </button>
          </div>
        </div>

        {mode === "text" ? (
          <div className="mt-4">
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={10}
              placeholder="在这里粘贴你的长文（至少 80 字符）…"
              className="w-full resize-y rounded-xl border border-slate-200 p-4 text-sm leading-relaxed outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
            />
            <div className="mt-1 flex justify-between text-xs text-slate-400">
              <span>{text.length} 字符</span>
              <span className={text.length >= 80 ? "text-emerald-600" : ""}>
                {text.length >= 80 ? "长度 OK" : `还差 ${Math.max(0, 80 - text.length)} 字符`}
              </span>
            </div>
          </div>
        ) : (
          <div className="mt-4">
            {urlBlocked && (
              <div className="mb-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                URL 导入是 <span className="font-semibold">web 版功能，即将上线</span>
                （静态演示版无服务端，浏览器直连目标站点受 CORS 限制）。请切换到「粘贴正文」。
              </div>
            )}
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              disabled={urlBlocked}
              placeholder="https://example.com/your-article"
              className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400"
            />
            <p className="mt-2 text-xs text-slate-400">
              提示：微信公众号 / 知乎 / Medium 等站点会拦截抓取，失败时请直接粘贴正文。
            </p>
          </div>
        )}

        {error && (
          <div className="mt-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <button
          type="button"
          onClick={submit}
          disabled={!canSubmit}
          className="mt-4 w-full rounded-xl bg-brand-600 px-4 py-3 font-semibold text-white transition hover:bg-brand-500 active:bg-brand-700 disabled:cursor-not-allowed disabled:bg-slate-300"
        >
          {busy ? "生成中…" : "生成 7 版贴文 · 消耗 1 篇额度"}
        </button>

        {quota && <QuotaHint quota={quota} />}
      </div>
    </div>
  );
}
