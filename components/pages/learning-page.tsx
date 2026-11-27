import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LearningProgress, LessonExercise } from "@/components/learning-client";
import { SiteFooter, SiteHeader } from "@/components/site-shell";
import { localizedTools } from "@/lib/content";
import { htmlLang, languageAlternates, localePath, ogLocale, type Locale } from "@/lib/i18n";
import { lessons } from "@/lib/learning";
import { absoluteUrl, jsonLd } from "@/lib/site";

const copy = {
  zh: {
    name: "CTF 學習", title: "CTF 新手學習路徑：從第一面 Flag 開始", description: "四個可動手操作的 CTF 入門關卡：Base64、Caesar、JWT 與多層編碼。附漸進提示、線上工具、Flag 驗證與解題說明，免安裝、免註冊。",
    lead: "不用先裝一整套環境。從一串文字開始，學會觀察線索、挑選工具、驗證結果，親手解出你的第一面 Flag。",
    start: "開始第一關", minutes: "分鐘", beginner: "入門", route: "你的第一條解題路徑", routeLead: "依序練習，也可以直接挑選感興趣的關卡。所有題目皆為本站原創，工具在瀏覽器本機運作。",
    howTitle: "每一關，都真的動手做", how: ["先讀題目，找出資料的線索。", "把題目帶入工具，觀察與操作。", "回來提交 flag{...}，卡住再看提示。"],
    further: "下一站：挑戰更多真實題目", furtherLead: "完成這條路徑後，可以到 picoCTF 官方入口接續 CyLab Security Academy 的練習。本區是獨立的原創入門教材，並非 picoCTF 官方題解或合作課程。",
    official: "前往 picoCTF 官方入口", officialNote: "官方入口目前指向 CMU CyLab Security Academy；外部平台的帳號與進度另行管理。",
    guide: "閱讀 CTF 新手工具指南", all: "全部關卡", objective: "這一關要學會", challenge: "你的任務", solution: "查看解題說明（包含答案）", takeaway: "帶走這個觀念", next: "下一關", last: "回到學習路徑", tools: "這題會用到", try: "開啟關卡",
  },
  en: {
    name: "CTF Learning", title: "CTF Beginner Learning Path: Capture Your First Flag", description: "Four hands-on CTF lessons: Base64, Caesar, JWT and layered encoding. Includes hints, browser tools, flag checks and walkthroughs. No install or account.",
    lead: "Start with a string, not a full lab setup. Learn to spot clues, choose a tool and check your results as you capture your first flag.",
    start: "Start the first lesson", minutes: "min", beginner: "Beginner", route: "Your first challenge path", routeLead: "Work through the lessons in order or choose a topic. Every challenge is original to SecTools, with tools that run locally in your browser.",
    howTitle: "Learn by solving, one step at a time", how: ["Read the challenge and look for clues in the data.", "Load the challenge into a tool, inspect it and experiment.", "Return to submit flag{...}. Reveal hints if you get stuck."],
    further: "Next stop: more challenges", furtherLead: "After this path, use the official picoCTF entry point to continue with CyLab Security Academy. These are independent, original introductory lessons, not official picoCTF solutions or an affiliated course.",
    official: "Visit the official picoCTF entry point", officialNote: "The official entry point now directs to CMU's CyLab Security Academy. Accounts and progress on the external platform are separate.",
    guide: "Read the CTF beginner toolkit guide", all: "All lessons", objective: "What you will learn", challenge: "Your challenge", solution: "Reveal the walkthrough (contains the answer)", takeaway: "The idea to remember", next: "Next lesson", last: "Back to the learning path", tools: "Tools for this lesson", try: "Open lesson",
  },
};

export function learningMetadata(locale: Locale, slug?: string): Metadata {
  const lesson = slug ? lessons.find((item) => item.slug === slug) : undefined;
  if (slug && !lesson) return {};
  const text = lesson?.[locale] ?? copy[locale];
  const path = slug ? `/learn/${slug}/` : "/learn/";
  const image = locale === "en" ? "/og-en.jpg" : "/og.jpg";
  return {
    title: text.title, description: text.description,
    alternates: { canonical: localePath(locale, path), languages: languageAlternates(path) },
    openGraph: { type: "website", title: text.title, description: text.description, locale: ogLocale[locale], url: localePath(locale, path), images: [{ url: image, width: 1200, height: 630, alt: "SecTools CTF" }] },
    twitter: { card: "summary_large_image", title: text.title, description: text.description, images: [image] },
  };
}

