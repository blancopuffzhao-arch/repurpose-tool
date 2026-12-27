import Link from "next/link";

export default function Hero() {
  return (
    <section className="border-b border-slate-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 pb-24 pt-24 text-center sm:px-6 sm:pt-32">
        <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-4 py-1.5 text-sm font-medium text-slate-700">
          Private beta. 3 free posts, no credit card.
        </span>
        <h1 className="mx-auto mt-8 max-w-3xl text-4xl font-extrabold tracking-tight text-slate-900 sm:text-6xl">
          One long-form piece. <span className="text-brand-600">Seven native posts.</span>
        </h1>
        <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600">
          Paste once. Post everywhere.
        </p>
        <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Link
            href="/app"
            className="rounded-xl bg-brand-600 px-6 py-3 text-base font-semibold text-white shadow-sm transition hover:bg-brand-500"
          >
            Start free
          </Link>
          <a
            href="#how-it-works"
            className="rounded-xl border border-slate-300 px-6 py-3 text-base font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            See how it works
          </a>
        </div>
        <p className="mt-6 text-sm text-slate-500">
          3 free posts. No credit card. No API key required.
        </p>
      </div>
    </section>
  );
}
