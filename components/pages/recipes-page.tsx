import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteHeader, SiteFooter } from "@/components/site-shell";
import { recipePresets, presetSteps } from "@/lib/recipe-presets";
import { findOperation, recipeOperations } from "@/lib/recipe-utils";
import { translate } from "@/lib/translate";
import { languageAlternates, localePath, ogLocale, type Locale } from "@/lib/i18n";
import { absoluteUrl, jsonLd } from "@/lib/site";

export function recipesMetadata(locale: Locale, slug?: string): Metadata {
  const preset = recipePresets.find((item) => item.slug === slug);
  const title = preset?.[locale].title ?? (locale === "zh" ? "配方庫：可重用的解碼與分析流程" : "Recipe Library: Reusable Decoding and Analysis Workflows");
  const description = preset?.[locale].description ?? (locale === "zh" ? "從多層解碼、JWT、指標清理到 SHA-256，用真實範例逐步學習並一鍵載入配方工作區。支援繁中、英文及本機處理。" : "Reusable recipes for layered decoding, JWT claims, IOC cleanup and SHA-256. Learn with sample inputs and expected outputs, then open the browser-local workspace.");
  const path = slug ? `/recipes/${slug}/` : "/recipes/";
  return { title, description, alternates: { canonical: localePath(locale, path), languages: languageAlternates(path) }, openGraph: { title, description, locale: ogLocale[locale], url: localePath(locale, path), images: [{ url: locale === "en" ? "/og-en.jpg" : "/og.jpg", width: 1200, height: 630 }] } };
}
export function RecipesPage({ locale, slug }: { locale: Locale; slug?: string }) {
  const preset = slug ? recipePresets.find((item) => item.slug === slug) : undefined;
  if (slug && !preset) notFound();
  const say = (zh: string, en: string) => locale === "zh" ? zh : en;
  const path = slug ? `/recipes/${slug}/` : "/recipes/";
  const data = preset ? { "@context": "https://schema.org", "@type": "HowTo", name: preset[locale].title, description: preset[locale].description, step: presetSteps(preset).map((step, index) => ({ "@type": "HowToStep", position: index + 1, text: translate(locale, findOperation(step.op)!.label) })) } : { "@context": "https://schema.org", "@type": "ItemList", itemListElement: recipePresets.map((item, index) => ({ "@type": "ListItem", position: index + 1, name: item[locale].title, url: absoluteUrl(localePath(locale, `/recipes/${item.slug}/`)) })) };
  return <div className="page-shell"><SiteHeader locale={locale} path={path} /><main id="main"><script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
    <section className="container recipes-hero"><span className="section-kicker">RECIPE LIBRARY</span><h1>{preset?.[locale].title ?? say("解碼與分析配方", "Recipes for decoding and analysis")}</h1><p>{preset?.[locale].description ?? say(`${recipeOperations.length} 種操作、${recipePresets.length} 份範例配方。每份都有輸入、預期結果與操作說明，打開就能修改。`, `${recipeOperations.length} operations and ${recipePresets.length} worked recipes. Each includes a sample input, expected output and practical notes. Open one and make it your own.`)}</p><div className="hero__actions"><Link className="button button--primary" href={`${localePath(locale, "/recipe-chain/")}${preset ? `#preset=${preset.slug}` : ""}`}>{say("開啟配方工作區", "Open recipe workspace")} ↗</Link>{preset && <Link className="button button--ghost" href={localePath(locale, "/recipes/")}>{say("全部配方", "All recipes")}</Link>}</div></section>
    {preset ? <article className="container recipe-walkthrough"><div className="recipe-walkthrough__data"><section><h2>{say("範例輸入", "Sample input")}</h2><pre>{preset.input}</pre></section><section><h2>{say("預期輸出", "Expected output")}</h2><pre>{preset.expected}</pre></section></div><section><h2>{say("操作順序", "Operation order")}</h2><ol className="recipe-walkthrough__steps">{presetSteps(preset).map((step, i) => <li key={i}><strong>{translate(locale, findOperation(step.op)!.label)}</strong>{Object.entries(step.args).length > 0 && <code>{Object.entries(step.args).map(([key, value]) => `${key}: ${value}`).join(" · ")}</code>}</li>)}</ol></section><section><h2>{say("檢查重點", "What to check")}</h2><ul>{preset[locale].notes.map((note) => <li key={note}>{note}</li>)}</ul></section><Link className="text-link" href={localePath(locale, "/about/#responsible-use")}>{say("使用規範與免責聲明", "Responsible use & disclaimer")} →</Link></article> : <section className="container recipe-gallery" aria-label={say("範例配方", "Example recipes")}>{recipePresets.map((item, index) => <article className="recipe-gallery-card" key={item.slug}><span className="section-kicker">{String(index + 1).padStart(2, "0")} / {item.operations.length} {say("步驟", "STEPS")}</span><h2><Link href={localePath(locale, `/recipes/${item.slug}/`)}>{item[locale].title}</Link></h2><p>{item[locale].description}</p><div><Link className="text-link" href={localePath(locale, `/recipes/${item.slug}/`)}>{say("閱讀解說", "Read walkthrough")} →</Link><Link className="text-link" href={`${localePath(locale, "/recipe-chain/")}#preset=${item.slug}`}>{say("直接使用", "Use recipe")} ↗</Link></div></article>)}</section>}
    <section className="container recipe-library-note"><h2>{say("從其他工具接續工作", "Continue your existing work")}</h2><p>{say("可匯入 SecTools JSON 與部分 CyberChef 配方。未支援的操作或參數會明確拒絕，不會略過步驟。所有運算在本機完成，儲存與分享只包含步驟和參數。", "Import SecTools JSON and a supported subset of CyberChef recipes. Unsupported operations or arguments are rejected rather than skipped. Processing stays local; saved and shared recipes contain steps and parameters only.")}</p><Link className="text-link" href={localePath(locale, "/cyberchef-alternative/")}>{say("查看功能對照與限制", "Compare features and limits")} →</Link></section>
  </main><SiteFooter locale={locale} /></div>;
}
