import { test } from "node:test";
import assert from "node:assert/strict";

import { getLanguage, setLanguageForTests, t } from "../app/core/i18n.js";
import { primarySampleTree } from "../app/core/sample.js";
import { buildUserPrompt } from "../app/core/ai.js";
import { renderTreeSvg, layoutTree } from "../app/core/render.js";
import { createTree } from "../app/core/tree.js";
import { parseExport } from "../app/core/storage.js";

test("i18n：默认中文，切换英文后 t() 与示例树都走英文", () => {
  setLanguageForTests("zh");
  assert.equal(getLanguage(), "zh");
  assert.equal(t("未开始", "Not started"), "未开始");
  assert.equal(primarySampleTree({}).title, "学会 RAG");

  setLanguageForTests("en");
  assert.equal(getLanguage(), "en");
  assert.equal(t("未开始", "Not started"), "Not started");
  assert.equal(primarySampleTree({}).title, "Learn RAG");
  setLanguageForTests("zh");
});

test("i18n：英文模式下提示词、SVG 无障碍文本与导入错误都用英文", () => {
  setLanguageForTests("en");
  try {
    const prompt = buildUserPrompt({ treeTitle: "Learn RAG", pathTitles: ["Learn RAG"], title: "Chunking" });
    assert.ok(prompt.includes("Learning goal: Learn RAG"));
    assert.ok(prompt.includes("Requirements:"));

    const tree = createTree({ title: "Root" });
    const svg = renderTreeSvg(layoutTree(tree));
    assert.ok(svg.includes("Question tree, 1 nodes visible"));
    assert.ok(svg.includes("Root, Not started"));

    const parsed = parseExport("not json");
    assert.equal(parsed.ok, false);
    assert.match(parsed.errors[0].message, /Not valid JSON/);
  } finally {
    setLanguageForTests("zh");
  }
});

test("i18n：切回中文后仍保持原有中文输出（默认行为不变）", () => {
  setLanguageForTests("zh");
  const tree = createTree({ title: "根问题" });
  const svg = renderTreeSvg(layoutTree(tree));
  assert.ok(svg.includes("问题树，可见 1 个节点"));
  assert.ok(svg.includes("根问题，未开始"));
  assert.match(buildUserPrompt({ treeTitle: "学会 RAG", pathTitles: [], title: "x" }), /学习目标：学会 RAG/);
});
