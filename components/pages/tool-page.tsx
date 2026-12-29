import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { HandoffReceiver } from "@/components/handoff-receiver";
import { LocaleProvider } from "@/components/locale";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { ToolActions } from "@/components/tool-actions";
import { ToolWorkbench } from "@/components/tool-workbench";
import { WorkflowLinks } from "@/components/workflow-links";
import { LearningToolLessons } from "@/components/pages/learning-page";
import { localizeTool, localizedRelated } from "@/lib/content";
import { htmlLang, languageAlternates, localePath, ogLocale, type Locale } from "@/lib/i18n";
import { absoluteUrl, jsonLd, siteName } from "@/lib/site";
import { guidesForTool } from "@/lib/guides";
import { findTool } from "@/lib/tool-catalog";
import { recipesForTool } from "@/lib/recipe-presets";
import { docText, toolDocs } from "@/lib/tool-docs";
import { format, ui } from "@/lib/ui";

const brand = { zh: siteName, en: "SecTools Security Toolkit" };

function faqsFor(locale: Locale, everyday = false) {
  if (everyday) return locale === "zh" ? [
    { question: "需要註冊或付費嗎？", answer: "不用，所有日常工具都可以直接免費使用。" },
    { question: "名單與結果會上傳嗎？", answer: "不會。抽籤名單與結果在目前頁面的記憶體中處理；倒計時狀態另外保存在這個分頁的 sessionStorage，以便重新整理後恢復。" },
    { question: "手機可以全螢幕計時嗎？", answer: "支援 Fullscreen API 的瀏覽器可進入原生全螢幕；其他瀏覽器會以滿版模式隱藏網站導覽。請保持螢幕開啟，避免休眠延遲提示。" },
  ] : [
    { question: "Is an account or payment required?", answer: "No. All everyday tools are free and ready to use." },
    { question: "Are my lists or results uploaded?", answer: "No. Lists and results are processed in this page’s memory. The countdown also saves its state in this tab’s sessionStorage so it can recover after a reload." },
    { question: "Does fullscreen timing work on phones?", answer: "Browsers with the Fullscreen API use native fullscreen. Others use a viewport-filling display that hides site navigation. Keep the screen awake to avoid delayed alerts." },
  ];
  return locale === "zh" ? [
    { question: "工具會上傳輸入嗎？", answer: "工具程式碼不會上傳輸入。正式網域另有託管服務載入的廣告與分析腳本；資料處理方式與本機儲存項目列在「關於與資料處理」。" },
    { question: "需要付費或帳號嗎？", answer: "不用。檔案大小與執行時間的限制依工具而異，請參考輸入區的提示。" },
    { question: "手機與離線環境可以使用嗎？", answer: "可用手機或電腦瀏覽器操作。離線前先載入工具並執行一次，確保運算資源已載入。內網部署則需包含完整的靜態檔案。" },
    { question: "分析結果該如何使用？", answer: "可用於初步分析與交叉比對。正式報告或事件判定，仍應保留原始證據，依驗證或鑑識流程確認。" },
  ] : [
    { question: "Does the tool upload my input?", answer: "The tool code does not upload inputs. The hosted domain also loads advertising and analytics through its hosting service. See About & data handling for details and local storage use." },
    { question: "Is payment or an account required?", answer: "No. File size and execution limits vary by tool; check the notes beside the input controls." },
    { question: "Can I use it on mobile or offline?", answer: "Use a mobile or desktop browser. Before disconnecting, load the tool and run it once so its execution resources are available. Internal deployments need the complete set of static files." },
    { question: "How should I use the results?", answer: "Use them for initial analysis and cross-checking. For reports or incident decisions, preserve the original evidence and confirm results through your verification or forensic process." },
  ];
}

export function toolMetadata(slug: string, locale: Locale): Metadata {
  const source = findTool(slug);
  if (!source) return {};
  const tool = localizeTool(source, locale);
  const path = `/${slug}/`;
  const url = localePath(locale, path);
  const title = tool.name;
  const description = tool.description;
  const keywords = locale === "en"
    ? [tool.name, `${tool.name} online`, `free ${tool.name.toLowerCase()}`, tool.category.name, ...tool.tags]
    : [tool.name, tool.altName, tool.category.name, ...tool.tags, `${tool.name} 線上工具`, `${tool.altName} online`, `${tool.name} 免費`, "繁體中文資安工具"];
  const image = locale === "en" ? `/og/en/${slug}.jpg` : `/og/${slug}.jpg`;
  return {
    title,
    description,
    keywords: [...new Set(keywords)],
    alternates: { canonical: url, languages: languageAlternates(path) },
    openGraph: { type: "website", locale: ogLocale[locale], siteName: brand[locale], title: `${title}｜${brand[locale]}`, description, url, images: [{ url: image, width: 1200, height: 630, alt: `${tool.name}｜${brand[locale]}` }] },
    twitter: { card: "summary_large_image", title: `${tool.name}｜${brand[locale]}`, description, images: [image] },
  };
}

