import { fetchPageText } from "@/lib/url-extract";

export const maxDuration = 30;

/**
 * POST /api/fetch-url
 * body: { url: string }
 * 服务端抓取网页并抽取正文纯文本（含基础 SSRF 防护）。
 * 很多站点（公众号/知乎/Medium）会拦截，失败时前端提示用户直接粘贴正文。
 */
export async function POST(req: Request) {
  let body: { url?: unknown } | null = null;
  try {
    body = await req.json();
  } catch {
    body = null;
  }
  const url = typeof body?.url === "string" ? body.url.trim() : "";
  if (!url) return Response.json({ error: "url is required" }, { status: 400 });

  try {
    const result = await fetchPageText(url);
    if (result.text.length < 80) {
      return Response.json(
        { error: "抓取到的正文太短（可能被站点拦截），请直接复制粘贴正文。" },
        { status: 422 }
      );
    }
    return Response.json(result);
  } catch (err) {
    return Response.json(
      {
        error: `抓取失败：${(err as Error).message}。提示：微信公众号 / 知乎 / Medium 等站点会拦截抓取，请直接粘贴正文。`,
      },
      { status: 422 }
    );
  }
}
