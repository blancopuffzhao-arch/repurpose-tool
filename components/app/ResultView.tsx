"use client";

import { useState } from "react";
import {
  PLATFORMS,
  PLATFORM_LABELS,
  PLATFORM_SPECS,
  type GenerateResult,
  type Platform,
  type PostDraft,
  type PostsMap,
} from "@/lib/engine";
import { resultToMarkdown } from "@/lib/markdown";
import { downloadFile } from "@/lib/download";
import PostEditor from "./PostEditor";
import AnalysisPanel from "./AnalysisPanel";

export default function ResultView({ result }: { result: GenerateResult }) {
  const [active, setActive] = useState<Platform>("linkedin");
  const [edits, setEdits] = useState<PostsMap>(result.posts);
  const [showAnalysis, setShowAnalysis] = useState(false);

  const draft = edits[active];

  function update(p: Platform, next: PostDraft) {
    setEdits((prev) => ({ ...prev, [p]: next }));
  }

  function downloadAll() {
    const md = resultToMarkdown({ ...result, posts: edits });
    downloadFile(`repurpose-${new Date().toISOString().slice(0, 10)}.md`, md, "text/markdown");
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 px-4 py-3">
        {PLATFORMS.map((p) => (
          <button
            key={p}
            onClick={() => setActive(p)}
            className={
              active === p
                ? "rounded-lg bg-slate-900 px-3 py-1.5 text-sm font-semibold text-white"
                : "rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100"
            }
          >
            {PLATFORM_LABELS[p]}
          </button>
        ))}
        <div className="ml-auto flex items-center gap-2">
          <button
            onClick={() => setShowAnalysis((v) => !v)}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            原文拆解
          </button>
          <button
            onClick={downloadAll}
            className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
          >
            下载全部 .md
          </button>
        </div>
      </div>

      <div className={showAnalysis ? "grid gap-6 p-5 lg:grid-cols-[1fr_320px]" : "p-5"}>
        <PostEditor draft={draft} onChange={(next) => update(active, next)} />
        {showAnalysis && <AnalysisPanel source={result.source} />}
      </div>
    </div>
  );
}
