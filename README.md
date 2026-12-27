# repurpose-tool · GitHub Pages（静态演示版）

这是 Repurpose（长文 → 七平台贴文改写）的 **GitHub Pages 静态演示版**。

- 线上地址：https://blancopuffzhao-arch.github.io/repurpose-tool/
- 本仓库只存放构建产物（`out/`，由 `products/repurpose` 执行 `GH_PAGES=1 npm run build` 生成）。
- 源码与 Vercel 生产版（DeepSeek 真实生成 / URL 导入 / 服务端 license）在 `products/repurpose`，部署于本仓库同名仓库的 `main` 分支之外。
- 发布流程：更新 `products/repurpose` 后重新构建，把 `out/` 内容同步到本仓库 `gh-pages` 分支即可。