export function LearningTeaser({ locale }: { locale: Locale }) {
  return (
    <section className="container learning-teaser" aria-labelledby="learning-teaser-title">
      <div><span className="learning-teaser__label">{locale === "zh" ? "練習區" : "PRACTICE"}</span><h2 id="learning-teaser-title">{locale === "zh" ? "CTF 入門練習" : "CTF basics"}</h2><p>{locale === "zh" ? "用本站工具練習解題，附提示與解說。" : "Practice with these tools. Hints and walkthroughs included."}</p></div>
      <ol className="home-lesson-list">{lessons.map((lesson, index) => <li key={lesson.slug}><Link href={localePath(locale, `/learn/${lesson.slug}/`)}><span>{String(index + 1).padStart(2, "0")}</span><strong>{({ "first-base64-flag": "Base64", "caesar-rotation": "Caesar / ROT13", "read-jwt-claims": "JWT Claims", "layered-encoding": "URL + Base64" } as Record<string, string>)[lesson.slug] ?? lesson[locale].title}</strong><small>{lesson.minutes} {locale === "zh" ? "分鐘" : "min"}</small></Link></li>)}</ol>
      <Link className="text-link" href={localePath(locale, "/learn/")}>{locale === "zh" ? "查看學習進度" : "View learning progress"}</Link>
    </section>
  );
}

export function LearningToolLessons({ slug, locale }: { slug: string; locale: Locale }) {
  const related = lessons.filter((lesson) => lesson.tools.includes(slug));
  if (!related.length) return null;
  return (
    <section className="container workflow-discovery" aria-labelledby="practice-with-tool">
      <div className="section-heading"><div><span className="section-kicker">LEARN BY DOING</span><h2 id="practice-with-tool">{locale === "zh" ? "用這個工具解一題 CTF" : "Solve a CTF challenge with this tool"}</h2></div></div>
      <div className="related-grid">{related.map((lesson) => <Link key={lesson.slug} href={localePath(locale, `/learn/${lesson.slug}/`)}><span aria-hidden="true">CTF</span><div><strong>{lesson[locale].title}</strong><small>{lesson.minutes} {copy[locale].minutes} · {copy[locale].beginner}</small></div></Link>)}</div>
    </section>
  );
}

export function LearningPage({ locale }: { locale: Locale }) {
  const text = copy[locale];
  const tools = localizedTools(locale);
  const data = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: text.title, description: text.description,
    url: absoluteUrl(localePath(locale, "/learn/")), inLanguage: htmlLang[locale],
    mainEntity: { "@type": "ItemList", numberOfItems: lessons.length, itemListElement: lessons.map((lesson, index) => ({ "@type": "ListItem", position: index + 1, name: lesson[locale].title, url: absoluteUrl(localePath(locale, `/learn/${lesson.slug}/`)) })) },
  };
  return (
    <div className="page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <SiteHeader locale={locale} path="/learn/" />
      <main id="main">
        <section className="learning-hero container">
          <div><span className="section-kicker">CTF LEARNING LAB</span><h1>{text.title}</h1><p>{text.lead}</p><div className="learning-meta"><span>{lessons.length} {locale === "zh" ? "個關卡" : "lessons"}</span><span>~{lessons.reduce((sum, lesson) => sum + lesson.minutes, 0)} {text.minutes}</span><span>{text.beginner}</span></div><Link className="button button--primary" href={localePath(locale, `/learn/${lessons[0].slug}/`)}>{text.start}</Link></div>
          <LearningProgress locale={locale} items={lessons.map((lesson) => ({ slug: lesson.slug, title: lesson[locale].title }))} />
        </section>
        <section className="container learning-how" aria-labelledby="learning-how-title"><h2 id="learning-how-title">{text.howTitle}</h2><ol>{text.how.map((step) => <li key={step}>{step}</li>)}</ol></section>
        <section className="container learning-path" aria-labelledby="learning-path-title">
          <div className="section-heading"><div><span className="section-kicker">BEGINNER PATH</span><h2 id="learning-path-title">{text.route}</h2><p>{text.routeLead}</p></div></div>
          <ol className="lesson-list">
            {lessons.map((lesson) => <li key={lesson.slug}><div className="lesson-list__body"><span className="section-kicker">{lesson.category} · {lesson.minutes} {text.minutes}</span><h3><Link href={localePath(locale, `/learn/${lesson.slug}/`)}>{lesson[locale].title}</Link></h3><p>{lesson[locale].description}</p><div className="lesson-tool-links"><span>{text.tools}</span>{lesson.tools.map((slug) => <Link key={slug} href={localePath(locale, `/${slug}/`)}>{tools.find((tool) => tool.slug === slug)!.name}</Link>)}</div></div><Link className="button button--ghost" href={localePath(locale, `/learn/${lesson.slug}/`)} aria-label={`${text.try}: ${lesson[locale].title}`}>{text.try}</Link></li>)}
          </ol>
        </section>
        <section className="container learning-further" id="practice"><h2>{text.further}</h2><p>{text.furtherLead}</p><div className="hero__actions"><a className="button button--primary" href="https://picoctf.org/" rel="noreferrer">{text.official}</a><Link className="button button--ghost" href={localePath(locale, "/guides/ctf-beginner-toolkit/")}>{text.guide}</Link></div><p className="lesson-note">{text.officialNote}</p></section>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}

