import type { Metadata } from "next";
import Link from "next/link";
import { HomeClient } from "@/components/home-client";
import { WorkflowLinks } from "@/components/workflow-links";
import { LearningTeaser } from "@/components/pages/learning-page";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { localizedCategories, localizedTools } from "@/lib/content";
import { htmlLang, languageAlternates, localePath, ogLocale, type Locale } from "@/lib/i18n";
import { toSummary } from "@/lib/search";
import { absoluteUrl, jsonLd, siteName } from "@/lib/site";
import { guides } from "@/lib/guides";
import { toolCatalog } from "@/lib/tool-catalog";

const count = toolCatalog.length;

const copy = {
  zh: {
    title: `${siteName}｜解碼、分析與 CTF 練習`,
    description: `${count} 個瀏覽器工具，處理編碼、密碼學、網路與檔案分析；另有 CTF 練習、配方工作區和日常計時工具。免費使用，工具輸入不會上傳。`,
    shareTitle: `${siteName}｜${count} 個免費線上資安工具`,
    shareDescription: "解碼、分析、CTF 練習，還有計時與抽籤。工具在瀏覽器執行。",
    siteDescription: "免費線上資安工具箱，所有運算都在瀏覽器本機完成，資料不會上傳。",
    listName: `${siteName}：線上資安工具清單`,
    faqTitle: "常見問題",
    faqs: [
      ["要付費或註冊嗎？", `不用付費，也不需要帳號。檔案大小與執行時間的限制依工具而異。`],
      ["貼上的 JWT、密碼或日誌會被上傳嗎？", "工具運算在瀏覽器完成，工具程式碼不會上傳輸入內容。正式網域另有託管服務注入的廣告與分析腳本，詳見「關於與資料處理」。"],
      ["可以離線或在內網使用嗎？", "先載入工具並執行一次，讓需要的運算資源完成載入，再斷網使用。若要長期離線或在內網使用，可從 GitHub 取得原始碼，建置並部署完整的靜態檔案。"],
      ["結果可以直接寫進正式報告嗎？", "建議當作初步分析與交叉比對使用。重要事件請保留原始證據，並以正式的驗證或鑑識流程確認。"],
    ],
    keywords: ["資安工具", "線上資安工具", "CTF 工具", "JWT 解碼", "雜湊產生器", "CIDR 計算", "CVSS 計算", "RSA 解密", "隱寫術", "cybersecurity tools"],
  },
  en: {
    title: `SecTools Security Toolkit | Decoding, Analysis & CTF Practice`,
    description: `${count} browser tools for encoding, cryptography, network and file analysis, plus CTF exercises, a recipe workspace and everyday timers. Free to use; tool inputs are not uploaded.`,
    shareTitle: `SecTools | ${count} free online security tools`,
    shareDescription: "Decode data, inspect files, practice CTFs or set a timer. Tools run in your browser.",
    siteDescription: "A free online security toolkit where every tool runs locally in your browser.",
    listName: "SecTools: online security tools",
    faqTitle: "FAQ",
    faqs: [
      ["Is it free? Do I need an account?", `No payment or account is required. File size and execution limits vary by tool.`],
      ["Are the JWTs, passwords or logs I paste uploaded?", "Tool calculations run locally and the tool code does not upload your input. The hosted domain also loads advertising and analytics through its hosting configuration; see About & data handling."],
      ["Can I use it offline or on an internal network?", "Load a tool and run it once before disconnecting so its execution resources are available. For a disconnected or internal network, build the source from GitHub and serve all static files locally."],
      ["Can I put the results straight into a formal report?", "Use them for triage and cross-checking. For important incidents, keep the original evidence and confirm with your formal verification or forensic process."],
    ],
    keywords: ["security tools", "online security tools", "CTF tools", "JWT decoder", "hash generator", "CIDR calculator", "CVSS calculator", "RSA CTF solver", "steganography tool", "CyberChef alternative"],
  },
} as const;

