import type { NextConfig } from "next";

/**
 * GH_PAGES=1 → GitHub Pages 静态导出：
 *   - output: "export"（生成 out/）
 *   - basePath / assetPrefix = "/repurpose-tool"（GitHub Pages 项目页路径前缀）
 *   - images 全部 unoptimized（静态导出不支持运行时图片优化）
 * 未设置 GH_PAGES → 普通 next build（Vercel 生产版，路径不受影响）。
 */
const isGhPages = process.env.GH_PAGES === "1";

const nextConfig: NextConfig = {
  images: {
    unoptimized: true,
  },
  ...(isGhPages
    ? {
        output: "export" as const,
        basePath: "/repurpose-tool",
        assetPrefix: "/repurpose-tool",
        // 生成 app/index.html 等目录形态，静态服务器与 GitHub Pages 均可直接响应 /app/
        trailingSlash: true,
      }
    : {}),
};

export default nextConfig;
