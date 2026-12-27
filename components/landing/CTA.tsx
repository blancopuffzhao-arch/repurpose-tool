import Link from "next/link";

export default function CTA() {
  return (
    <section className="bg-slate-900 py-20">
      <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
          Stop rewriting the same idea seven times.
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-slate-400">
          Paste your long-form piece, get seven platform-native drafts, and spend your time on
          the parts only you can do.
        </p>
        <Link
          href="/app"
          className="mt-8 inline-block rounded-xl bg-white px-8 py-3.5 text-base font-semibold text-slate-900 transition hover:bg-brand-50"
        >
          Try it free: 3 posts
        </Link>
        <p className="mt-4 text-xs text-slate-500">
          No credit card. No setup. Works without an API key.
        </p>
      </div>
    </section>
  );
}