export function homeMetadata(locale: Locale): Metadata {
  const text = copy[locale];
  const url = localePath(locale, "/");
  const image = locale === "en" ? "/og-en.jpg" : "/og.jpg";
  return {
    title: { absolute: text.title },
    description: text.description,
    keywords: [...text.keywords],
    alternates: { canonical: url, languages: languageAlternates("/") },
    openGraph: { type: "website", locale: ogLocale[locale], siteName: locale === "en" ? "SecTools Security Toolkit" : siteName, title: text.shareTitle, description: text.shareDescription, url, images: [{ url: image, width: 1200, height: 630, alt: text.shareTitle }] },
    twitter: { card: "summary_large_image", title: text.shareTitle, description: text.shareDescription, images: [image] },
  };
}

export function HomePage({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const tools = localizedTools(locale);
  const categories = localizedCategories(locale);
  const home = absoluteUrl(localePath(locale, "/"));
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      "@id": `${home}#website`,
      name: locale === "en" ? "SecTools Security Toolkit" : siteName,
      // Keep this site's names distinct from the parent site sectools.tw, so search engines don't merge the two.
      alternateName: locale === "en" ? ["SecTools Online Security Tools", "SecTools 資安工具箱"] : ["資安工具箱", "SecTools 線上資安工具箱", "SecTools Security Toolkit"],
      url: home,
      inLanguage: htmlLang[locale],
      description: text.siteDescription,
      publisher: { "@id": "https://sectools.tw/#organization" },
      potentialAction: { "@type": "SearchAction", target: { "@type": "EntryPoint", urlTemplate: `${home}?q={search_term_string}` }, "query-input": "required name=search_term_string" },
    },
    { "@context": "https://schema.org", "@type": "Organization", "@id": "https://sectools.tw/#organization", name: "SecTools.tw", url: "https://sectools.tw/", logo: absoluteUrl("/icon-512.png"), sameAs: ["https://github.com/stwater20/sectools"] },
    {
      "@context": "https://schema.org", "@type": "ItemList", name: text.listName, numberOfItems: tools.length,
      itemListElement: tools.map((tool, index) => ({ "@type": "ListItem", position: index + 1, name: tool.name, url: absoluteUrl(localePath(locale, `/${tool.slug}/`)) })),
    },
    { "@context": "https://schema.org", "@type": "FAQPage", inLanguage: htmlLang[locale], mainEntity: text.faqs.map(([question, answer]) => ({ "@type": "Question", name: question, acceptedAnswer: { "@type": "Answer", text: answer } })) },
  ];

  return (
    <div className="page-shell home-page">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structuredData) }} />
      <SiteHeader locale={locale} path="/" />
      <main id="main">
        <HomeClient tools={tools.map(toSummary)} categories={categories.map(({ name, slug }) => ({ name, slug }))} locale={locale}>
          <LearningTeaser locale={locale} />
          <WorkflowLinks locale={locale} />
        </HomeClient>

        <div className="container home-reference">
          <section id="categories" aria-labelledby="categories-title">
            <h2 id="categories-title">{locale === "zh" ? "分類索引" : "Categories"}</h2>
            <div className="home-category-index">{categories.map((category) => <Link key={category.slug} href={localePath(locale, `/categories/${category.slug}/`)}><span>{category.name}</span><span>{tools.filter((tool) => tool.category.slug === category.slug).length}</span></Link>)}</div>
          </section>
          <section aria-labelledby="home-guides-title">
            <h2 id="home-guides-title">{locale === "zh" ? "教學文章" : "Guides"}</h2>
            <ul className="home-guide-list">{guides.slice(0, 4).map((guide) => <li key={guide.slug}><Link href={localePath(locale, `/guides/${guide.slug}/`)}>{guide[locale].title}</Link></li>)}</ul>
            <Link className="text-link" href={localePath(locale, "/guides/")}>{locale === "zh" ? "所有文章" : "All guides"}</Link>
          </section>
        </div>

        <section className="container home-faq" aria-labelledby="home-faq-title">
          <div className="home-directory-heading">
            <h2 id="home-faq-title">{text.faqTitle}</h2>
          </div>
          <div className="home-faq__list">
            {text.faqs.map(([question, answer]) => (
              <details key={question}><summary>{question}</summary><p>{answer}</p></details>
            ))}
          </div>
        </section>

      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