export function ToolPage({ slug, locale }: { slug: string; locale: Locale }) {
  const source = findTool(slug);
  if (!source) notFound();
  const strings = ui[locale];
  const tool = localizeTool(source, locale);
  const { category, guide } = tool;
  const related = localizedRelated(source, locale, 6);
  const everyday = category.slug === "everyday";
  const faqs = faqsFor(locale, everyday);
  const doc = toolDocs[slug];
  const pageUrl = absoluteUrl(localePath(locale, `/${tool.slug}/`));
  const structuredData = [
    {
      "@context": "https://schema.org", "@type": "WebApplication", name: tool.name, alternateName: tool.altName, url: pageUrl,
      applicationCategory: everyday ? "UtilitiesApplication" : "SecurityApplication", operatingSystem: "Any", browserRequirements: "Requires JavaScript", inLanguage: htmlLang[locale],
      isAccessibleForFree: true, featureList: tool.tags, description: tool.description,
      offers: { "@type": "Offer", price: "0", priceCurrency: locale === "en" ? "USD" : "TWD" },
      publisher: { "@type": "Organization", name: "SecTools.tw", url: "https://sectools.tw/" },
    },
    {
      "@context": "https://schema.org", "@type": "HowTo", name: format(strings.howTo, tool.name), inLanguage: htmlLang[locale],
      step: guide.steps.map((step, index) => ({ "@type": "HowToStep", position: index + 1, text: step })),
    },
    {
      "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: strings.breadcrumbHome, item: absoluteUrl(localePath(locale, "/")) },
        { "@type": "ListItem", position: 2, name: category.name, item: absoluteUrl(localePath(locale, `/categories/${category.slug}/`)) },
        { "@type": "ListItem", position: 3, name: tool.name, item: pageUrl },
      ],
    },
  ];

  const inputLimits: Record<string, string> = {
    "flag-checker": locale === "en" ? "UTF-8 · Up to 4096 bytes" : "UTF-8 · 上限 4096 位元組",
    "file-diff": locale === "en" ? "Up to 10 MB per file" : "每個檔案上限 10 MB",
    "recipe-chain": locale === "en" ? "Local processing · Files up to 10 MB · Recipes saved only on request" : "本機運算 · 檔案上限 10 MB · 配方按儲存才保留",
  };

  return (
    <div className={`page-shell tool-page ${everyday ? "daily-page" : ""} ${slug === "recipe-chain" ? "recipe-page" : ""}`}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <SiteHeader compact locale={locale} path={`/${tool.slug}/`} />
      <main id="main">
        <section className="tool-hero">
          <div className="container">
            <nav className="breadcrumbs" aria-label={locale === "en" ? "Breadcrumb" : "麵包屑"}>
              <Link href={localePath(locale, "/")}>{strings.breadcrumbHome}</Link><span aria-hidden="true">/</span>
              <Link href={localePath(locale, `/categories/${category.slug}/`)}>{category.name}</Link><span aria-hidden="true">/</span>
              <strong aria-current="page">{tool.name}</strong>
            </nav>
            <div className="tool-hero__title">
              <span className="tool-hero__icon" aria-hidden="true">{tool.icon}</span>
              <div>
                <span className="section-kicker">{(locale === "en" ? category.name : tool.altName).toUpperCase()}</span>
                <h1>{tool.name}</h1>
                <p>{tool.description}</p>
              </div>
            </div>
            <div className="tool-hero__bar">
              <div className="local-badge"><i className="pulse-dot" /><strong>{strings.localBadge}</strong><span>{strings.localBadgeDetail}</span></div>
              <ToolActions slug={tool.slug} name={tool.name} strings={{ favorite: strings.favorite, favorited: strings.favorited, share: strings.shareLink, copied: strings.copiedLink }} />
            </div>
          </div>
        </section>
        <section className="container workbench-wrap" aria-label={format(strings.workbenchLabel, tool.name)}>
          <div className="workbench-header"><span>WORKBENCH</span><p>{inputLimits[slug] ?? strings.workbenchMeta}</p></div>
          <div className="workbench"><LocaleProvider locale={locale}><HandoffReceiver slug={tool.slug} /><ToolWorkbench slug={tool.slug} /></LocaleProvider></div>
        </section>
        <section className="container tool-docs" aria-label={format(strings.howTo, tool.name)}>
          <nav className="tool-docs__toc" aria-label={strings.onThisPage}>
            <span>{strings.onThisPage}</span>
            <a href="#how-to">{strings.howTo}</a>
            {doc?.example && <a href="#example">{strings.exampleTitle}</a>}
            {doc && <a href="#pitfalls">{strings.pitfallsTitle}</a>}
            <a href="#use-cases">{strings.useCases}</a>
            <a href="#faq">{strings.faqTitle}</a>
          </nav>
          <div className="tool-docs__body">
            <section className="doc-block" id="how-to" aria-labelledby="how-to-title">
              <h2 id="how-to-title">{format(strings.howTo, tool.name)}</h2>
              <p className="doc-lead">{guide.intro}</p>
              <ol className="doc-steps">{guide.steps.map((step, index) => <li key={step}><b aria-hidden="true">{String(index + 1).padStart(2, "0")}</b><p>{step}</p></li>)}</ol>
            </section>
            {doc?.example && (
              <section className="doc-block" id="example" aria-labelledby="example-title">
                <h2 id="example-title">{strings.exampleTitle}</h2>
                <div className="doc-example">
                  <div><span>{strings.exampleInput}</span><pre>{docText(doc.example.input, locale)}</pre></div>
                  <div><span>{strings.exampleOutput}</span><pre>{docText(doc.example.output, locale)}</pre></div>
                </div>
                <p className="doc-note">{doc.example.note[locale]}</p>
              </section>
            )}
            {doc && (
              <section className="doc-block" id="pitfalls" aria-labelledby="pitfalls-title">
                <h2 id="pitfalls-title">{strings.pitfallsTitle}</h2>
                <ul className="doc-pitfalls">{doc.pitfalls[locale].map((item) => <li key={item}>{item}</li>)}</ul>
              </section>
            )}
            <section className="doc-block" id="use-cases" aria-labelledby="use-cases-title">
              <h2 id="use-cases-title">{format(strings.useCases, tool.name)}</h2>
              <ul className="doc-uses">{guide.useCases.map((useCase) => <li key={useCase}>{useCase}</li>)}</ul>
              <p className="search-terms">{strings.relatedTerms}{tool.tags.join(locale === "en" ? ", " : "、")}</p>
            </section>
            <section className="doc-block tool-faq" id="faq" aria-labelledby="faq-title">
              <h2 id="faq-title">{format(strings.faqTitle, tool.name)}</h2>
              {!everyday && <p className="doc-safety"><strong>{strings.securityTitle}</strong>{strings.securityBody}</p>}
              {faqs.map((faq) => <details key={faq.question}><summary>{faq.question}</summary><p>{faq.answer}</p></details>)}
            </section>
          </div>
        </section>
        <div className="tool-more">
        <LearningToolLessons slug={tool.slug} locale={locale} />
        <WorkflowLinks locale={locale} toolSlug={tool.slug} />
        {guidesForTool(tool.slug).length > 0 && (
          <section className="container related-tools tool-guides-links" aria-labelledby="tool-guides">
            <div className="section-heading"><div><h2 id="tool-guides">{strings.guidesForTool}</h2></div></div>
            <div className="related-grid">
              {guidesForTool(tool.slug).map((item) => (
                <Link key={item.slug} href={localePath(locale, `/guides/${item.slug}/`)}>
                  <span aria-hidden="true">{item.icon}</span>
                  <div><strong>{item[locale].title}</strong></div>
                  <b aria-hidden="true">→</b>
                </Link>
              ))}
            </div>
          </section>
        )}
        {recipesForTool(tool.slug).length > 0 && (
          <section className="container related-tools tool-recipe-links" aria-labelledby="tool-recipes">
            <div className="section-heading"><div><h2 id="tool-recipes">{locale === "en" ? "Worked recipes" : "相關範例配方"}</h2></div></div>
            <div className="related-grid">
              {recipesForTool(tool.slug).map((item) => (
                <Link key={item.slug} href={localePath(locale, `/recipes/${item.slug}/`)}>
                  <span aria-hidden="true">⛓</span>
                  <div><strong>{item[locale].title}</strong><small>{item[locale].description}</small></div>
                  <b aria-hidden="true">→</b>
                </Link>
              ))}
            </div>
          </section>
        )}
        <section className="container related-tools" aria-labelledby="related-title">
          <div className="section-heading">
            <div><h2 id="related-title">{strings.relatedTitle}</h2></div>
            <Link className="text-link" href={localePath(locale, `/categories/${category.slug}/`)}>{format(strings.viewCategory, category.name)}</Link>
          </div>
          <div className="related-grid">
            {related.map((item) => (
              <Link key={item.slug} href={localePath(locale, `/${item.slug}/`)}>
                <span aria-hidden="true">{item.icon}</span>
                <div><strong>{item.name}</strong><small>{locale === "en" ? item.category.name : item.altName}</small></div>
                <b aria-hidden="true">→</b>
              </Link>
            ))}
          </div>
        </section>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
