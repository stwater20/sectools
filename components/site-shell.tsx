import Link from "next/link";
import { CommandPalette } from "@/components/command-palette";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSuggestion, LanguageSwitch } from "@/components/language-suggestion";
import { localizedCategories, localizedTools } from "@/lib/content";
import { localePath, type Locale } from "@/lib/i18n";
import { toSummary } from "@/lib/search";
import { format, ui } from "@/lib/ui";
import { brandPaths } from "@/lib/brand";

export function Brand({ locale = "zh" }: { locale?: Locale }) {
  const strings = ui[locale];
  return (
    <Link className="brand" href={localePath(locale, "/")} aria-label={strings.homeLabel}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 64 64"><path className="brand-mark__blue" d={brandPaths.blue} /><path className="brand-mark__orange" d={brandPaths.orange} /></svg>
      </span>
      <span className="brand-copy">
        <strong>SecTools</strong>
        <small>{strings.brandSub}</small>
      </span>
    </Link>
  );
}

/** `path` is the current page's locale-neutral path (e.g. "/jwt-decoder/"), used for the language switch. */
export function SiteHeader({ compact = false, locale = "zh", path = "/" }: { compact?: boolean; locale?: Locale; path?: string }) {
  const strings = ui[locale];
  const tools = localizedTools(locale).map(toSummary);
  return (
    <>
      <a className="skip-link" href="#main">{strings.skip}</a>
      <header className={`site-header ${compact ? "site-header--compact" : ""}`}>
        <div className="site-header__inner">
          <Brand locale={locale} />
          <nav className="desktop-nav" aria-label={locale === "zh" ? "主要導覽" : "Main"}>
            <Link href={`${localePath(locale, "/")}#tools`}>{strings.navTools}</Link>
            <Link href={localePath(locale, "/recipes/")}>{locale === "zh" ? "配方工作區" : "Recipes"}</Link>
            <Link href={localePath(locale, "/learn/")} className="nav-learning" aria-current={path.startsWith("/learn/") ? "page" : undefined}>{locale === "zh" ? "CTF 學習" : "CTF Learning"}</Link>
            <Link href={localePath(locale, "/categories/everyday/")} aria-current={path === "/categories/everyday/" ? "page" : undefined}>{locale === "zh" ? "日常工具" : "Everyday"}</Link>
            <Link href={localePath(locale, "/guides/")}>{strings.navGuides}</Link>
            <Link href={localePath(locale, "/about/")}>{strings.navAbout}</Link>
          </nav>
          <details className="mobile-nav">
            <summary>{locale === "zh" ? "瀏覽工具與教學" : "Browse tools and guides"}<span aria-hidden="true">⌄</span></summary>
            <nav aria-label={locale === "zh" ? "手機導覽" : "Mobile navigation"}>
              <Link href={localePath(locale, "/")}>{strings.navTools}</Link>
              <Link href={localePath(locale, "/recipe-chain/")}>{locale === "zh" ? "配方工作區" : "Workspace"}</Link>
              <Link href={localePath(locale, "/recipes/")}>{locale === "zh" ? "範例配方" : "Recipe library"}</Link>
              <Link href={localePath(locale, "/learn/")}>{locale === "zh" ? "CTF 學習" : "CTF learning"}</Link>
              <Link href={localePath(locale, "/categories/everyday/")}>{locale === "zh" ? "日常工具" : "Everyday tools"}</Link>
              <Link href={localePath(locale, "/guides/")}>{strings.navGuides}</Link>
              <Link href={localePath(locale, "/offline/")}>{locale === "zh" ? "離線版下載" : "Offline edition"}</Link>
              <Link href={localePath(locale, "/ai/")}>AI Skill</Link>
              <Link href={localePath(locale, "/about/")}>{strings.navAbout}</Link>
            </nav>
          </details>
          <div className="site-header__actions">
            <CommandPalette tools={tools} locale={locale} strings={{ label: strings.searchLabel, short: strings.searchShort, placeholder: strings.searchPlaceholder, recent: strings.searchRecent, empty: strings.searchEmpty, results: strings.searchResults, select: strings.searchSelect, open: strings.searchOpen, close: strings.searchClose, favorited: strings.favorited, openWith: strings.searchOpenWith }} />
            <LanguageSwitch locale={locale} path={path} />
            <ThemeToggle label={strings.themeToggle} />
          </div>
        </div>
      </header>
      <LanguageSuggestion locale={locale} path={path} />
    </>
  );
}

