import { PLATFORMS, PLATFORM_LABELS, type GenerateResult, type PostDraft } from "./engine";

export function postToMarkdown(p: PostDraft): string {
  const head =
    p.platform === "newsletter"
      ? `## Newsletter — Subject: ${p.title ?? ""}`
      : `## ${PLATFORM_LABELS[p.platform]}${p.title ? ` — ${p.title}` : ""}`;
  const body =
    p.thread && p.thread.length
      ? p.thread.map((t, i) => `${i + 1}. ${t}`).join("\n")
      : p.content;
  const tags = p.hashtags.length ? `\n\nTags: ${p.hashtags.join(" ")}` : "";
  return `${head}\n\n${body}${tags}`;
}

export function resultToMarkdown(r: GenerateResult): string {
  const parts: string[] = ["# Repurposed posts", "", `Source summary: ${r.source.summary}`, ""];
  for (const p of PLATFORMS) parts.push(postToMarkdown(r.posts[p]));
  return parts.join("\n\n");
}
