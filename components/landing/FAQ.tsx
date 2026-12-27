const FAQS = [
  {
    q: "Do I need my own AI key?",
    a: "No. The app runs in demo mode without a key (you get template-quality drafts from your own extracted points, zero cost). Add a DeepSeek API key for fully rewritten, platform-tuned output.",
  },
  {
    q: "Which languages are supported?",
    a: "Input can be any language. LinkedIn, X and Newsletter drafts follow your source language; 小红书 and 微博 drafts are always written in Simplified Chinese (key ideas are translated when your source is not Chinese).",
  },
  {
    q: "Is this just spinning or rewriting?",
    a: "No. The engine first extracts your golden quotes, key points and data points, then writes each platform draft from scratch following that platform's conventions. You review and edit everything before posting — you stay the author.",
  },
  {
    q: "How are the 3 free posts counted?",
    a: "Every generation (which produces all 5 platform drafts) counts as 1 post. Free credits are stored in your browser and never expire. No credit card is required.",
  },
  {
    q: "What's the difference between subscription and LTD?",
    a: "Starter ($19/mo, 50 posts) and Pro ($39/mo, unlimited) are subscriptions billed through Gumroad. Lifetime ($79, one-time) is a permanent license with unlimited posts — no recurring fees, ever.",
  },
  {
    q: "How does billing work?",
    a: "All payments go through Gumroad. After purchase, your license key is emailed to you; enter it in the app to activate your plan. Subscriptions can be cancelled anytime from Gumroad.",
  },
  {
    q: "Is my content stored or used to train models?",
    a: "The MVP does not store your source text server-side. When you connect a DeepSeek API key, generation calls go to the DeepSeek API you configured — see DeepSeek's data policy for how they handle API traffic.",
  },
];

export default function FAQ() {
  return (
    <section id="faq" className="py-20">
      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Frequently asked questions
        </h2>
        <div className="mt-10 space-y-3">
          {FAQS.map((f) => (
            <details key={f.q} className="group rounded-xl border border-slate-200 bg-white p-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold [&::-webkit-details-marker]:hidden">
                {f.q}
                <span className="text-slate-400 transition group-open:rotate-45 motion-reduce:transition-none">
                  ＋
                </span>
              </summary>
              <p className="mt-3 text-sm leading-relaxed text-slate-600">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
