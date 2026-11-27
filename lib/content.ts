import { categoriesEn, toolsEn } from "./content-en";
import type { Locale } from "./i18n";
import { categories, relatedTools, toolCatalog, type CategoryDefinition, type ToolDefinition } from "./tool-catalog";

export type LocalizedCategory = Omit<CategoryDefinition, "name"> & { key: CategoryDefinition["name"]; name: string };
export type LocalizedTool = Pick<ToolDefinition, "slug" | "icon" | "tags" | "status" | "featured"> & {
  name: string;
  /** The other language's name, shown as a subtitle. */
  altName: string;
  description: string;
  category: LocalizedCategory;
  guide: NonNullable<ToolDefinition["guide"]>;
};

export function localizeCategory(category: CategoryDefinition, locale: Locale): LocalizedCategory {
  if (locale === "zh") return { ...category, key: category.name };
  const en = categoriesEn[category.slug];
  return { ...category, ...en, key: category.name };
}

export function localizedCategories(locale: Locale) {
  return categories.map((category) => localizeCategory(category, locale));
}

export function localizeTool(tool: ToolDefinition, locale: Locale): LocalizedTool {
  const category = localizeCategory(categories.find((item) => item.name === tool.category)!, locale);
  const base = { slug: tool.slug, icon: tool.icon, tags: tool.tags, status: tool.status, featured: tool.featured, category };
  if (locale === "en") {
    const en = toolsEn[tool.slug];
    return { ...base, name: tool.englishName, altName: tool.name, description: en.description, guide: { intro: en.intro, steps: en.steps, useCases: en.useCases } };
  }
  const guide = tool.guide;
  return { ...base, name: tool.name, altName: tool.englishName, description: tool.description, guide };
}

export function localizedTools(locale: Locale) {
  return toolCatalog.map((tool) => localizeTool(tool, locale));
}

export function localizedRelated(tool: ToolDefinition, locale: Locale, limit = 6) {
  return relatedTools(tool, limit).map((item) => localizeTool(item, locale));
}
