/**
 * 构建目标标记（构建时注入，客户端可直接引用）：
 * - IS_STATIC=true  → GitHub Pages 静态演示版：
 *   本地 mock 引擎直接生成（零成本），URL 导入显示「web 版功能，即将上线」，
 *   license 为纯客户端校验（DEV key + NEXT_PUBLIC_LICENSE_KEYS_JSON 自签发 key）。
 * - IS_STATIC=false → Vercel 生产版：
 *   走 /api/* serverless 路由（DeepSeek 真实生成 / URL 抓取 / license 校验）。
 *
 * scripts/build.mjs 在 GH_PAGES=1 时把 NEXT_PUBLIC_GH_PAGES=1 注入 next build。
 */
export const IS_STATIC: boolean = process.env.NEXT_PUBLIC_GH_PAGES === "1";
