import Link from "next/link";
import { CommandPalette } from "@/components/command-palette";
import { ThemeToggle } from "@/components/theme-toggle";
import { LanguageSuggestion, LanguageSwitch } from "@/components/language-suggestion";
import { localizedCategories, localizedTools } from "@/lib/content";
import { localePath, type Locale } from "@/lib/i18n";
import { toSummary } from "@/lib/search";
import { format, ui } from "@/lib/ui";

export function Brand({ locale = "zh" }: { locale?: Locale }) {
  const strings = ui[locale];
  return (
    <Link className="brand" href={localePath(locale, "/")} aria-label={strings.homeLabel}>
      <span className="brand-mark" aria-hidden="true">
        <svg viewBox="4 8 56 44"><path className="arch-main" d="M17 39V29c0-8 6-14 14-14s14 6 14 14v10" /><path className="arch-side" d="M9 40V34c0-5 4-9 9-9M55 40v-6c0-5-4-9-9-9" /><path className="arch-base" d="M10 47h44" /></svg>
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
        <div className="site-footer__intro">
          <Brand locale={locale} />
          <p>{format(strings.footerIntro, tools.length)}</p>
          <Link className="site-footer__about" href={localePath(locale, "/about/")}>{strings.footerAbout}</Link>
          <Link className="site-footer__about" href={localePath(locale, "/recipes/")}>{locale === "zh" ? "配方庫與工作區" : "Recipe library & workspace"}</Link>
          <Link className="site-footer__about" href={localePath(locale, "/guides/")}>{strings.guideAll}</Link>
          <Link className="site-footer__about" href={localePath(locale, "/learn/")}>{locale === "zh" ? "CTF 學習路徑" : "CTF learning path"}</Link>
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
          <a href="https://sectools.tw/" rel="noreferrer">{strings.footerMain}</a>
          <a href="https://github.com/stwater20/sectools" rel="noreferrer">{strings.footerSource}</a>
          <a href={localePath("zh", "/")} hrefLang="zh-Hant-TW" lang="zh-Hant-TW">繁體中文</a>
          <a href={localePath("en", "/")} hrefLang="en" lang="en">English</a>
        </p>
      </div>
    </footer>
  );
}
