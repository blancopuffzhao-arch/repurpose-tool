# Repurpose — 长文 → 7 平台原生贴文生成器（MVP）

把一篇长文（博客 / 通讯 / 演讲稿 / 采访稿）一键转成 7 个平台的原生贴文草稿：
**LinkedIn post · X thread · 小红书 · 微博 · Newsletter · Telegram · 公众号**。

- 本地零配置即可跑通全部流程：未设置 `DEEPSEEK_API_KEY` 时自动走 **mock 引擎**（基于本地拆解结果组装高质量模板草稿，零成本）。
- 设置 key 后走 **DeepSeek openai-compatible API**，输出为平台调优的重写稿。
- 已完成构建/单测/端到端验证（`npm run build` ✅、`npm test` 20 用例 ✅、dev 服务 curl 200 ✅）。
- **静态演示版已上线**：<https://blancopuffzhao-arch.github.io/repurpose-tool/>（GitHub Pages，见下方「静态演示版」）。

---

## 演示截图

| Landing | 生成器（演示模式，本地生成零成本） |
|---|---|
| ![Landing](assets/demo-landing.png) | ![Demo app](assets/demo-app.png) |

线上体验（免费 3 篇，无需任何配置）：<https://blancopuffzhao-arch.github.io/repurpose-tool/>

---

## 目录结构

```
repurpose/
├── README.md
├── package.json / tsconfig.json / next.config.ts / postcss.config.mjs
├── vitest.config.ts / .env.example / .gitignore
├── app/
│   ├── layout.tsx / page.tsx / globals.css / icon.svg   # Landing（英文，转化导向）
│   ├── app/page.tsx                                     # 生成器主页面（/app）
│   └── api/
│       ├── generate/route.ts        # POST：长文 → 7 版贴文（含成本护栏）
│       ├── fetch-url/route.ts       # POST：URL 抓取正文（含基础 SSRF 防护）
│       └── license/validate/route.ts# POST：license key 校验 stub
├── components/
│   ├── landing/   # Nav / Hero / HowItWorks / PlatformShowcase / Pricing / FAQ / CTA / Footer
│   └── app/       # GeneratorForm / ResultView / PostEditor / AnalysisPanel / LicenseModal
├── lib/
│   ├── engine/    # 核心引擎（纯函数，可单测）
│   │   ├── types.ts        # Platform / SourceAnalysis / PostDraft / GenerateResult
│   │   ├── decompose.ts    # ①拆解：金句 / 要点 / 数据点（启发式，零成本）
│   │   ├── prompts.ts      # ②每平台独立 prompt 模板（小红书/微博中文模板）
│   │   ├── parse.ts        # ③JSON schema 输出 + 容错解析 + 兜底
│   │   ├── mock.ts         # mock 引擎（无 key 时使用，确定性输出）
│   │   ├── llm.ts          # DeepSeek openai-compatible 客户端
│   │   ├── cost.ts         # token/成本估算（每篇 < $0.005）
│   │   └── index.ts        # generatePosts() 主入口（mock / deepseek / 自动回退）
│   ├── quota/              # 配额抽象：types.ts + local.ts（localStorage 实现）
│   ├── license.ts          # Gumroad license 衔接 stub（DEV key + 格式解析）
│   ├── cost-guard.ts       # 服务端成本护栏（每日上限 + 累计成本告警）
│   ├── url-extract.ts      # 服务端网页正文抽取（纯字符串实现，无第三方依赖）
│   ├── markdown.ts         # 单篇 / 全部 .md 组装
│   ├── download.ts         # 客户端复制 / 下载工具
│   └── sample.ts           # 演示用示例原文（EN / 中文）
└── tests/
    ├── samples.ts          # 10 篇中英混合样本
    └── engine.test.ts      # 19 个用例：拆解/prompt/解析/mock/成本/护栏
```

## 本地运行

```bash
cd /opt/upworks/CY/products/repurpose
npm install
npm run dev        # http://localhost:3000  → 首页 Landing；生成器在 /app
```

其他命令：

```bash
npm test           # vitest：20 个用例（10 篇样本，纯离线，mock 模式可跑）
npm run build      # Next.js 生产构建
npm start          # 跑构建产物
```

**无需任何 env**：不设 `DEEPSEEK_API_KEY` 即为 mock 模式，输入 → 7 版输出 → 编辑/复制/下载全流程可用。

