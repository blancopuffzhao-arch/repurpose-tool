#!/usr/bin/env node
/**
 * 构建入口（npm run build）：
 * - GH_PAGES=1 → 注入 NEXT_PUBLIC_GH_PAGES=1 后执行 next build。
 *   next.config.ts 检测到 GH_PAGES=1 时启用 output:"export" + basePath/assetPrefix，
 *   客户端 lib/runtime.ts 的 IS_STATIC 依据 NEXT_PUBLIC_GH_PAGES 生效
 *   （生成页走本地 mockGenerate、URL 导入显示「web 版功能，即将上线」、license 纯客户端校验）。
 *   构建完成后从 out/ 移除不会被执行的 /api 路由 chunk（静态版不含 serverless 路由）。
 * - 未设置 → 普通 next build（Vercel 生产版，app/api 路由与 DeepSeek 逻辑保留）。
 */
import { execSync } from "node:child_process";
import { existsSync, rmSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const ghPages = process.env.GH_PAGES === "1";

const env = { ...process.env };
if (ghPages) {
  env.NEXT_PUBLIC_GH_PAGES = "1";
  console.log("[build] GH_PAGES=1：静态导出模式（NEXT_PUBLIC_GH_PAGES=1 已注入）");
}

execSync("./node_modules/.bin/next build", { stdio: "inherit", env, cwd: root });

if (ghPages) {
  const apiChunks = join(root, "out", "_next", "static", "chunks", "app", "api");
  if (existsSync(apiChunks)) {
    rmSync(apiChunks, { recursive: true, force: true });
    console.log("[build] 已移除 out/ 中无用的 /api 路由 chunk（静态版不调用 /api/*）");
  }
}
