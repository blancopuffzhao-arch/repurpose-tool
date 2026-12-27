import type { SourceAnalysis } from "@/lib/engine";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-bold text-slate-500">{title}</h3>
      <div className="mt-1.5">{children}</div>
    </div>
  );
}

function List({ items, emptyText }: { items: string[]; emptyText?: string }) {
  if (!items.length) return <p className="text-xs text-slate-400">{emptyText ?? "—"}</p>;
  return (
    <ul className="space-y-1.5">
      {items.map((it, i) => (
        <li key={i} className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs leading-relaxed text-slate-700">
          {it}
        </li>
      ))}
    </ul>
  );
}

export default function AnalysisPanel({ source }: { source: SourceAnalysis }) {
  return (
    <aside className="space-y-5 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm">
      <h2 className="text-sm font-bold text-slate-800">原文拆解</h2>
      <Section title="摘要">
        <p className="text-xs leading-relaxed text-slate-700">{source.summary}</p>
      </Section>
      <Section title="金句">
        <List items={source.goldenQuotes} emptyText="（未检测到明显金句）" />
      </Section>
      <Section title="要点">
        <List items={source.keyPoints} />
      </Section>
      <Section title="数据点">
        <List items={source.dataPoints} emptyText="（未检测到明确数据）" />
      </Section>
      <div className="flex flex-wrap gap-2 text-xs text-slate-600">
        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1">
          受众：{source.audience}
        </span>
        <span className="rounded-full border border-slate-200 bg-white px-2.5 py-1">
          语气：{source.tone}
        </span>
      </div>
    </aside>
  );
}
