import type { Metadata } from "next";
import Link from "next/link";
import { CodeBlock } from "@/components/code-block";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { htmlLang, languageAlternates, localePath, ogLocale, type Locale } from "@/lib/i18n";
import { absoluteUrl, jsonLd } from "@/lib/site";
import { toolCatalog } from "@/lib/tool-catalog";
import { ui } from "@/lib/ui";

const path = "/offline/";
const zip = "/download/sectools-offline.zip";

const copy = {
  zh: {
    title: "離線版下載：比賽斷網也能用的資安工具箱",
    description: `下載 SecTools 離線版，${toolCatalog.length} 個工具、教學與 CTF 練習在本機執行，適合限制網路的 CTF 現場賽、內網與教室環境。`,
    kicker: "OFFLINE EDITION",
    h1: "離線版：比賽前先下載，斷網也能用",
    lead: `比賽現場常常會限制網路，內網或電腦教室也不一定連得出去。離線版把整個網站打包成一個 ZIP：${toolCatalog.length} 個工具、教學和 CTF 練習都在你自己的電腦上跑，不用連網，也不用安裝。比賽前先下載好，需要時點兩下就能開。`,
    download: "下載 ZIP（約 16 MB）",
    checksum: "SHA-256 校驗碼",
    stepsTitle: "三個步驟啟用",
    steps: [
      ["下載並解壓縮", "比賽前在有網路的地方下載，解壓縮整個資料夾。不要只解壓部分檔案。"],
      ["執行啟動檔", "Windows 雙擊 start-windows.bat；macOS／Linux 在終端機執行 ./start-mac-linux.sh。"],
      ["開始使用", "瀏覽器會開啟 http://localhost:8787/ 。用完關閉視窗或按 Ctrl+C 即可停止。"],
    ],
    commandsTitle: "macOS／Linux 指令",
    commandsBody: "需要 Python 3（macOS 與多數 Linux 已內建）。連接埠被占用時，可以用 PORT 環境變數換一個。",
    commands: "unzip sectools-offline.zip\ncd sectools-offline\n./start-mac-linux.sh\n\n# 換連接埠\nPORT=9000 ./start-mac-linux.sh",
    includedTitle: "包含與不包含",
    included: [
      `全部 ${toolCatalog.length} 個工具、配方工作區與範例配方`,
      "所有教學指南、CTF 工具講解與 CTF 學習路徑",
      "中文與英文兩種語言",
      "不含廣告與分析腳本；工具同樣在瀏覽器內運算，不會上傳輸入",
      "不含社群分享圖片，也不會自動更新",
    ],
    verifyTitle: "確認檔案沒有被竄改",
    verifyBody: "下載後比對 SHA-256，和本頁提供的校驗碼一致才使用。",
    verify: "# Windows\ncertutil -hashfile sectools-offline.zip SHA256\n\n# macOS\nshasum -a 256 sectools-offline.zip\n\n# Linux\nsha256sum sectools-offline.zip",
    notesTitle: "使用前須知",
    notes: [
      "伺服器只在本機 localhost 執行，同一網路的其他電腦無法連線。",
      "請不要直接雙擊 site 資料夾裡的 HTML 檔：以 file:// 開啟時，瀏覽器會擋下工具需要的程式檔。",
      "Windows 可能跳出 SmartScreen 警告，確認是從本站下載後選擇「仍要執行」。",
      "比賽能否使用外部工具依各賽事規則而定，請先確認。",
      "需要新版本時，回到本頁重新下載。",
    ],
    sourceTitle: "從原始碼自行建置",
    sourceBody: "想自己確認內容，或部署到內網伺服器，可以從 GitHub 取得原始碼建置，再用任何靜態網站伺服器提供 out 資料夾。",
    source: "git clone https://github.com/stwater20/sectools.git\ncd sectools\nnpm ci && npm run build\nnpx serve out",
    rules: "閱讀 CTF 比賽規則與賽制",
  },
  en: {
    title: "Offline Edition: A Security Toolkit That Works Without Internet",
    description: `Download the SecTools offline edition: ${toolCatalog.length} tools, guides and CTF practice running locally for onsite CTFs, air-gapped networks and classrooms.`,
    kicker: "OFFLINE EDITION",
    h1: "Offline edition: download now, start it when you need it",
    lead: `Onsite CTF finals often restrict the network, and internal or classroom networks may have no Internet at all. The offline edition packs the whole site into one ZIP: ${toolCatalog.length} tools, guides and CTF practice run on your computer with no connection and nothing to install.`,
    download: "Download ZIP (about 16 MB)",
    checksum: "SHA-256 checksum",
    stepsTitle: "Start it in three steps",
    steps: [
      ["Download and extract", "Download it before the event while you are online, then extract the whole folder."],
      ["Run the launcher", "On Windows, double-click start-windows.bat. On macOS or Linux, run ./start-mac-linux.sh in a terminal."],
      ["Use it", "Your browser opens http://localhost:8787/. Close the window or press Ctrl+C to stop."],
    ],
    commandsTitle: "macOS and Linux commands",
    commandsBody: "Python 3 is required (built into macOS and most Linux distributions). If the port is taken, choose another with the PORT variable.",
    commands: "unzip sectools-offline.zip\ncd sectools-offline\n./start-mac-linux.sh\n\n# use another port\nPORT=9000 ./start-mac-linux.sh",
    includedTitle: "What is included",
    included: [
      `All ${toolCatalog.length} tools, the recipe workspace and example recipes`,
      "Every guide, the CTF tool explainers and the CTF learning path",
      "Both Chinese and English",
      "No ads or analytics; tools still compute in your browser and never upload input",
      "No social share images, and no automatic updates",
    ],
    verifyTitle: "Check the file has not been tampered with",
    verifyBody: "Compare the SHA-256 of your download with the checksum on this page before using it.",
    verify: "# Windows\ncertutil -hashfile sectools-offline.zip SHA256\n\n# macOS\nshasum -a 256 sectools-offline.zip\n\n# Linux\nsha256sum sectools-offline.zip",
    notesTitle: "Before you use it",
    notes: [
      "The server listens on localhost only. Other computers on the network cannot connect.",
      "Do not open the HTML files in the site folder directly: under file:// the browser blocks the scripts the tools need.",
      "Windows SmartScreen may warn you. Confirm you downloaded it from this page, then choose Run anyway.",
      "Whether external tools are allowed depends on each event's rules. Check first.",
      "Return to this page to download a newer version.",
    ],
    sourceTitle: "Build it from source",
    sourceBody: "To inspect the contents yourself or deploy on an internal server, build from the GitHub source and serve the out folder with any static web server.",
    source: "git clone https://github.com/stwater20/sectools.git\ncd sectools\nnpm ci && npm run build\nnpx serve out",
    rules: "Read about CTF rules and formats",
  },
};

