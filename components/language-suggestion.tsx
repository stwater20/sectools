"use client";

import { useEffect, useState } from "react";
import { htmlLang, localePath, preferredLocale, type Locale } from "@/lib/i18n";

const preferenceKey = "sectools-language";

function remember(locale: Locale) {
  try { localStorage.setItem(preferenceKey, locale); } catch { /* Storage is optional. */ }
}

export function LanguageSwitch({ locale, path }: { locale: Locale; path: string }) {
  const other = locale === "zh" ? "en" : "zh";
  return <a className="lang-switch" href={localePath(other, path)} hrefLang={htmlLang[other]} lang={htmlLang[other]} onClick={() => remember(other)} aria-label={other === "en" ? "Switch to English" : "切換至繁體中文"}>{other === "en" ? "English" : "繁中"}</a>;
}

/** Suggest, never redirect: shared URLs and explicit language choices remain usable. */
export function LanguageSuggestion({ locale, path }: { locale: Locale; path: string }) {
  const [target, setTarget] = useState<Locale | null>(null);
  useEffect(() => {
    let saved: string | null = null;
    try { saved = localStorage.getItem(preferenceKey); } catch { /* Fall back to browser preference. */ }
    const preferred = saved === "en" || saved === "zh" ? saved : preferredLocale(navigator.languages);
    const timer = window.setTimeout(() => setTarget(preferred !== locale ? preferred : null), 0);
    return () => window.clearTimeout(timer);
  }, [locale, path]);
  if (!target) return null;
  return (
    <aside className="language-suggestion" aria-label={target === "en" ? "Language suggestion" : "語系建議"} lang={htmlLang[target]}>
      <div className="container">
        <p>{target === "en" ? "This page is also available in English." : "這個頁面也有繁體中文版。"}</p>
        <a href={localePath(target, path)} hrefLang={htmlLang[target]} onClick={() => remember(target)}>{target === "en" ? "Use English" : "切換繁體中文"}</a>
        <button type="button" onClick={() => { remember(locale); setTarget(null); }}>{target === "en" ? "Keep current language" : "保持目前語系"}</button>
      </div>
    </aside>
  );
}
