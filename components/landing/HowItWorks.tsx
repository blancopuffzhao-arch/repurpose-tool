const STEPS = [
  {
    n: "1",
    title: "Paste or import",
    text: "Drop in a blog post, newsletter, talk transcript, or any long-form text. Import from URL when the site allows it.",
  },
  {
    n: "2",
    title: "We extract, not spin",
    text: "The engine pulls out your golden quotes, key points and data points, then rewrites them in each platform's native voice: hook, length, emoji and hashtags included.",
  },
  {
    n: "3",
    title: "Review, copy, post",
    text: "Edit every draft inline, then copy or download it (.md / .txt). You stay the author; the drafts just save you from the blank page.",
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-slate-50 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">How it works</h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          Three steps. Under a minute. No rewriting the same idea seven times.
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <span className="text-4xl font-bold text-brand-600">{s.n}</span>
              <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.text}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-10 max-w-2xl text-center text-sm text-slate-500">
          不插 API key 也能完整试用（demo 模式，输出模板草稿、零成本）。接入你自己的 DeepSeek
          key 后，输出质量与语言适配会更好。
        </p>
      </div>
    </section>
  );
}