export function SiteFooter({ locale = "zh" }: { locale?: Locale }) {
  const strings = ui[locale];
  const tools = localizedTools(locale);
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <aside className="main-site-promo" aria-label={locale === "zh" ? "SecTools.tw 主站推廣" : "SecTools.tw promotion"}>
          <div className="main-site-promo__copy">
            <span className="main-site-promo__label">{locale === "zh" ? "主站推薦" : "FROM SECTOOLS.TW"}</span>
            <h2>SecTools<span>.tw</span></h2>
            <p>{locale === "zh" ? "資安事件、實作筆記，還有網頁小遊戲。" : "Security stories, practical guides and browser games."}</p>
            <small>{locale === "zh" ? "工具用完了，也來主站逛逛。" : "Visit the main site. Articles are in Traditional Chinese."}</small>
          </div>
          <a className="main-site-promo__link" href="https://sectools.tw/tools?utm_source=tools.sectools.tw&utm_medium=referral&utm_campaign=footer_promo" target="_blank" rel="noopener noreferrer">{locale === "zh" ? "前往主站" : "Visit SecTools.tw"}<span aria-hidden="true">↗</span><span className="sr-only">{locale === "zh" ? "（另開新分頁）" : " (opens in a new tab)"}</span></a>
        </aside>
        <div className="site-footer__intro">
          <Brand locale={locale} />
          <p>{format(strings.footerIntro, tools.length)}</p>
          <Link className="site-footer__about" href={localePath(locale, "/about/")}>{strings.footerAbout}</Link>
          <Link className="site-footer__about" href={localePath(locale, "/recipes/")}>{locale === "zh" ? "配方庫與工作區" : "Recipe library & workspace"}</Link>
          <Link className="site-footer__about" href={localePath(locale, "/guides/")}>{strings.guideAll}</Link>
          <Link className="site-footer__about" href={localePath(locale, "/learn/")}>{locale === "zh" ? "CTF 學習路徑" : "CTF learning path"}</Link>
          <Link className="site-footer__about" href={localePath(locale, "/offline/")}>{locale === "zh" ? "離線版下載" : "Offline edition"}</Link>
          <Link className="site-footer__about" href={localePath(locale, "/ai/")}>AI Skill</Link>
          <a className="st-coffee" href={locale === "en" ? "https://sectools.tw/en/support" : "https://sectools.tw/support"} target="_blank" rel="noopener noreferrer">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 9h14v6a6 6 0 0 1-6 6H9a6 6 0 0 1-6-6ZM17 10h2a3 3 0 0 1 0 6h-2M6 5V3m4 2V2m4 3V3"/></svg>
            <span>{locale === "zh" ? "小額贊助" : "Donate"}</span>
          </a>
        </div>
        <nav className="site-footer__nav" aria-label={strings.footerNav}>
          {localizedCategories(locale).map((category) => (
            <div key={category.slug}>
              <Link className="site-footer__heading" href={localePath(locale, `/categories/${category.slug}/`)}>{category.name}</Link>
              <ul>
                {tools.filter((tool) => tool.category.slug === category.slug).map((tool) => (
                  <li key={tool.slug}><Link href={localePath(locale, `/${tool.slug}/`)}>{tool.name}</Link></li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
        <p className="site-footer__disclaimer">
          <span>{locale === "zh" ? "資安工具僅供學習、CTF 與合法授權的測試；禁止用於未經授權的入侵、竊取資料或其他違法行為。" : "Security tools are for learning, CTFs and authorized testing only. No unauthorized access, data theft or other unlawful use."}</span>
          <a href={`${localePath(locale, "/about/")}#responsible-use`}>{locale === "zh" ? "使用規範與免責聲明" : "Responsible use & disclaimer"} →</a>
        </p>
        <p className="site-footer__legal">
          <span>© {new Date().getFullYear()} SecTools.tw</span>
          <span>{strings.footerLocal}</span>
          <a href="https://sectools.tw/tools" rel="noreferrer">{strings.footerMain}</a>
          <a href="https://github.com/stwater20/sectools" rel="noreferrer">{strings.footerSource}</a>
          <a href={localePath("zh", "/")} hrefLang="zh-Hant-TW" lang="zh-Hant-TW">繁體中文</a>
          <a href={localePath("en", "/")} hrefLang="en" lang="en">English</a>
        </p>
      </div>
    </footer>
  );
}