## 环境变量清单

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| `DEEPSEEK_API_KEY` | 空 | 留空 = mock 模式；填入则走真实 DeepSeek |
| `DEEPSEEK_BASE_URL` | `https://api.deepseek.com` | openai-compatible 地址 |
| `DEEPSEEK_MODEL` | `deepseek-chat` | 可用 env 覆盖（如更便宜的 flash 类模型） |
| `DAILY_GENERATIONS_PER_USER` | `50` | 成本护栏：每用户每日生成上限 |
| `COST_ALERT_USD` | `5` | 累计预估成本每超过一个阈值打一次 warn 日志 |
| `GUMROAD_ACCESS_TOKEN` | 空 | Gumroad API token（接入后使用） |
| `GUMROAD_PRODUCT_ID_STARTER/PRO/LTD` | 空 | 三个商品的 product id（接入后使用） |
| `LICENSE_KEYS_JSON` | 空 | 自签发 license key（服务端手动履约）：`{"RP-ST-XXXX":"starter","RP-PR-XXXX":"pro","RP-LT-XXXX":"lifetime"}` |
| `NEXT_PUBLIC_LICENSE_KEYS_JSON` | 空 | 静态演示版专用：构建时内联进客户端 bundle 的自签发 key（公开可见，仅演示用） |

复制 `.env.example` 为 `.env.local` 使用。**构建时不需要 key**（env 只在路由运行时读取）。

## Mock 模式 vs DeepSeek 模式

| | mock | deepseek | deepseek-fallback |
| --- | --- | --- | --- |
| 触发条件 | 无 key | 有 key 且调用成功 | 有 key 但调用/解析失败 |
| 输出 | 基于本地拆解的模板草稿 | 平台调优重写稿 | 同 mock，`meta.warning` 说明原因 |
| 成本 | 0 | ~$0.003/篇 | 0 |
| 限制 | 英文原文的小红书/微博输出为「中文框架+原文要点摘录」（离线无法翻译） | 自动翻译为简体中文 | 同 mock |

前端会在结果页展示当前引擎徽章（Demo 模式 / DeepSeek / 回退），保证透明。

## API 成本测算（DeepSeek）

token 估算：中文 ≈ 1.5 字符/token，其他 ≈ 4 字符/token（`lib/engine/cost.ts`，含 ~800 token prompt 模板开销）。

以典型一篇为例（输入 3,000 字符，5 平台输出合计 ~2,500 字符）：

| 项 | 量 | deepseek-chat 单价 | 金额 |
| --- | --- | --- | --- |
| 输入（含 prompt） | ≈ 1,600 tokens | $0.27 / 1M | $0.0004 |
| 输出 | ≈ 900 tokens | $1.10 / 1M | $0.0010 |
| **合计/篇** | | | **≈ $0.0014（< $0.005 ✅）** |

- Starter 满额 50 篇/月 ≈ **$0.07**；1000 篇 ≈ **$1.4**。
- 若账户开通更便宜的 flash 类模型：设 `DEEPSEEK_MODEL=deepseek-flash` 并在 `lib/engine/cost.ts` 的 `MODEL_PRICING` 补该模型官方定价即可（估算与护栏自动跟进）。
- `deepseek-reasoner` 已内置定价（$0.55 / $2.19 per 1M）。

## 静态演示版（GitHub Pages）

**线上地址：<https://blancopuffzhao-arch.github.io/repurpose-tool/>**（免费 3 篇配额，与生产版共用 localStorage 逻辑）。

构建与发布（产物目录 `out/` 拷贝到 `releases/repurpose-pages` 仓库的 `gh-pages` 分支）：

```bash
GH_PAGES=1 npm run build   # scripts/build.mjs 注入 NEXT_PUBLIC_GH_PAGES=1 并执行 next build
```

`next.config.ts` 仅在 `GH_PAGES=1` 时启用 `output:"export"` + `basePath/assetPrefix="/repurpose-tool"`，因此 **Vercel 生产版路径不受影响**。静态演示版行为（由 `lib/runtime.ts` 的 `IS_STATIC` 切换）：

| 能力 | 静态演示版（GitHub Pages） | 生产版（Vercel，`releases/repurpose`） |
| --- | --- | --- |
| 生成 | 客户端直接调 `lib/engine` 的 `mockGenerate`（本地生成，零成本；UI 标注「演示模式」） | `/api/generate` + DeepSeek 真实生成（mock 自动回退） |
| URL 导入 | 显示「web 版功能，即将上线」（浏览器直连受 CORS 限制） | `/api/fetch-url` 服务端抓取 |
| License | 客户端校验：DEV key + `NEXT_PUBLIC_LICENSE_KEYS_JSON` 自签发 key | `/api/license/validate` + 服务端 `LICENSE_KEYS_JSON` |
| 成本护栏 | 不适用（零成本）；代码保留 | `/api/generate` 内 checkAndRecord 生效 |

已知限制：静态版公开 bundle 中的自签发 key 可被反编译提取（仅用于演示）；Gumroad 真实校验、URL 抓取、DeepSeek 真实生成均在 Vercel 生产版可用。

