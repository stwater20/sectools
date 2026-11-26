import assert from "node:assert/strict";
import test from "node:test";
import { lessons } from "../lib/learning.ts";
import { workflows } from "../lib/workflows.ts";
import { toolCatalog } from "../lib/tool-catalog.ts";
import { guides } from "../lib/guides.ts";
import { preferredLocale } from "../lib/i18n.ts";

test("learning challenges have independently solvable, exact flags", () => {
  const [base64, caesar, jwt, layers] = lessons;
  assert.equal(Buffer.from(base64.input, "base64").toString(), base64.flag);
  assert.equal(caesar.input.replace(/[a-z]/g, (char) => String.fromCharCode((char.charCodeAt(0) - 97 + 13) % 26 + 97)), caesar.flag);
  assert.equal(JSON.parse(Buffer.from(jwt.input.split(".")[1], "base64url").toString()).flag, jwt.flag);
  assert.equal(Buffer.from(decodeURIComponent(layers.input), "base64").toString(), layers.flag);
});

test("lessons and workflows have complete bilingual steps and valid destinations", () => {
  const toolSlugs = new Set(toolCatalog.map((tool) => tool.slug));
  for (const collection of [lessons, workflows]) {
    assert.equal(new Set(collection.map((item) => item.slug)).size, collection.length);
    for (const item of collection) {
      for (const slug of item.tools) assert.ok(toolSlugs.has(slug), `unknown tool ${slug}`);
      for (const locale of ["zh", "en"]) {
        assert.ok(item[locale].title && item[locale].description);
        if (locale === "en") assert.doesNotMatch(JSON.stringify(item.en), /[\u3400-\u9fff]/);
      }
    }
  }
  for (const lesson of lessons) {
    assert.match(lesson.flag, /^flag\{[a-z0-9_]+\}$/);
    assert.equal(lesson.zh.hints.length, lesson.en.hints.length);
    for (const locale of ["zh", "en"]) assert.ok(lesson[locale].solution.join(" ").includes(lesson.flag));
  }
  for (const workflow of workflows) {
    assert.ok(guides.some((guide) => guide.slug === workflow.guide));
    assert.equal(workflow.tools.length, workflow.zh.steps.length);
    assert.equal(workflow.tools.length, workflow.en.steps.length);
  }
});

test("language suggestions respect ordered browser preferences", () => {
  assert.equal(preferredLocale(["en-US", "zh-TW"]), "en");
  assert.equal(preferredLocale(["zh-Hant", "en"]), "zh");
  assert.equal(preferredLocale(["ja", "en-GB"]), "en");
  assert.equal(preferredLocale(["zh-CN"]), "zh");
  assert.equal(preferredLocale(["fr", "ja"]), null);
  assert.equal(preferredLocale([]), null);
});