export function LessonPage({ slug, locale }: { slug: string; locale: Locale }) {
  const index = lessons.findIndex((item) => item.slug === slug);
  if (index < 0) notFound();
  const lesson = lessons[index];
  const next = lessons[index + 1];
  const text = copy[locale];
  const content = lesson[locale];
  const tools = localizedTools(locale);
  const path = `/learn/${slug}/`;
  const data = [
    { "@context": "https://schema.org", "@type": "LearningResource", name: content.title, description: content.description, learningResourceType: "Practice exercise", educationalLevel: "Beginner", teaches: content.objective, isAccessibleForFree: true, inLanguage: htmlLang[locale], dateModified: lesson.updated, url: absoluteUrl(localePath(locale, path)) },
    { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "SecTools", item: absoluteUrl(localePath(locale, "/")) }, { "@type": "ListItem", position: 2, name: text.name, item: absoluteUrl(localePath(locale, "/learn/")) }, { "@type": "ListItem", position: 3, name: content.title, item: absoluteUrl(localePath(locale, path)) }] },
  ];
  return (
    <div className="page-shell">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <SiteHeader compact locale={locale} path={path} />
      <main id="main" className="container lesson-page">
        <nav className="breadcrumbs" aria-label={locale === "zh" ? "麵包屑" : "Breadcrumb"}><Link href={localePath(locale, "/learn/")}>{text.name}</Link><span aria-hidden="true">/</span><strong aria-current="page">{index + 1} / {lessons.length}</strong></nav>
        <header className="lesson-heading"><span className="section-kicker">{lesson.category} · {lesson.minutes} {text.minutes} · {text.beginner}</span><h1>{content.title}</h1><p>{content.description}</p></header>
        <div className="lesson-objective"><strong>{text.objective}</strong><p>{content.objective}</p></div>
        <section className="lesson-prompt"><h2>{text.challenge}</h2><p>{content.prompt}</p></section>
        <LessonExercise key={lesson.slug} slug={lesson.slug} locale={locale} input={lesson.input} flag={lesson.flag} hints={content.hints} tools={lesson.tools.map((toolSlug) => ({ slug: toolSlug, name: tools.find((tool) => tool.slug === toolSlug)!.name }))} next={next ? { slug: next.slug, title: next[locale].title } : undefined} />
        <details className="lesson-solution"><summary>{text.solution}</summary><ol>{content.solution.map((step) => <li key={step}>{step}</li>)}</ol><h3>{text.takeaway}</h3><p>{content.takeaway}</p></details>
        <nav className="lesson-navigation" aria-label={locale === "zh" ? "關卡導覽" : "Lesson navigation"}><Link className="text-link" href={localePath(locale, "/learn/")}>{text.all}</Link>{next && <Link className="text-link" href={localePath(locale, `/learn/${next.slug}/`)}>{text.next}: {next[locale].title}</Link>}</nav>
      </main>
      <SiteFooter locale={locale} />
    </div>
  );
}
