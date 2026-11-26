import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { localizedTools } from "@/lib/content";
import { guides } from "@/lib/guides";
import { htmlLang, languageAlternates, localePath, ogLocale, type Locale } from "@/lib/i18n";
import { absoluteUrl, jsonLd } from "@/lib/site";
import { workflows } from "@/lib/workflows";

export function workflowMetadata(slug: string, locale: Locale): Metadata {
  const workflow = workflows.find((item) => item.slug === slug);
  if (!workflow) return {};
  const text = workflow[locale];
  const path = `/workflows/${slug}/`;
  const image = locale === "en" ? "/og-en.jpg" : "/og.jpg";
  return {
    title: text.title, description: text.description,
    alternates: { canonical: localePath(locale, path), languages: languageAlternates(path) },
    openGraph: { type: "website", title: text.title, description: text.description, url: localePath(locale, path), locale: ogLocale[locale], images: [{ url: image, width: 1200, height: 630, alt: "SecTools" }] },
    twitter: { card: "summary_large_image", title: text.title, description: text.description, images: [image] },
  };
}

export function WorkflowPage({ slug, locale }: { slug: string; locale: Locale }) {
  const workflow = workflows.find((item) => item.slug === slug);
  if (!workflow) notFound();
  const text = workflow[locale];
  const path = `/workflows/${slug}/`;
  const home = locale === "zh" ? "資安工具箱" : "Security toolkit";
  const tools = localizedTools(locale);
  const first = tools.find((tool) => tool.slug === workflow.tools[0])!;
  const guide = guides.find((item) => item.slug === workflow.guide)!;
  const structuredData = [
    {
      "@context": "https://schema.org", "@type": "CollectionPage", name: text.title, description: text.description,
      url: absoluteUrl(localePath(locale, path)), inLanguage: htmlLang[locale], dateModified: workflow.updated,
      mainEntity: { "@type": "ItemList", numberOfItems: workflow.tools.length, itemListElement: workflow.tools.map((toolSlug, index) => ({ "@type": "ListItem", position: index + 1, name: tools.find((tool) => tool.slug === toolSlug)!.name, url: absoluteUrl(localePath(locale, `/${toolSlug}/`)) })) },
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: home, item: absoluteUrl(localePath(locale, "/")) },
        { "@type": "ListItem", position: 2, name: text.name, item: absoluteUrl(localePath(locale, path)) },
      ],
    },
  ];
  return (
    <div className="page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <SiteHeader compact locale={locale} path={path} />
      <main id="main">
        <section className="tool-hero category-hero workflow-hero">
          <div className="container">
            <nav className="breadcrumbs" aria-label={locale === "zh" ? "麵包屑" : "Breadcrumb"}>
              <Link href={localePath(locale, "/")}>{home}</Link><span aria-hidden="true">/</span><strong aria-current="page">{text.name}</strong>
            </nav>
            <span className="section-kicker">{locale === "zh" ? "操作流程 · 本機處理" : "WORKFLOW · LOCAL PROCESSING"}</span>
            <h1>{text.title}</h1>
            <p className="category-hero__lead">{text.intro}</p>
            <div className="workflow-hero__actions">
              <Link className="button button--primary" href={localePath(locale, `/${first.slug}/`)}>{locale === "zh" ? `開始：${first.name}` : `Start: ${first.name}`}</Link>
              <a className="text-link" href="#workflow-steps">{locale === "zh" ? "先看完整步驟" : "Read the steps first"}</a>
            </div>
          </div>
        </section>
        <div className="container workflow-layout" id="workflow-steps">
          <article className="guide-article">
            {text.steps.map((step, index) => {
              const tool = tools.find((item) => item.slug === workflow.tools[index])!;
              return (
                <section key={tool.slug} id={`step-${index + 1}`}>
                  <h2>{step.title}</h2><p>{step.body}</p>
                  <p className="workflow-check"><strong>{locale === "zh" ? "如何判讀：" : "How to interpret it: "}</strong>{step.check}</p>
                  <Link className="button button--ghost" href={localePath(locale, `/${tool.slug}/`)}>{locale === "zh" ? `開啟${tool.name}` : `Open ${tool.name}`}</Link>
                </section>
              );
            })}
          </article>
          <aside className="workflow-summary">
            <h2>{locale === "zh" ? "完成後，你會得到" : "What you will get"}</h2><p>{text.outcome}</p>
            <h3>{locale === "zh" ? "延伸閱讀" : "Further reading"}</h3>
            <Link className="text-link" href={localePath(locale, `/guides/${guide.slug}/`)}>{guide[locale].title}</Link>
            <p className="workflow-updated">{locale === "zh" ? "內容更新：" : "Updated: "}<time dateTime={workflow.updated}>{workflow.updated}</time></p>
          </aside>
        </div>
        <section className="container related-tools" aria-labelledby="more-workflows">
          <div className="section-heading"><h2 id="more-workflows">{locale === "zh" ? "其他情境" : "More workflows"}</h2></div>
          <div className="related-grid">
            {workflows.filter((item) => item.slug !== slug).map((item) => <Link key={item.slug} href={localePath(locale, `/workflows/${item.slug}/`)}><span aria-hidden="true">{item.icon}</span><div><strong>{item[locale].name}</strong></div></Link>)}
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
