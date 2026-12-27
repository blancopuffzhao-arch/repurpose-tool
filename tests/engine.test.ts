import { describe, expect, it } from "vitest";
import { decompose, detectLanguage } from "../lib/engine/decompose";
import { mockGenerate } from "../lib/engine/mock";
import { parseStructuredOutput, normalizeResult } from "../lib/engine/parse";
import { PLATFORM_SPECS, buildUserPrompt } from "../lib/engine/prompts";
import { PLATFORMS } from "../lib/engine/types";
import { estimateCostUsd, estimateTokens } from "../lib/engine/cost";
import { checkAndRecord, dailyCap } from "../lib/cost-guard";
import { SAMPLES } from "./samples";

describe("decompose — 10 篇样本拆解", () => {
  it("每篇都能抽到摘要 + 至少一个金句或要点", () => {
    for (const s of SAMPLES) {
      const a = decompose(s.text);
      expect(a.summary.length, `${s.name} 摘要`).toBeGreaterThan(10);
      expect(
        a.goldenQuotes.length + a.keyPoints.length,
        `${s.name} 金句+要点`
      ).toBeGreaterThan(0);
    }
  });

  it("含数字的样本能抽到数据点", () => {
    const withData = SAMPLES.filter((s) => s.hasData);
    expect(withData.length).toBeGreaterThanOrEqual(5);
    for (const s of withData) {
      expect(decompose(s.text).dataPoints.length, `${s.name} 数据点`).toBeGreaterThan(0);
    }
  });

  it("中文样本识别为 zh，英文样本识别为 en", () => {
    for (const s of SAMPLES) {
      expect(detectLanguage(s.text).lang, s.name).toBe(s.lang);
    }
  });

  it("中文样本能抽到中文金句或要点", () => {
    const zh = SAMPLES.filter((s) => s.lang === "zh");
    for (const s of zh) {
      const a = decompose(s.text);
      const joined = [...a.goldenQuotes, ...a.keyPoints].join(" ");
      expect(joined).toMatch(/[\u4e00-\u9fff]/);
    }
  });
});

describe("prompts — 各平台模板", () => {
  it("X 规格强制 ≤280 字符", () => {
    expect(PLATFORM_SPECS.x.rules.join(" ")).toMatch(/280/);
  });

  it("小红书 / 微博规格为中文模板", () => {
    expect(PLATFORM_SPECS.xiaohongshu.rules.join("")).toMatch(/[\u4e00-\u9fff]/);
    expect(PLATFORM_SPECS.weibo.rules.join("")).toMatch(/[\u4e00-\u9fff]/);
    expect(PLATFORM_SPECS.xiaohongshu.outputLanguage).toContain("简体中文");
    expect(PLATFORM_SPECS.weibo.outputLanguage).toContain("简体中文");
  });

  it("LinkedIn 要求首行钩子，newsletter 要求 subject ≤60", () => {
    expect(PLATFORM_SPECS.linkedin.rules.join(" ")).toMatch(/hook/i);
    expect(PLATFORM_SPECS.newsletter.rules.join(" ")).toMatch(/60/);
  });

  it("telegram 禁止 hashtag，公众号为简体中文输出", () => {
    expect(PLATFORM_SPECS.telegram.rules.join(" ")).toMatch(/no hashtags/i);
    expect(PLATFORM_SPECS.telegram.rules.join(" ")).toMatch(/500/);
    expect(PLATFORM_SPECS.gongzhonghao.outputLanguage).toContain("简体中文");
    expect(PLATFORM_SPECS.gongzhonghao.rules.join(" ")).toMatch(/不使用话题标签/);
  });

  it("user prompt 包含 json / 小红书 / schema 字段", () => {
    const p = buildUserPrompt(SAMPLES[0].text);
    expect(p).toMatch(/json/i);
    expect(p).toContain("小红书");
    expect(p).toContain("goldenQuotes");
    expect(p).toContain("xiaohongshu");
  });
});

