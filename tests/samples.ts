export interface Sample {
  name: string;
  text: string;
  hasData: boolean; // 是否包含可检测的数字/数据点
  lang: "zh" | "en";
}

export const SAMPLES: Sample[] = [
  {
    name: "ship-small-ship-often",
    hasData: true,
    lang: "en",
    text: `We shipped 12 features last quarter. Not by working longer hours — by shrinking the unit of work.

For years we planned in months and shipped in quarters. Every roadmap review started with ambition and ended with slippage. Then we changed one rule: every idea must be broken into tasks that take at most one day. If a task is bigger than a day, it's not a task — it's a project pretending to be one.

Small steps compound. Our most-used feature started as a customer's offhand complaint in a support ticket, and it took 47% less time to build than our average roadmap item. The team's velocity, measured by completed tickets per week, went from 18 to 31 in two months.

The lesson is not "ship faster". It's "make shipping smaller". The teams that win are not the ones with the biggest plans, but the ones with the smallest next step.`,
  },
  {
    name: "writing-online-story",
    hasData: false,
    lang: "en",
    text: `When I started writing online, I had 11 followers — three of them were my family. I published every weekday for six months before anything moved.

Then one post about burnout took off. Nothing about the writing was better; it was just more honest. People don't follow perfect. They follow real. The hard part was never the craft. It was showing up on the days I had nothing to say.`,
  },
  {
    name: "churn-newsletter",
    hasData: true,
    lang: "en",
    text: `Customer churn is rarely about price. Across 2,400 support conversations we reviewed, only 18% mentioned cost as the reason for leaving.

The top reason was silence: users who never heard from us after signing up left at twice the rate of users we onboarded personally. So we changed the first-week experience: one welcome email, one 10-minute call offer, one product tip per day. Net revenue retention improved from 84% to 109% in two quarters.`,
  },
  {
    name: "workplace-communication",
    hasData: true,
    lang: "zh",
    text: `过去一年我带了 6 个新项目，最深的体会是：沟通成本比技术难度更致命。

有数据说，团队 40% 的时间花在无效会议和重复对齐上。真正高效的人不是说得最多的人，而是让信息少流转一次的人。我现在每周五只写一封 200 字的周报：做了什么、卡在哪、需要谁帮忙。三个月后，团队人均加班时间少了 30%。别追求说得漂亮，追求说得清楚。`,
  },
  {
    name: "eye-care",
    hasData: true,
    lang: "zh",
    text: `很多人以为护眼要靠蓝光眼镜，其实眼科医生更在意三件事。

第一，距离：屏幕离眼睛至少 50 厘米。第二，时间：每 20 分钟看 6 米外 20 秒，就是著名的 20-20-20 法则。第三，眨眼：盯着屏幕时眨眼频率会从每分钟 15 次降到 5 次，干眼症就是这么来的。记住：护眼不是买装备，是改习惯。`,
  },
  {
    name: "sleep-performance",
    hasData: true,
    lang: "en",
    text: `Sleep is a performance drug with no prescription. Adults need 7–9 hours, yet 1 in 3 adults gets less than 7.

The cost shows up quietly: reaction time drops, memory consolidation suffers, and appetite hormones go haywire. One meta-analysis found that sleeping 6 hours or less raised injury risk by 1.6x in athletes. You can't out-supplement a sleep deficit. Fix the schedule before you buy the supplements.`,
  },
  {
    name: "side-hustle",
    hasData: false,
    lang: "zh",
    text: `做副业最容易犯的错，是把副业当主业来追。我见过太多人白天上班，晚上报三个课、开四个平台，最后什么都没做成。

真正跑出来的，都是先找到一个 100 块钱的小闭环，再慢慢放大。副业的本质不是多一份工资，是给自己攒一条退路。别问哪个赛道好，先问自己能不能连续干 90 天。`,
  },
  {
    name: "brand-content-opinion",
    hasData: false,
    lang: "en",
    text: `Most brand content fails because it answers questions nobody asked. We treat publishing like a quota: three posts a week, done.

But the brands people actually follow publish one thing a month that's worth saving. "Content is king" was always wrong. Attention is the king; content is just the ambassador. Write fewer pieces. Make each one earn the click.`,
  },
  {
    name: "product-launch-cn",
    hasData: true,
    lang: "zh",
    text: `经过 6 个月的打磨，我们把工具类产品的上手时间从 12 分钟压到了 90 秒。改动只有三个：删掉 8 个冷启动步骤、把注册后置到第一次导出、加了一个 30 秒的引导动画。

上线两周，注册转化率从 21% 涨到 38%，客服咨询量反而降了一半。用户不是看不懂你的产品，是没耐心看完你的说明书。

产品经理最大的错觉，是以为用户愿意读说明书。真正的解法不是更好的文档，而是让产品自己会说话。记住：每减少一次点击，就多留住一批用户。`,
  },
  {
    name: "solo-founder-interview",
    hasData: false,
    lang: "en",
    text: `I asked ten solo founders what they'd tell their first-year selves. The answers overlapped almost word for word: charge sooner, niche harder, and stop building features for imaginary users.

One founder put it best: "Your first pricing page is a research instrument, not a business model." None of them regretted shipping something ugly. All of them regretted waiting until it felt ready.`,
  },
];
