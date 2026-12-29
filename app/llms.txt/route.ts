import { localizedCategories, localizedTools } from "@/lib/content";
import { guides } from "@/lib/guides";
import { workflows } from "@/lib/workflows";
import { recipePresets } from "@/lib/recipe-presets";
import { lessons } from "@/lib/learning";
import { absoluteUrl } from "@/lib/site";

export const dynamic = "force-static";

// A plain-text site summary for AI assistants and LLM-based search (https://llmstxt.org).
export function GET() {
  const tools = localizedTools("en");
  const zhTools = localizedTools("zh");
  const sections = localizedCategories("en").map((category) => {
    const lines = tools.filter((tool) => tool.category.slug === category.slug).map((tool) => {
      const zh = zhTools.find((item) => item.slug === tool.slug)!;
      return `- [${tool.name}](${absoluteUrl(`/en/${tool.slug}/`)}): ${tool.description} (中文：[${zh.name}](${absoluteUrl(`/${tool.slug}/`)}))`;
    });
    return `## ${category.title}\n\n${lines.join("\n")}`;
  });
  const body = `# SecTools Security Toolkit (SecTools 資安工具箱)

> ${tools.length} free online security, CTF and everyday tools that run entirely in the browser. No sign-up; tool code computes locally without uploading input. The hosted domain separately loads advertising and analytics via Cloudflare Zaraz. Available in English (${absoluteUrl("/en/")}) and Traditional Chinese (${absoluteUrl("/")}).

Every tool page includes the interactive tool, a how-to guide, use cases and an FAQ. Source code: https://github.com/stwater20/sectools

## Local checks for AI assistants

[Agent Skill guide](${absoluteUrl("/en/ai/")}) · [中文說明](${absoluteUrl("/ai/")}) · [SKILL.md](${absoluteUrl("/skills/sectools-check/SKILL.md")}) · [Offline skill ZIP](${absoluteUrl("/skills/sectools-check.zip")})

The [bilingual JSON catalog](${absoluteUrl("/tools.json")}) lists browser tools and their URLs. Entries with localCheck also run through the offline Node.js skill. It checks CTF flag formatting or compares two local files at fixed byte offsets. Reports omit input text, file names and byte values. The website has no remote execution API.

## Recipe workspace and walkthroughs

Browser-local operation chains with auto/manual execution, breakpoints, stepping, raw file input, JSON import/export and local recipe storage. [English workspace](${absoluteUrl("/en/recipe-chain/")}) · [中文工作區](${absoluteUrl("/recipe-chain/")}).

${recipePresets.map((preset) => `- [${preset.en.title}](${absoluteUrl(`/en/recipes/${preset.slug}/`)}): ${preset.en.description}`).join("\n")}

## Workflows

${workflows.map((workflow) => `- [${workflow.en.title}](${absoluteUrl(`/en/workflows/${workflow.slug}/`)}): ${workflow.en.description} (中文：[${workflow.zh.title}](${absoluteUrl(`/workflows/${workflow.slug}/`)}))`).join("\n")}

## CTF learning path

Original beginner exercises with progressive hints, browser tools, local flag checks and walkthroughs. [Start learning](${absoluteUrl("/en/learn/")}) · [中文](${absoluteUrl("/learn/")})

${lessons.map((lesson) => `- [${lesson.en.title}](${absoluteUrl(`/en/learn/${lesson.slug}/`)}): ${lesson.en.description} (中文：[${lesson.zh.title}](${absoluteUrl(`/learn/${lesson.slug}/`)}))`).join("\n")}

${sections.join("\n\n")}

## Guides

${guides.map((guide) => `- [${guide.en.title}](${absoluteUrl(`/en/guides/${guide.slug}/`)}): ${guide.en.description} (中文：[${guide.zh.title}](${absoluteUrl(`/guides/${guide.slug}/`)}))`).join("\n")}
`;
  return new Response(body, { headers: { "content-type": "text/plain; charset=utf-8" } });
}
