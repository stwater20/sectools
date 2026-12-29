import type { MetadataRoute } from "next";
import { languageAlternates, localePath, type Locale } from "@/lib/i18n";
import { absoluteUrl } from "@/lib/site";
import { guides } from "@/lib/guides";
import { categories, toolCatalog } from "@/lib/tool-catalog";
import { workflows } from "@/lib/workflows";
import { recipePresets } from "@/lib/recipe-presets";
import { lessons } from "@/lib/learning";

export const dynamic = "force-static";

type Entry = { path: string; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"]; priority: number; lastModified?: string };

export default function sitemap(): MetadataRoute.Sitemap {
  const pages: Entry[] = [
    { path: "/", changeFrequency: "weekly", priority: 1 },
    { path: "/ai/", changeFrequency: "monthly", priority: 0.8 },
    ...categories.map((category) => ({ path: `/categories/${category.slug}/`, changeFrequency: "weekly" as const, priority: 0.8 })),
    ...toolCatalog.map((tool) => ({ path: `/${tool.slug}/`, changeFrequency: "monthly" as const, priority: tool.featured ? 0.8 : 0.7 })),
    { path: "/guides/", changeFrequency: "weekly", priority: 0.7 },
    { path: "/learn/", changeFrequency: "monthly", priority: 0.9 },
    ...lessons.map((lesson) => ({ path: `/learn/${lesson.slug}/`, changeFrequency: "monthly" as const, priority: 0.8, lastModified: lesson.updated })),
    ...guides.map((guide) => ({ path: `/guides/${guide.slug}/`, changeFrequency: "monthly" as const, priority: 0.7, lastModified: guide.updated })),
    ...workflows.map((workflow) => ({ path: `/workflows/${workflow.slug}/`, changeFrequency: "monthly" as const, priority: 0.8, lastModified: workflow.updated })),
    { path: "/recipes/", changeFrequency: "weekly", priority: 0.9 },
    ...recipePresets.map((preset) => ({ path: `/recipes/${preset.slug}/`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { path: "/cyberchef-alternative/", changeFrequency: "monthly", priority: 0.7 },
    { path: "/offline/", changeFrequency: "monthly", priority: 0.7 },
    { path: "/about/", changeFrequency: "yearly", priority: 0.4 },
  ];
  const locales: Locale[] = ["zh", "en"];
  // Every page exists in both languages; each URL lists its alternates so search engines pair them.
  return locales.flatMap((locale) => pages.map(({ path, changeFrequency, priority, lastModified: updated }) => ({
    url: absoluteUrl(localePath(locale, path)),
    // Omit unknown dates rather than telling crawlers every page changed at each build.
    ...(updated ? { lastModified: updated } : {}),
    changeFrequency,
    priority,
    alternates: { languages: Object.fromEntries(Object.entries(languageAlternates(path)).map(([language, url]) => [language, absoluteUrl(url)])) },
  })));
}
