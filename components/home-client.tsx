"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { markRecent, toggleFavorite, useFavorites, useRecent } from "@/lib/local-prefs";
import { localePath, type Locale } from "@/lib/i18n";
import { searchTools, type ToolSummary } from "@/lib/search";
import { SmartPaste } from "@/components/smart-paste";
import { detectInput, noPrefill } from "@/lib/detect";
import { setHandoff } from "@/lib/handoff";

const allLabel = "__all";
const favoritesLabel = "__favorites";

const homeStrings = {
  zh: {
    quickSearches: ["JWT", "Base64", "RSA", "隱寫", "CIDR", "倒計時", "抽籤"],
    popular: "常用搜尋", unfavorite: "從收藏移除 {0}", addFavorite: "收藏 {0}",
    heading: "資安工具箱", description: "資安分析、編碼轉換，以及課堂與日常小工具。",
    summary: "{0} 個工具", privacy: "瀏覽器本機處理",
    openWith: "用{0}開啟", searchLabel: "搜尋資安工具", searchPlaceholder: "工具名稱或用途，例如 JWT、雜湊、CIDR",
    toolsTitle: "工具目錄", toolsHintA: "按", toolsHintB: "搜尋，☆ 收藏常用工具。",
    filterLabel: "工具分類篩選", all: "全部", favorites: "★ 收藏", recent: "最近使用", count: "個工具", matching: "符合「{0}」", clear: "清除篩選 ×",
    noFavoritesTitle: "還沒有收藏的工具", noResultsTitle: "沒有找到相符工具",
    noFavoritesBody: "在工具卡片上按 ☆，常用的工具就會集中在這裡。收藏只存在你的瀏覽器。", noResultsBody: "換個說法試試，例如英文名稱「jwt」、「hash」、「pcap」，或清除篩選。", showAll: "查看全部工具",
  },
  en: {
    quickSearches: ["JWT", "Base64", "RSA", "Steganography", "CIDR", "Timer", "Dice"],
    popular: "Quick search", unfavorite: "Remove {0} from favorites", addFavorite: "Add {0} to favorites",
    heading: "Security toolkit", description: "Security, encoding, classroom and everyday tools.",
    summary: "{0} tools", privacy: "Processed in your browser",
    openWith: "Open in {0}", searchLabel: "Search security tools", searchPlaceholder: "Search by name or task: JWT, hash, CIDR",
    toolsTitle: "Tool directory", toolsHintA: "Press", toolsHintB: "to search. Star tools to save them.",
    filterLabel: "Filter by category", all: "All", favorites: "★ Favorites", recent: "Recent", count: "tools", matching: "matching “{0}”", clear: "Clear filters ×",
    noFavoritesTitle: "No favorites yet", noResultsTitle: "No matching tools",
    noFavoritesBody: "Tap ☆ on a tool card to collect your go-to tools here. Favorites stay in your browser.", noResultsBody: "Try another term, such as “jwt”, “hash” or “pcap”, or clear the filters.", showAll: "Show all tools",
  },
};
type HomeStrings = (typeof homeStrings)["zh"];
const fill = (template: string, value: string | number) => template.replace("{0}", String(value));

function ToolCard({ tool, favorite, locale, strings }: { tool: ToolSummary; favorite: boolean; locale: Locale; strings: HomeStrings }) {
  return (
    <article className="tool-card">
      <span className="tool-card__icon" aria-hidden="true">{tool.icon}</span>
      <div className="tool-card__body">
        <div className="tool-card__meta">
          <span>{tool.category}</span>
        </div>
        <h3><Link href={localePath(locale, `/${tool.slug}/`)} onClick={() => markRecent(tool.slug)}>{tool.name}</Link></h3>
        {locale === "zh" && <small className="tool-card__en">{tool.englishName}</small>}
        <p>{tool.description}</p>
      </div>
      <button
        className={`favorite-button ${favorite ? "is-active" : ""}`}
        type="button"
        aria-label={fill(favorite ? strings.unfavorite : strings.addFavorite, tool.name)}
        aria-pressed={favorite}
        onClick={() => toggleFavorite(tool.slug)}
      >
        {favorite ? "★" : "☆"}
      </button>
    </article>
  );
}

