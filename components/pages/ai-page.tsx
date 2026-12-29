import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { CodeBlock } from "@/components/code-block";
import { languageAlternates, localePath, type Locale } from "@/lib/i18n";
import { absoluteUrl, jsonLd } from "@/lib/site";
import { toolCatalog } from "@/lib/tool-catalog";
import { ui } from "@/lib/ui";

const path = "/ai/";
const base = process.env.BASE_PATH ?? "";
const zip = "/skills/sectools-check.zip";
const file = "/skills/sectools-check/SKILL.md";
const copy = {
  zh: {
    heading: "用 AI 核對 CTF 結果",
    description: "用 SecTools 的離線 Skill 檢查 Flag 格式、比對兩份檔案。你可以先看過 JSON 摘要，再決定要讓 AI 讀到哪些資訊。",
    download: "下載 Skill ZIP", read: "閱讀 SKILL.md", directory: "工具目錄 JSON",
    run: "在自己的電腦執行",
    install: "解壓縮後，把整個 sectools-check 資料夾匯入支援 Agent Skills 的工具。也可以在該資料夾開啟終端機，用 Node.js 22 以上版本執行。兩個指令都不需要連網或安裝套件。",
    flag: "檢查 Flag 格式", diff: "比對兩份檔案",
    format: "將候選答案存成 UTF-8 文字檔，把 flag 換成題目要求的前綴。在 macOS 或 Linux 下執行下方指令。若檔案多了一個結尾換行，報告會指出它的位置。格式符合仍須由比賽平台判定答案。",
    compare: "每份檔案上限 10 MB。假設 A 是 ABCD，B 是 AXCDE，報告會指出位移 1 和 4 有差異。位置從 0 起算，區段包含起點、不含終點。",
    use: "只分享你選擇的資料",
    privacy: "摘要包含長度、字元種類或差異位置，省略原文、檔名和檔案內容。若模型在雲端執行，請先在本機產生摘要。主辦方禁止 AI 時請遵守賽規。正式站另有廣告與分析腳本，敏感資料請使用離線版。",
    example: "範例提問", question: "這是檔案差異摘要。請分開列出確定的變化、可能的解釋，以及我還需要核對的資訊。不要猜測原始內容。",
    index: "讓 AI 找到合適的工具", about: "資料處理說明",
    catalog: "個工具的中英文名稱、用途與網址可從 tools.json 讀取。只有標記 localCheck 的工具可以透過此 Skill 執行。網站只提供靜態資源，沒有遠端代算或上傳介面。",
  },
  en: {
    heading: "Check CTF results with AI",
    description: "Use the SecTools offline skill to inspect flag formatting and compare two files. Review the JSON summary before choosing what to share with an AI assistant.",
    download: "Download skill ZIP", read: "Read SKILL.md", directory: "Tool directory JSON",
    run: "Run on your computer",
    install: "Unzip the download and import the entire sectools-check folder into a client that supports Agent Skills. You can also open a terminal in that folder and run the commands with Node.js 22 or newer. No extra packages or network access are required.",
    flag: "Check flag format", diff: "Compare two files",
    format: "Save the candidate as UTF-8 text and replace flag with the required prefix. Use the command below on macOS or Linux. A trailing newline will be reported at its exact offset. Only the event platform can confirm correctness.",
    compare: "Use files up to 10 MB each. Comparing ABCD to AXCDE yields differences at offsets 1 and 4. Positions start at zero. Ranges include the start and exclude the end.",
    use: "Choose what to share",
    privacy: "Reports include lengths, character types or changed offsets. They omit the original text, file names and bytes. Generate the report locally before sharing anything with a cloud agent. Follow event rules on AI use. The hosted site includes advertising and analytics. Use the offline edition for sensitive data.",
    example: "Example prompt", question: "Review this file diff summary. Separate observed changes from possible explanations and tell me what to verify next. Avoid guessing the original contents.",
    index: "Find a tool with AI", about: "Data handling",
    catalog: "tools have bilingual names, descriptions and URLs in tools.json. Entries marked localCheck support local execution through the skill. The website serves static resources only and accepts no uploads or remote computations.",
  },
};

export function aiMetadata(locale: Locale): Metadata {
  const text = copy[locale];
  return {
    title: text.heading + " | SecTools Agent Skill", description: text.description,
    alternates: { canonical: localePath(locale, path), languages: languageAlternates(path), types: { "application/json": absoluteUrl("/tools.json") } },
    openGraph: { title: text.heading, description: text.description, url: localePath(locale, path), images: [locale === "en" ? "/og-en.jpg" : "/og.jpg"] },
  };
}

export function AiPage({ locale }: { locale: Locale }) {
  const t = copy[locale];
  const data = {
    "@context": "https://schema.org", "@type": "SoftwareApplication", name: "sectools-check",
    description: t.description, applicationCategory: "DeveloperApplication", runtimePlatform: "Node.js 22+",
    url: absoluteUrl(localePath(locale, path)), downloadUrl: absoluteUrl(zip), isAccessibleForFree: true,
    operatingSystem: "Windows, macOS, Linux", offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  const labels = { copyLabel: ui[locale].guideCopy, copiedLabel: ui[locale].guideCopied };
  return (
    <div className="page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <SiteHeader compact locale={locale} path={path} />
      <main id="main">
        <section className="container recipes-hero offline-hero">
          <span className="section-kicker">SECTOOLS · AGENT SKILL</span>
          <h1>{t.heading}</h1><p>{t.description}</p>
          <div className="hero__actions">
            <a className="button button--primary" href={base + zip} download>{t.download} ↓</a>
            <a className="button button--ghost" href={base + file}>{t.read}</a>
            <a className="button button--ghost" href={base + "/tools.json"}>{t.directory}</a>
          </div>
        </section>
        <div className="container">
          <article className="guide-article offline-article">
            <section><h2>{t.run}</h2><p>{t.install}</p></section>
            <section><h2><Link href={localePath(locale, "/flag-checker/")}>{t.flag} →</Link></h2>
              <p>{t.format}</p><CodeBlock code="node scripts/run.mjs flag flag < candidate.txt" {...labels} /></section>
            <section><h2><Link href={localePath(locale, "/file-diff/")}>{t.diff} →</Link></h2>
              <p>{t.compare}</p><CodeBlock code="node scripts/run.mjs diff A.bin B.bin" {...labels} /></section>
            <section><h2>{t.use}</h2><p>{t.privacy} <Link href={localePath(locale, "/about/")}>{t.about} →</Link></p>
              <h3>{t.example}</h3><CodeBlock code={t.question} {...labels} /></section>
            <section><h2>{t.index}</h2><p>{toolCatalog.length} {t.catalog}</p>
              <a className="text-link" href={base + "/llms.txt"}>llms.txt ↗</a></section>
          </article>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
