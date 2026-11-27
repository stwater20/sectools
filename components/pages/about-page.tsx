import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { localizedCategories, localizedTools } from "@/lib/content";
import { languageAlternates, localePath, ogLocale, type Locale } from "@/lib/i18n";
import { siteName } from "@/lib/site";
import { format, ui } from "@/lib/ui";

const copy = {
  zh: {
    title: "關於我們與隱私承諾",
    description: "SecTools 資安工具箱是開放原始碼、完全在瀏覽器本機運算的繁體中文資安工具箱。了解我們如何處理資料、本機儲存哪些設定，以及如何自行驗證。",
    shareDescription: "開放原始碼、完全在瀏覽器本機運算的資安工具箱：本機運算、可自行部署。",
    crumb: "關於與隱私",
    h1: "關於 SecTools 資安工具箱",
    lead: "SecTools 收錄 {0} 個免費工具，涵蓋資安分析、CTF 解題與課堂日常用途。工具在瀏覽器本機執行，不需要帳號，也不會上傳輸入內容。",
    principles: [
      ["工具輸入不離開瀏覽器", "所有雜湊、解碼、解析與計算都使用 JavaScript 與 Web Crypto API 在你的裝置上完成。工具程式碼不會呼叫 fetch、XHR 或 WebSocket，也沒有後端 API。"],
      ["原始碼與正式網域的差異", "本專案原始碼不內建廣告、分析追蹤或第三方字型。正式網域目前由 Cloudflare Zaraz 額外載入 AdSense 與分析腳本；這些設定不在 Git 儲存庫中，須由網站管理者在 Cloudflare 調整。自行部署原始碼不會帶入這些服務。"],
      ["本機只存最少的偏好設定", "收藏與最近使用只記錄工具代號；另儲存深色模式、語系偏好與已完成的 CTF 關卡代號。這些資料存於 localStorage。倒計時另以目前分頁的 sessionStorage 保存標題、時長與計時狀態，供重新整理後恢復；其他日常工具的輸入、結果與提交的 Flag 不持久保存。清除瀏覽器資料即可移除本機紀錄。"],
      ["原始碼公開、可自行部署", "完整原始碼公開於 GitHub，並以靜態檔案部署。你可以稽核每一行程式，也可以建置後放到公司內網，在完全隔離的環境中使用。"],
    ],
    verifyTitle: "不必相信我們，自己驗證",
    verifySteps: ["開啟任一工具頁面，按 F12 打開瀏覽器開發者工具並切換到 Network 面板。", "貼上測試資料並執行工具，確認輸入內容沒有出現在網路請求中。導覽與頁面預載仍可能讀取網站本身的靜態資源。", "或是中斷網路連線後再操作，工具依然可以正常運算。"],
    feedbackA: "發現問題或想要新工具？歡迎到",
    feedbackB: "回報或提出建議。",
    start: "開始使用",
  },
  en: {
    title: "About & Privacy",
    description: "SecTools is an open-source security toolkit that runs entirely in your browser. Learn how we handle data, what is stored locally, and how to verify it yourself.",
    shareDescription: "An open-source security toolkit that runs entirely in your browser: local calculations, self-hostable.",
    crumb: "About & privacy",
    h1: "About SecTools",
    lead: "SecTools offers {0} free tools for security analysis, CTF practice and everyday classroom tasks. Tools run locally in your browser without an account or uploads.",
    principles: [
      ["Your input never leaves the browser", "Every hash, decode, parse and calculation runs on your device with JavaScript and the Web Crypto API. The tools never call fetch, XHR or WebSocket, and there is no backend."],
      ["Source code and hosted services", "The source does not bundle ads, analytics or third-party fonts. The hosted domain currently loads AdSense and analytics through Cloudflare Zaraz. Those settings are managed outside Git by the site administrator. Self-hosting the source does not include these services."],
      ["Minimal local preferences", "Local storage keeps favorite and recent tool IDs, theme and language preferences, and completed CTF lesson IDs. The countdown separately keeps its title, duration and timer state in this tab’s sessionStorage for reload recovery. Other everyday tool inputs, results and submitted flags are not persisted. Clearing browser data removes local records."],
      ["Open source and self-hostable", "The full source is on GitHub and deploys as static files. Audit every line, or build it and host it on an air-gapped internal network."],
    ],
    verifyTitle: "Don't trust us — verify it",
    verifySteps: ["Open any tool page, press F12 and switch to the Network panel.", "Paste test data and run the tool. Check that requests do not contain your input. Navigation and prefetching may still load the site’s static assets.", "Or go offline and keep using the tool — it still works."],
    feedbackA: "Found a bug or want a new tool? Open an issue on",
    feedbackB: ".",
    start: "Get started",
  },
} as const;

export function aboutMetadata(locale: Locale): Metadata {
  const text = copy[locale];
  const brand = locale === "en" ? "SecTools Security Toolkit" : siteName;
  const image = locale === "en" ? "/og-en.jpg" : "/og.jpg";
  return {
    title: text.title,
    description: text.description,
    alternates: { canonical: localePath(locale, "/about/"), languages: languageAlternates("/about/") },
    openGraph: { type: "website", locale: ogLocale[locale], siteName: brand, title: `${text.title}｜${brand}`, description: text.shareDescription, url: localePath(locale, "/about/"), images: [{ url: image, width: 1200, height: 630, alt: brand }] },
  };
}

export function AboutPage({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const strings = ui[locale];
  const tools = localizedTools(locale);
  return (
    <div className="page-shell">
      <SiteHeader compact locale={locale} path="/about/" />
      <main id="main">
        <section className="tool-hero category-hero">
          <div className="container">
            <nav className="breadcrumbs" aria-label={locale === "en" ? "Breadcrumb" : "麵包屑"}>
              <Link href={localePath(locale, "/")}>{strings.breadcrumbHome}</Link><span aria-hidden="true">/</span><strong aria-current="page">{text.crumb}</strong>
            </nav>
            <span className="section-kicker">ABOUT · PRIVACY</span>
            <h1>{text.h1}</h1>
            <p className="category-hero__lead">{format(text.lead, tools.length)}</p>
          </div>
        </section>
        <section className="container about-grid">
          {text.principles.map(([title, body], index) => (
            <article key={title}><span>{String(index + 1).padStart(2, "0")}</span><h2>{title}</h2><p>{body}</p></article>
          ))}
        </section>
        <section className="container about-verify">
          <div><span className="section-kicker">VERIFY IT YOURSELF</span><h2>{text.verifyTitle}</h2></div>
          <ol>{text.verifySteps.map((step) => <li key={step}>{step}</li>)}</ol>
          <p>{text.feedbackA} <a className="text-link" href="https://github.com/stwater20/sectools" rel="noreferrer">GitHub</a>{text.feedbackB}</p>
        </section>
        <section className="container related-tools" aria-labelledby="about-categories">
          <div className="section-heading"><div><span className="section-kicker">START HERE</span><h2 id="about-categories">{text.start}</h2></div></div>
          <div className="related-grid">
            {localizedCategories(locale).map((item) => {
              const count = tools.filter((tool) => tool.category.slug === item.slug).length;
              return (
                <Link key={item.slug} href={localePath(locale, `/categories/${item.slug}/`)}>
                  <span aria-hidden="true">{count}</span>
                  <div><strong>{item.name}</strong><small>{format(strings.toolsCount, count)}</small></div>
                  <b aria-hidden="true">→</b>
                </Link>
              );
            })}
          </div>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
