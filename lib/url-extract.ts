/**
 * URL 抓取（仅服务端）：拉取页面 → 抽取标题与正文纯文本。
 * 无第三方服务、无额外依赖。很多站点（公众号/知乎/Medium）会拦截，
 * 失败时由 API 返回友好提示，用户直接粘贴正文即可。
 * 含基础 SSRF 防护（禁 localhost / 私网 IP 字面量）。
 */

const MAX_BYTES = 2_000_000;
const MAX_CHARS = 12000;

export function isSafeUrl(u: URL): boolean {
  if (u.protocol !== "http:" && u.protocol !== "https:") return false;
  const host = u.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local")) return false;
  // IPv4 字面量私网段
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) {
    const [a, b] = host.split(".").map(Number);
    if (
      a === 10 ||
      a === 127 ||
      a === 0 ||
      (a === 169 && b === 254) ||
      (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) ||
      (a === 100 && b >= 64 && b <= 127)
    ) {
      return false;
    }
  }
  // IPv6 字面量常见私网
  if (host === "::1" || host.startsWith("fc") || host.startsWith("fd") || host.startsWith("fe80")) {
    return false;
  }
  return true;
}

export function extractTitle(html: string): string | null {
  const m = html.match(/<title[^>]*>([^<]*)<\/title>/i);
  return m ? decodeEntities(m[1]).trim() : null;
}

function decodeEntities(s: string): string {
  return s
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&hellip;/g, "…")
    .replace(/&rsquo;|&lsquo;/g, "'")
    .replace(/&rdquo;|&ldquo;/g, '"');
}

export function extractMainText(html: string): string {
  let h = html;
  // 去掉注释与脚本/样式等
  h = h
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style|noscript|template|svg)[\s\S]*?<\/\1>/gi, "");

  // 优先取 <article> / <main>，否则取 body
  const article = h.match(/<article[\s>][\s\S]*?<\/article>/i)?.[0];
  const main = h.match(/<main[\s>][\s\S]*?<\/main>/i)?.[0];
  let body = article ?? main ?? h;
  if (!article && !main) {
    body = body.replace(/^[\s\S]*?<body[^>]*>/i, "").replace(/<\/body>[\s\S]*$/i, "");
  }

  // 去掉导航/页脚等噪音
  body = body.replace(/<(nav|header|footer|aside|form|iframe|button)[\s\S]*?<\/\1>/gi, " ");

  // 块级标签与 <br> 转成换行
  body = body
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h[1-6]|blockquote|section|tr)>/gi, "\n");

  // 去标签、解码实体、压缩空白
  body = body.replace(/<[^>]+>/g, " ");
  body = decodeEntities(body);

  const lines = body
    .split("\n")
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter((l) => l.length > 0);
  return lines.join("\n").slice(0, MAX_CHARS);
}

export async function fetchPageText(
  rawUrl: string
): Promise<{ title: string; text: string; url: string }> {
  const url = new URL(rawUrl);
  if (!isSafeUrl(url)) {
    throw new Error("仅支持 http/https 公网地址");
  }
  const res = await fetch(url.toString(), {
    headers: {
      "user-agent":
        "Mozilla/5.0 (compatible; RepurposeBot/0.1; +https://localhost; content-repurposing-demo)",
      accept: "text/html,application/xhtml+xml,text/plain",
    },
    redirect: "follow",
    signal: AbortSignal.timeout(12_000),
  });
  if (!res.ok) throw new Error(`站点返回 HTTP ${res.status}`);
  const ct = res.headers.get("content-type") ?? "";
  if (!ct.includes("text/html") && !ct.includes("text/plain")) {
    throw new Error("该链接不是网页（仅支持 HTML 页面）");
  }
  const buf = await res.arrayBuffer();
  if (buf.byteLength > MAX_BYTES) throw new Error("页面过大（>2MB），请直接粘贴正文");
  const html = new TextDecoder("utf-8").decode(buf);
  return {
    title: extractTitle(html) ?? url.hostname,
    text: extractMainText(html),
    url: url.toString(),
  };
}