## 部署到 Vercel

1. 把 `products/repurpose` 推到 GitHub 仓库；
2. Vercel → New Project → Import 该仓库（框架自动识别 Next.js）；
3. 配置 Environment Variables（见上表，至少 `DEEPSEEK_API_KEY`；不配也能跑 mock）；
4. Deploy。API 路由 `maxDuration` 已设置（generate=120s / fetch-url=30s）。

**注意**：配额（localStorage）与成本护栏（内存 Map）都是进程级/浏览器级状态：
- localStorage 配额天然按用户浏览器存，Vercel 上无需改动；
- 服务端成本护栏在 Serverless 下每次冷启动清零——上线前务必换 Supabase/Redis（见下）。

## Supabase 可选接入点

抽象接口已就位，**切换点只有两处**：

1. 客户端配额：实现 `QuotaProvider` 接口（`lib/quota/types.ts`），在 `lib/quota/index.ts` 的 `getQuotaProvider()` 返回 `SupabaseQuotaProvider`。建议表结构：

```sql
create table public.quota_usage (
  user_id         text primary key,
  plan            text not null default 'free',   -- free|starter|pro|lifetime
  free_used       int  not null default 0,
  monthly_usage   jsonb not null default '{}',    -- {"2026-12": 12}
  total_generated int  not null default 0,
  updated_at      timestamptz not null default now()
);

create table public.licenses (
  key         text primary key,                  -- Gumroad license key
  plan        text not null,                     -- starter|pro|lifetime
  user_id     text,
  status      text not null default 'active',    -- active|revoked|refunded
  expires_at  timestamptz,                       -- 订阅 license：=订阅到期时间
  created_at  timestamptz not null default now()
);
```

2. 服务端成本护栏：`lib/cost-guard.ts` 的 `usageByUser` / `totalCostUsd` 换成表/缓存计数（或复用 `quota_usage` 表）。

## Gumroad 收款衔接

### 1. 商品配置（3 个 product）

| Product | 价格 | 类型 | 额度 |
| --- | --- | --- | --- |
| Repurpose Starter | $19 | **Subscription**（月付） | 50 篇/月 |
| Repurpose Pro | $39 | **Subscription**（月付） | 不限 |
| Repurpose LTD | $79 | **One-time purchase**（买断） | 不限、终身 |

- 每个 product 打开 **License keys**（订阅品每个付款周期自动生成新 key，Gumroad 邮件会发给买家）。
- 商品 description 里写清额度区别（50 篇/月 vs 不限 vs 买断）。
- Advanced settings → Applications 生成 access token → 填入 `GUMROAD_ACCESS_TOKEN`。

### 2. License key 发放流程（手动 MVP）

买家在 Gumroad 付款 → Gumroad 邮件带 license key → 把 key 交给买家（或从卖家后台复制粘贴）→ 买家在 App 右上角 **License** 输入 → App 记录并激活额度。

### 3. 真实校验（待接入，说明）

Gumroad License API：`POST https://api.gumroad.com/v2/licenses/verify`
参数：`product_permalink`（或 `product_id`）+ `license_key` + `increment_uses_count=false`，请求头带 `Authorization: Bearer $GUMROAD_ACCESS_TOKEN`。

关键响应字段：
- `success`：是否有效
- `purchase.refunded` / `purchase.chargebacked`：退款/拒付 → 吊销
- `purchase.subscription_cancelled_at` / `subscription_failed_at`：**订阅 license 必须检查**，订阅到期即失效
- `purchase.quantity`：防止一 key 多设备无限使用

Webhook（Gumroad ping）：新增 `/api/gumroad/webhook` 处理 `sale / refund / cancellation / subscription_ended` 事件，同步更新 Supabase `licenses` 表。

### 4. 现有 stub

- `app/api/license/validate/route.ts`：格式校验；DEV key 本地激活；Gumroad 格式返回 `pending` 说明。
- `lib/license.ts`：key 解析、plan 常量、档位额度（`PLAN_MONTHLY_LIMITS`）。
- 本地测试 key：`DEV-REPURPOSE-STARTER` / `DEV-REPURPOSE-PRO` / `DEV-REPURPOSE-LTD`（仅开发体验用）。

## 配额系统说明

- **免费 3 篇**（终身，localStorage 计数，用完引导升级）；**Starter 50 篇/月**；**Pro / LTD 不限**。
- 一次生成 = 1 篇额度（产出 5 平台草稿）。
- `QuotaProvider` 接口抽象好换 Supabase；客户端配额只是体验层（可被清 localStorage 绕过），**真实防滥用靠服务端成本护栏**，上线后需再加服务端配额计数 + 用户认证。

