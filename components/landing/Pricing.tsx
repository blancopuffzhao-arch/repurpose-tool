import Link from "next/link";

interface Tier {
  name: string;
  price: string;
  period: string;
  tagline: string;
  features: string[];
  buyUrl: string;
  highlight?: boolean;
  badge?: string;
}

const TIERS: Tier[] = [
  {
    name: "Starter",
    price: "$19",
    period: "/month",
    tagline: "For consistent creators who publish weekly.",
    buyUrl: "https://havenquant.gumroad.com/l/repurpose-starter",
    features: [
      "50 posts per month (each generation = 7 platform drafts)",
      "All 7 platforms: LinkedIn, X, 小红书, 微博, Newsletter, Telegram, 公众号",
      "Inline editor, one-click copy",
      "Download drafts as .md / .txt",
      "URL import when the site allows it",
      "Email support",
    ],
  },
  {
    name: "Pro",
    price: "$39",
    period: "/month",
    tagline: "For teams and daily publishers.",
    buyUrl: "https://havenquant.gumroad.com/l/repurpose-pro",
    features: [
      "Unlimited posts",
      "Everything in Starter",
      "Priority email support",
      "Early access to new platform templates",
    ],
    highlight: true,
    badge: "Most popular",
  },
  {
    name: "Lifetime",
    price: "$79",
    period: "one-time",
    tagline: "Pay once, keep it forever. No subscription.",
    buyUrl: "https://havenquant.gumroad.com/l/repurpose-ltd",
    features: [
      "Everything in Pro, unlimited, forever",
      "One-time payment, no recurring fees",
      "New platform templates included",
      "Founding-member access to roadmap votes",
    ],
    badge: "LTD",
  },
];

export default function Pricing() {
  return (
    <section id="pricing" className="bg-slate-50 py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Simple pricing. Honest limits.
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          Try the full flow free: 3 generations, no credit card. Paid plans are delivered as
          Gumroad license keys.
        </p>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {TIERS.map((t) => (
            <div
              key={t.name}
              className={
                t.highlight
                  ? "relative rounded-2xl border-2 border-brand-600 bg-white p-6 shadow-lg"
                  : "relative rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              }
            >
              {t.badge && (
                <span
                  className={
                    t.highlight
                      ? "absolute -top-3 left-6 rounded-full bg-brand-600 px-3 py-1 text-xs font-bold text-white"
                      : "absolute -top-3 left-6 rounded-full bg-slate-900 px-3 py-1 text-xs font-bold text-white"
                  }
                >
                  {t.badge}
                </span>
              )}
              <h3 className="text-lg font-semibold">{t.name}</h3>
              <div className="mt-2 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold tracking-tight">{t.price}</span>
                <span className="text-sm text-slate-500">{t.period}</span>
              </div>
              <p className="mt-2 text-sm text-slate-600">{t.tagline}</p>
              <ul className="mt-5 space-y-2.5 text-sm text-slate-700">
                {t.features.map((f) => (
                  <li key={f} className="flex gap-2">
                    <span className="mt-0.5 text-emerald-600">✓</span>
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <a
                href={t.buyUrl}
                target="_blank"
                rel="noopener"
                className={
                  t.highlight
                    ? "mt-6 block rounded-xl bg-brand-600 px-4 py-2.5 text-center text-sm font-semibold text-white transition hover:bg-brand-500"
                    : "mt-6 block rounded-xl border border-slate-300 px-4 py-2.5 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                }
              >
                Buy {t.name}
              </a>
              <Link
                href="/app"
                className="mt-2 block text-center text-xs text-slate-500 underline hover:text-slate-700"
              >
                or try 3 free generations first
              </Link>
            </div>
          ))}
        </div>

        <p className="mx-auto mt-8 max-w-2xl text-center text-xs leading-relaxed text-slate-500">
          Billing runs through Gumroad: you receive a license key by email and activate it in the
          app. Product setup steps (Starter / Pro / LTD) are documented in the repo README.
        </p>
      </div>
    </section>
  );
}