export function HomeClient({ tools, categories, locale, children }: { tools: ToolSummary[]; categories: Array<{ name: string; slug: string }>; locale: Locale; children?: React.ReactNode }) {
  const strings = homeStrings[locale];
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(allLabel);
  const favorites = useFavorites();
  const recent = useRecent();
  const searchRef = useRef<HTMLInputElement>(null);
  const libraryRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialQuery = params.get("q") ?? "";
    const initialCategory = categories.find((item) => item.slug === params.get("category"))?.name;
    if (initialQuery || initialCategory) {
      queueMicrotask(() => {
        setQuery(initialQuery);
        if (initialCategory) setCategory(initialCategory);
        libraryRef.current?.scrollIntoView({ block: "start" });
      });
    }
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (event.key === "/" && !target?.closest("input, textarea, select, [contenteditable='true']")) {
        event.preventDefault();
        searchRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [categories]);

  useEffect(() => {
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    const slug = categories.find((item) => item.name === category)?.slug;
    if (slug) params.set("category", slug);
    const search = params.toString();
    const next = `${window.location.pathname}${search ? `?${search}` : ""}${window.location.hash}`;
    if (next !== `${window.location.pathname}${window.location.search}${window.location.hash}`) window.history.replaceState(window.history.state, "", next);
  }, [query, category, categories]);

  const counts = useMemo(() => {
    const map = new Map<string, number>([[allLabel, tools.length], [favoritesLabel, favorites.length]]);
    for (const tool of tools) map.set(tool.category, (map.get(tool.category) ?? 0) + 1);
    return map;
  }, [tools, favorites]);

  const visibleTools = useMemo(() => {
    const inCategory = tools.filter((tool) => category === allLabel || (category === favoritesLabel ? favorites.includes(tool.slug) : tool.category === category));
    return searchTools(inCategory, query);
  }, [tools, query, category, favorites]);

  // People often paste data into the search box; when it isn't a tool name, offer the tool that fits the data.
  const router = useRouter();
  const detected = useMemo(() => {
    if (query.trim().length < 6 || visibleTools.length > 0) return null;
    const [best] = detectInput(query, 1);
    return best && best.score >= 85 ? best : null;
  }, [query, visibleTools.length]);
  function openDetected() {
    if (!detected) return;
    if (!noPrefill.has(detected.slug)) setHandoff({ slug: detected.slug, text: query.trim(), action: detected.action });
    markRecent(detected.slug);
    router.push(localePath(locale, `/${detected.slug}/`));
  }

  const recentTools = recent.map((slug) => tools.find((tool) => tool.slug === slug)).filter((tool): tool is ToolSummary => Boolean(tool)).slice(0, 4);

  function runQuickSearch(value: string) {
    setQuery(value);
    setCategory(allLabel);
    libraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function onSearchKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") setQuery("");
    if (event.key === "Enter" && detected) { event.preventDefault(); openDetected(); return; }
    if (event.key === "Enter" && visibleTools.length > 0 && query.trim()) {
      libraryRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }

  return (
    <>
      <section className="container home-intro" aria-labelledby="home-title">
        <div className="home-intro__heading">
          <div>
            <span className="home-intro__eyebrow">SECTOOLS / ONLINE TOOLKIT</span>
            <h1 id="home-title">{strings.heading}</h1><p>{strings.description}</p>
            <div className="home-intro__meta"><span>{fill(strings.summary, tools.length)}</span><span>{strings.privacy}</span></div>
          </div>
          <div className="home-shortcuts">
            <Link className="home-shortcut" href={localePath(locale, "/countdown-timer/")}>
              <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="27" r="16"/><path d="M24 18v10l6 4M19 5h10M24 5v6M36 12l4 4"/></svg>
              <strong>{locale === "en" ? "Timer" : "全螢幕計時"}</strong><small>{locale === "en" ? "Classroom & focus ↗" : "考試・專注 ↗"}</small>
            </Link>
            <Link className="home-shortcut" href={localePath(locale, "/learn/")}>
              <svg viewBox="0 0 48 48" aria-hidden="true"><rect x="5" y="8" width="38" height="32" rx="8"/><path d="m14 20 6 5-6 5M25 30h9M5 15h38"/></svg>
              <strong>{locale === "en" ? "Learn CTF" : "CTF 練習"}</strong><small>{locale === "en" ? "Learn by solving ↗" : "從第一題開始 ↗"}</small>
            </Link>
          </div>
        </div>
        <div className="home-inputs">
          <div className="home-search-panel">
            <label className="home-input-label" htmlFor="tool-search">{strings.searchLabel}</label>
            <div className="hero-search" role="search">
              <svg className="hero-search__icon" viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" /><path d="m13 13 4 4" /></svg>
              <input
                ref={searchRef}
                id="tool-search"
                type="search"
                placeholder={strings.searchPlaceholder}
                autoComplete="off"
                enterKeyHint="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                onKeyDown={onSearchKeyDown}
              />
              <kbd aria-hidden="true">/</kbd>
            </div>
            {detected && (
              <button type="button" className="search-detected" onClick={openDetected}>
                <span>{detected.reason[locale]}</span>
                <strong>{fill(strings.openWith, tools.find((tool) => tool.slug === detected.slug)?.name ?? detected.slug)} →</strong>
              </button>
            )}
            <div className="quick-searches">
              <span>{strings.popular}</span>
              {strings.quickSearches.map((item) => <button key={item} type="button" onClick={() => runQuickSearch(item)}>{item}</button>)}
            </div>
          </div>

          <div className="home-paste-panel">
            <SmartPaste tools={tools} locale={locale} />
          </div>
        </div>
      </section>

      <div className="container home-directory-layout">
        <section className="tool-library" id="tools" ref={libraryRef} aria-labelledby="tools-title">
          <div className="home-directory-heading">
            <h2 id="tools-title">{strings.toolsTitle}</h2>
            <p>{strings.toolsHintA} <kbd>Ctrl</kbd> + <kbd>K</kbd> {strings.toolsHintB}</p>
          </div>

          <div className="category-tabs" role="group" aria-label={strings.filterLabel}>
            {[allLabel, favoritesLabel, ...categories.map((item) => item.name)].map((item) => (
              <button
                key={item}
                type="button"
                className={category === item ? "is-active" : ""}
                aria-pressed={category === item}
                onClick={() => setCategory(item)}
              >
                {item === favoritesLabel ? strings.favorites : item === allLabel ? strings.all : item}
                <span className="category-tabs__count">{counts.get(item) ?? 0}</span>
              </button>
            ))}
          </div>

          {recentTools.length > 0 && !query && category === allLabel && (
            <div className="recent-strip">
              <span>{strings.recent}</span>
              {recentTools.map((tool) => <Link key={tool.slug} href={localePath(locale, `/${tool.slug}/`)}><b aria-hidden="true">{tool.icon}</b>{tool.name}</Link>)}
            </div>
          )}

          <div className="results-line" aria-live="polite">
            <span><strong>{visibleTools.length}</strong> {strings.count}{query.trim() && <> {fill(strings.matching, query.trim())}</>}</span>
            {(query || category !== allLabel) && <button type="button" onClick={() => { setQuery(""); setCategory(allLabel); }}>{strings.clear}</button>}
          </div>

          {visibleTools.length ? (
            <div className="tool-grid">
              {visibleTools.map((tool) => <ToolCard key={tool.slug} tool={tool} favorite={favorites.includes(tool.slug)} locale={locale} strings={strings} />)}
            </div>
          ) : (
            <div className="empty-state">
              <span aria-hidden="true">⌕</span>
              <h3>{category === favoritesLabel && !query ? strings.noFavoritesTitle : strings.noResultsTitle}</h3>
              <p>{category === favoritesLabel && !query ? strings.noFavoritesBody : strings.noResultsBody}</p>
              <button type="button" onClick={() => { setQuery(""); setCategory(allLabel); }}>{strings.showAll}</button>
            </div>
          )}
        </section>
        <aside className="home-notebook">{children}</aside>
      </div>
    </>
  );
}
