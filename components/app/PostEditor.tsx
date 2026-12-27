"use client";

import { useState } from "react";
import { PLATFORM_LABELS, PLATFORM_SPECS, type PostDraft } from "@/lib/engine";
import { postToMarkdown } from "@/lib/markdown";
import { copyText, downloadFile } from "@/lib/download";

function CharCheck({ thread }: { thread?: string[] }) {
  if (!thread || thread.length === 0) return null;
  const over = thread.some((t) => t.length > 280);
  return over ? (
    <span className="rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
      有条超过 280 字
    </span>
  ) : (
    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
      每条 ≤280
    </span>
  );
}

export default function PostEditor({
  draft,
  onChange,
}: {
  draft: PostDraft;
  onChange: (d: PostDraft) => void;
}) {
  const [copied, setCopied] = useState(false);
  const spec = PLATFORM_SPECS[draft.platform];
  const filename = `repurpose-${draft.platform}.md`;

  async function copy() {
    if (await copyText(draft.content)) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  }

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center gap-2">
        <h2 className="text-lg font-semibold">{PLATFORM_LABELS[draft.platform]}</h2>
        {draft.title && (
          <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            标题：{draft.title}
          </span>
        )}
        <CharCheck thread={draft.thread} />
        <span className="text-xs text-slate-400">{draft.content.length} 字符</span>
      </div>

      <textarea
        value={draft.content}
        onChange={(e) => onChange({ ...draft, content: e.target.value })}
        rows={14}
        className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm leading-relaxed outline-none transition focus:border-brand-400 focus:ring-2 focus:ring-brand-100"
      />

      {draft.platform === "x" && draft.thread && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {draft.thread.map((t, i) => (
            <div
              key={i}
              className={
                t.length > 280
                  ? "rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs leading-relaxed"
                  : "rounded-lg border border-slate-100 bg-white px-3 py-2 text-xs leading-relaxed"
              }
            >
              <span className="font-semibold text-slate-500">{i + 1}/</span> {t}
              <span className={t.length > 280 ? "ml-1 font-semibold text-amber-600" : "ml-1 text-slate-400"}>
                ({t.length}/280)
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={copy}
          className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-slate-700 active:bg-slate-800"
        >
          {copied ? "已复制" : "复制"}
        </button>
        <button
          onClick={() => downloadFile(filename, postToMarkdown(draft), "text/markdown")}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          下载 .md
        </button>
        <button
          onClick={() => downloadFile(filename.replace(/\.md$/, ".txt"), draft.content)}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          下载 .txt
        </button>
        {draft.hashtags.length > 0 && (
          <span className="text-xs text-slate-400">标签：{draft.hashtags.join(" ")}</span>
        )}
      </div>

      <div className="mt-4 rounded-xl border border-brand-100 bg-brand-50/50 px-4 py-3 text-xs leading-relaxed text-brand-900">
        <span className="font-semibold">本平台要点：</span>
        <ul className="mt-1 list-inside list-disc space-y-0.5">
          {spec.rules.slice(0, 4).map((r, i) => (
            <li key={i}>{r}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