describe("parse — JSON 容错", () => {
  const fallback = decompose(SAMPLES[0].text);

  it("剥掉 markdown 代码围栏", () => {
    const raw =
      '```json\n{"analysis":{"summary":"s","goldenQuotes":[],"keyPoints":[],"dataPoints":[],"audience":"a","tone":"t"},"posts":{}}\n```';
    const parsed = parseStructuredOutput(raw) as Record<string, unknown>;
    const a = parsed.analysis as Record<string, unknown>;
    expect(a.summary).toBe("s");
  });

  it("修复结尾多余逗号", () => {
    const raw = '{"analysis":{"summary":"s"},"posts":{},}';
    expect(() => parseStructuredOutput(raw)).not.toThrow();
  });

  it("只截取第一个 { 到最后一个 } 之间的内容", () => {
    const raw = '前言文字 {"analysis":{"summary":"ok"},"posts":{}} 后记文字';
    const parsed = parseStructuredOutput(raw) as Record<string, unknown>;
    expect((parsed.analysis as Record<string, unknown>).summary).toBe("ok");
  });

  it("垃圾输入 → 兜底出全 5 平台可用内容", () => {
    for (const garbage of [null, undefined, "not json at all", "{}", 42]) {
      const out = normalizeResult(garbage, fallback);
      for (const p of PLATFORMS) {
        expect(out.posts[p].content.length, `${p} 兜底内容`).toBeGreaterThan(0);
        expect(out.posts[p].platform).toBe(p);
      }
    }
  });

  it("部分平台缺失时其余平台补全", () => {
    const out = normalizeResult(
      {
        analysis: {},
        posts: { linkedin: { content: "only this one", hashtags: [] } },
      },
      fallback
    );
    expect(out.posts.linkedin.content).toBe("only this one");
    for (const p of PLATFORMS) expect(out.posts[p].content.length).toBeGreaterThan(0);
  });
});

describe("mock 引擎 — 10 篇样本全平台输出", () => {
  it("每篇样本都产出 5 个非空草稿，X 每条 ≤280，小红书/微博含中文", () => {
    for (const s of SAMPLES) {
      const r = mockGenerate(s.text);
      expect(r.meta.engine).toBe("mock");
      expect(r.meta.estimatedCostUsd).toBe(0);
      for (const p of PLATFORMS) {
        expect(r.posts[p].content.trim().length, `${s.name} → ${p}`).toBeGreaterThan(20);
        expect(r.posts[p].platform).toBe(p);
      }
      if (r.posts.x.thread) {
        expect(r.posts.x.thread.length).toBeGreaterThanOrEqual(3);
        for (const t of r.posts.x.thread) {
          expect(t.length).toBeLessThanOrEqual(280);
        }
      }
      expect(r.posts.xiaohongshu.content).toMatch(/[\u4e00-\u9fff]/);
      expect(r.posts.xiaohongshu.title).toBeTruthy();
      expect(r.posts.weibo.content).toMatch(/[\u4e00-\u9fff]/);
      expect(r.posts.newsletter.title).toBeTruthy();
    }
  });

  it("输出确定性：同一输入两次生成完全相同", () => {
    const a = mockGenerate(SAMPLES[0].text);
    const b = mockGenerate(SAMPLES[0].text);
    expect(a.posts.linkedin.content).toBe(b.posts.linkedin.content);
    expect(a.posts.x.thread).toEqual(b.posts.x.thread);
    expect(a.posts.xiaohongshu.content).toBe(b.posts.xiaohongshu.content);
  });
});

describe("成本估算", () => {
  it("中英文 token 估算合理", () => {
    expect(estimateTokens("你好世界".repeat(100))).toBeGreaterThan(100);
    expect(estimateTokens("hello ".repeat(100))).toBeGreaterThan(50);
  });

  it("deepseek-chat 典型一篇文章成本 < $0.005", () => {
    // 输入 ~3000 字符 + 输出 ~3000 字符（5 平台草稿总量量级）
    const cost = estimateCostUsd("a".repeat(3000), "b".repeat(3000), "deepseek-chat");
    expect(cost).toBeLessThan(0.005);
  });

  it("未知模型回退到 deepseek-chat 定价", () => {
    const cost = estimateCostUsd("a".repeat(1000), "b".repeat(1000), "unknown-model");
    expect(cost).toBeGreaterThan(0);
    expect(cost).toBeLessThan(0.01);
  });
});

describe("成本护栏", () => {
  it("超过每用户每日上限后拒绝", () => {
    const uid = `test-user-${Date.now()}`;
    const cap = dailyCap();
    for (let i = 0; i < cap; i++) {
      const r = checkAndRecord(uid, 0.0001);
      expect(r.allowed).toBe(true);
    }
    const blocked = checkAndRecord(uid, 0.0001);
    expect(blocked.allowed).toBe(false);
    expect(blocked.code).toBe("daily_limit");
  });
});
