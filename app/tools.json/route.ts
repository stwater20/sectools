import { localizedTools } from "@/lib/content";
import { absoluteUrl } from "@/lib/site";
import { maxFileBytes, maxFlagBytes } from "@/public/skills/sectools-check/scripts/checks.mjs";

export const dynamic = "force-static";

export function GET() {
  const english = new Map(localizedTools("en").map(tool => [tool.slug, tool]));
  const tools = localizedTools("zh").map(tool => {
    const en = english.get(tool.slug)!;
    const zhUrl = absoluteUrl("/" + tool.slug + "/");
    const enUrl = absoluteUrl("/en/" + tool.slug + "/");
    return {
      slug: tool.slug, category: tool.category.slug,
      zh: { name: tool.name, description: tool.description, url: zhUrl },
      en: { name: en.name, description: en.description, url: enUrl },
      ...(tool.slug === "flag-checker" && { localCheck: { mode: "flag", input: "stdin-utf8", maxBytes: maxFlagBytes } }),
      ...(tool.slug === "file-diff" && { localCheck: { mode: "diff", input: "two-files", maxBytesPerFile: maxFileBytes } }),
    };
  });
  return Response.json({
    version: 1, count: tools.length, execution: "browser-local", remoteExecution: false,
    skill: {
      instructions: absoluteUrl("/skills/sectools-check/SKILL.md"),
      download: absoluteUrl("/skills/sectools-check.zip"),
      runtime: "Node.js >=22", entry: "scripts/run.mjs", output: "JSON",
    },
    tools,
  });
}