## 成本护栏

`lib/cost-guard.ts`（服务端，`/api/generate` 每次调用前执行）：
1. `DAILY_GENERATIONS_PER_USER`（默认 50）：按 `X-User-Id`（客户端本地生成的匿名 ID，退化为 IP）每天计数，超限返回 429；
2. `COST_ALERT_USD`（默认 $5）：累计预估成本每跨过一个阈值打印 `[cost-guard] ⚠️` 告警日志（可接入日志告警/Slack）。

## 已知局限 / 遗留待办（哪些需要真实账号才能继续）

**需要真实账号/支付才能继续的：**
1. **Gumroad 账号 + 3 个商品上架** → 才能真实收款、发 license key；
2. **Gumroad License API + Webhook 接入** → 才能把 stub 校验换成真校验（代码位置已标好）；
3. **DeepSeek API key** → 才能切换真实生成质量（本地已验证 mock 全流程）；
4. **Supabase 项目（或等价后端）** → 才能持久化配额/护栏/用户（可选，Vercel + localStorage 也能先跑）。

**纯代码层面可继续的：**
5. 用户认证（Supabase Auth / Clerk）——目前 `X-User-Id` 客户端自报、可伪造；
6. 服务端配额判定（目前只有体验层 localStorage + 成本护栏）；
7. 反垃圾/限流（Vercel WAF / Upstash）；
8. 微信公众号 / 知乎 / Medium 等拦截站点的抓取（需官方 API 或浏览器插件，或引导用户粘贴）；
9. mock 模式下英文原文的小红书/微博翻译（接 DeepSeek 后自动解决）；
10. 邮箱投递 newsletter 草稿、批量导入、历史记录等增强功能。

## 测试

```bash
npm test
```

- 10 篇中英混合样本（产品/职场/健康/副业/营销/访谈……）跑：拆解（金句/要点/数据点/语言识别）、平台 prompt 模板（X≤280、小红书/微博中文、LinkedIn 钩子、newsletter subject）、JSON 容错解析（围栏/尾逗号/截取/垃圾输入兜底）、mock 全平台输出（含 X 每条 ≤280、中文平台含中文、确定性）、成本估算（< $0.005）、成本护栏（每日上限拒绝）。

## 发现过的坑（已解决，供参考）

1. **npm 12 默认拦截 install scripts**（esbuild/sharp/@tailwindcss/oxide 的 postinstall 被跳过）：本项目用 optionalDependencies 预编译二进制，实测 vitest / next build 均正常；若换 npm 版本或 CI 报错，跑 `npm install-scripts approve` 或 `npm rebuild esbuild`。
2. **`response_format: json_object` 要求 prompt 里出现 "json" 字样**（DeepSeek 沿用 OpenAI 约定），已在 system prompt 中固定写入。
3. **LLM 输出不可信**：解析层做围栏剥离 + 尾逗号修复 + 字段级兜底，引擎层做整体回退（`deepseek-fallback`），保证 UI 永不空白。
4. **构建期不能依赖 key**：env 只在 API 路由运行时读取，无 key 构建/部署/运行均不受影响。
5. **SSRF**：`/api/fetch-url` 已挡 localhost/私网 IP 字面量；生产建议再加 DNS 解析校验 + 出网代理白名单。
6. 服务端状态（护栏）内存化，Serverless 冷启动清零——已写入 README 提醒换 Supabase/Redis。

## License 履约（MVP 实操）

Gumroad 2026 UI 不再提供按订单自动发 key 的开关，MVP 采用**自签发 key + 手动履约**（24h 内邮件发送）：

1. 买家在 Gumroad 下单（Starter/Pro/LTD）
2. 你在 Gumroad Sales 页看到订单 → 生成 key：`node -e "console.log('RP-ST-'+require('crypto').randomBytes(4).toString('hex').toUpperCase())"`（前缀 RP-ST/RP-PR/RP-LT 对应三档）
3. 把 key 加到 Vercel 环境变量 `LICENSE_KEYS_JSON`（{"KEY":"plan"}），redeploy（约 30 秒生效）
4. 通过 Gumroad 订单页给买家发邮件（附 key + app 链接）

自动化升级路径：Gumroad Sales API（GET /v2/sales?buyer_email=...）+ Workflows 邮件模板，见 README「Gumroad 收款衔接」。

## 社区与入口

- X：[@HavenQuant](https://x.com/HavenQuant)（作者账号）
- TG 频道：https://t.me/+X4n_QyWwuUJiMzA1
- 国内版内容产品（提示词包 / 实操手册）：SkillPay 货架「[老赵的 AI 自赚技能铺](https://skillpay.alipay.com/public/laozhao-skills)」
