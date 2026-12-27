interface ShowcaseCard {
  mark: string;
  name: string;
  snippet: string;
  note: string;
}

const CARDS: ShowcaseCard[] = [
  {
    mark: "in",
    name: "LinkedIn",
    snippet:
      "We shipped 12 features last quarter. The secret wasn't more hours, it was smaller tasks.\n\nFor years we planned in months and shipped in quarters. Then we changed one rule: every idea must fit in a day of work. Small steps compound…\n\nWhat's one task you could shrink this week?",
    note: "Hook in line 1, 3 to 5 short paragraphs, 2 to 3 hashtags",
  },
  {
    mark: "X",
    name: "X (Twitter)",
    snippet:
      "1/ We shipped 12 features last quarter with zero heroics.\n\n2/ The unlock: stop planning in months. Every idea becomes a one-day task. If it's bigger than a day, it's a project pretending to be one.\n\n3/ Our best feature started as a customer's offhand complaint.\n\n4/ \"Ship faster\" is wrong advice. Ship smaller.",
    note: "Thread of 5 to 8 tweets, every tweet under 280 chars",
  },
  {
    mark: "红",
    name: "小红书",
    snippet:
      "标题：一个季度上线 12 个功能，靠的不是加班\n\n📌 核心方法：把每个想法拆成「一天任务」\n💡 超过一天的任务，都是伪装成任务的项目\n📊 团队效率：每周完成单量 18 → 31\n🎯 金句：赢的不是计划最大的人，而是下一步最小的人\n👇 收藏起来，下次拆任务照着做",
    note: "Title under 20 chars, 300 to 600 chars, 3 to 8 emoji, topic tags",
  },
  {
    mark: "微",
    name: "微博",
    snippet:
      "#今日分享# 一季度上线 12 个功能，靠的不是加班，而是把每个想法拆成一天能完成的小任务。\n\n小步会复利：我们最受欢迎的功能，来自用户的一句随口抱怨，开发耗时比平均少了 47%。\n\n“更快上线”是伪命题，正确的答案是“更小地交付”。你怎么看？",
    note: "Opening under 140 chars, 2 to 3 topics, question for comments",
  },
  {
    mark: "M",
    name: "Newsletter",
    snippet:
      "Subject: How we shipped 12 features in one quarter (without crunch)\n\nHi there,\n\n## Why it matters\nSmall steps compound. Our most-used feature started as a customer's offhand complaint…\n\n## One thing to try this week\nBreak your next idea into one-day tasks.\n\nReply with your take.",
    note: "Subject under 60 chars, 150 to 300 words, plain Markdown",
  },
  {
    mark: "TG",
    name: "Telegram",
    snippet:
      "We shipped 12 features last quarter 🚀\n\n• The unlock: every idea becomes a one-day task\n• Best feature came from a customer's offhand complaint\n• \"Ship faster\" is wrong — ship smaller\n\n📊 Weekly completed tasks: 18 → 31\n\nFull breakdown below 👇",
    note: "200 to 500 chars, no hashtags, 2 to 3 emoji, light CTA",
  },
  {
    mark: "公",
    name: "公众号",
    snippet:
      "标题：一个季度上线 12 个功能，靠的不是加班\n\n过去我们按季度规划、按月交付。后来改了一条规则：每个想法必须能塞进一天的工作量。\n\n## 为什么值得关注\n小步会复利。我们最受欢迎的功能，来自用户的一句随口抱怨。\n\n## 给你的行动建议\n把你手头的下一个想法拆成「一天任务」，一周后回来对比。\n\n如果这篇对你有启发，欢迎转发给需要的人。",
    note: "Title 10 to 28 chars, 600 to 1200 chars, no hashtags, restrained tone",
  },
];

export default function PlatformShowcase() {
  return (
    <section id="platforms" className="py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Same source. Seven native voices.
        </h2>
        <p className="mx-auto mt-3 max-w-2xl text-center text-slate-600">
          One paragraph, rewritten the way each platform actually works, not one draft pasted
          everywhere.
        </p>

        <blockquote className="mx-auto mt-10 max-w-3xl rounded-2xl border-l-4 border-brand-500 bg-brand-50/60 p-5 text-sm italic leading-relaxed text-slate-700">
          “We shipped 12 features last quarter. Not by working longer hours. By shrinking the
          unit of work…”
          <span className="mt-1 block not-italic text-xs text-slate-500">source paragraph</span>
        </blockquote>

        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {CARDS.map((c) => (
            <div
              key={c.name}
              className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-center gap-3">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-slate-300 text-sm font-bold text-slate-700">
                  {c.mark}
                </span>
                <h3 className="font-semibold">{c.name}</h3>
              </div>
              <pre className="mt-4 flex-1 whitespace-pre-wrap rounded-xl bg-slate-50 p-4 font-sans text-xs leading-relaxed text-slate-700">
                {c.snippet}
              </pre>
              <p className="mt-3 text-xs font-medium text-brand-600">{c.note}</p>
            </div>
          ))}
          <div className="flex flex-col items-start justify-center rounded-2xl border border-dashed border-brand-300 bg-brand-50/40 p-6">
            <p className="text-sm font-semibold text-brand-900">Why this matters</p>
            <p className="mt-2 text-sm leading-relaxed text-brand-900/80">
              A LinkedIn post isn&apos;t an X thread isn&apos;t a 小红书 note. The hook, length,
              emoji and hashtag rules are different. Repurpose follows each platform&apos;s
              conventions, then hands you the edit button.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
