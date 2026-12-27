import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white py-10">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <Link href="/" className="flex items-center gap-2 font-bold tracking-tight">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-xs font-black text-white">
                R
              </span>
              Repurpose
            </Link>
            <p className="mt-2 text-sm text-slate-500">
              Long-form to native posts. LinkedIn, X, 小红书, 微博, Newsletter.
            </p>
          </div>
          <nav className="flex flex-wrap gap-5 text-sm text-slate-600">
            <a href="#how-it-works" className="hover:text-slate-900">
              How it works
            </a>
            <a href="#pricing" className="hover:text-slate-900">
              Pricing
            </a>
            <a href="#faq" className="hover:text-slate-900">
              FAQ
            </a>
            <Link href="/app" className="hover:text-slate-900">
              App
            </Link>
          </nav>
        </div>
        <div className="mt-8 border-t border-slate-100 pt-6 text-xs leading-relaxed text-slate-400">
          <p>Built with Next.js and DeepSeek. AI-assisted drafts. Review before publishing.</p>
          <p className="mt-1">
            The MVP does not store your source text server-side. © {new Date().getFullYear()}{" "}
            Repurpose.
          </p>
        </div>
      </div>
    </footer>
  );
}