export function offlineMetadata(locale: Locale): Metadata {
  const text = copy[locale];
  return {
    title: text.title,
    description: text.description,
    alternates: { canonical: localePath(locale, path), languages: languageAlternates(path) },
    openGraph: { type: "website", locale: ogLocale[locale], title: text.title, description: text.description, url: localePath(locale, path), images: [{ url: locale === "en" ? "/og-en.jpg" : "/og.jpg", width: 1200, height: 630 }] },
  };
}

export function OfflinePage({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const strings = ui[locale];
  const data = {
    "@context": "https://schema.org", "@type": "SoftwareApplication", name: locale === "en" ? "SecTools Offline Edition" : "SecTools 離線版",
    description: text.description, inLanguage: htmlLang[locale], operatingSystem: "Windows, macOS, Linux", applicationCategory: "SecurityApplication",
    downloadUrl: absoluteUrl(zip), url: absoluteUrl(localePath(locale, path)), isAccessibleForFree: true,
    offers: { "@type": "Offer", price: "0", priceCurrency: locale === "en" ? "USD" : "TWD" },
  };
  return (
    <div className="page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <SiteHeader compact locale={locale} path={path} />
      <main id="main">
        <section className="container recipes-hero offline-hero">
          <span className="section-kicker">{text.kicker}</span>
          <h1>{text.h1}</h1>
          <p>{text.lead}</p>
          <div className="hero__actions">
            <a className="button button--primary" href={zip} download>{text.download} ↓</a>
            <a className="button button--ghost" href={`${zip}.sha256`}>{text.checksum}</a>
          </div>
        </section>
        <section className="container offline-steps" aria-labelledby="offline-steps">
          <h2 id="offline-steps">{text.stepsTitle}</h2>
          <ol className="doc-steps">{text.steps.map(([title, body], index) => <li key={title}><b aria-hidden="true">{String(index + 1).padStart(2, "0")}</b><p><strong>{title}</strong><br />{body}</p></li>)}</ol>
        </section>
        <div className="container">
          <article className="guide-article offline-article">
            <section><h2>{text.commandsTitle}</h2><p>{text.commandsBody}</p><CodeBlock code={text.commands} copyLabel={strings.guideCopy} copiedLabel={strings.guideCopied} /></section>
            <section><h2>{text.includedTitle}</h2><ul>{text.included.map((item) => <li key={item}>{item}</li>)}</ul></section>
            <section><h2>{text.verifyTitle}</h2><p>{text.verifyBody}</p><CodeBlock code={text.verify} copyLabel={strings.guideCopy} copiedLabel={strings.guideCopied} /></section>
            <section><h2>{text.notesTitle}</h2><ul>{text.notes.map((item) => <li key={item}>{item}</li>)}</ul></section>
            <section><h2>{text.sourceTitle}</h2><p>{text.sourceBody}</p><CodeBlock code={text.source} copyLabel={strings.guideCopy} copiedLabel={strings.guideCopied} /><Link className="text-link" href={localePath(locale, "/guides/ctf-competition-rules/")}>{text.rules} →</Link></section>
          </article>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
