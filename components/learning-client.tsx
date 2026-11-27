"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { localePath, type Locale } from "@/lib/i18n";
import { setHandoff } from "@/lib/handoff";
import { completeLesson, useLearningProgress } from "@/lib/local-prefs";

export function LearningProgress({ items, locale }: { items: { slug: string; title: string }[]; locale: Locale }) {
  const done = useLearningProgress();
  const completed = items.filter((item) => done.includes(item.slug)).length;
  const next = items.find((item) => !done.includes(item.slug));
  return (
    <div className="learning-progress">
      <div><strong>{locale === "zh" ? "你的學習進度" : "Your progress"}</strong><span>{completed} / {items.length}</span></div>
      <progress value={completed} max={items.length} aria-label={locale === "zh" ? "已完成關卡" : "Completed lessons"} />
      <p>{locale === "zh" ? "進度只存在這個瀏覽器，不需帳號。" : "Progress stays in this browser. No account needed."}</p>
      {next ? <Link className="text-link" href={localePath(locale, `/learn/${next.slug}/`)}>{locale === "zh" ? "繼續學習：" : "Continue: "}{next.title}</Link> : <strong>{locale === "zh" ? "所有題目已完成，可回看解說或前往其他練習平台。" : "All exercises completed. Review the solutions or try another practice platform."}</strong>}
    </div>
  );
}

export function LessonExercise({ slug, input, flag, hints, tools, locale, next }: {
  slug: string; input: string; flag: string; hints: string[]; tools: { slug: string; name: string }[];
  locale: Locale; next?: { slug: string; title: string };
}) {
  const router = useRouter();
  const done = useLearningProgress();
  const [answer, setAnswer] = useState("");
  const [feedback, setFeedback] = useState<"correct" | "incorrect" | null>(null);
  const [hintCount, setHintCount] = useState(0);
  const [copyState, setCopyState] = useState("");
  const solved = done.includes(slug) || feedback === "correct";
  async function copy() {
    try {
      await navigator.clipboard.writeText(input);
      setCopyState(locale === "zh" ? "已複製題目" : "Challenge copied");
    } catch { setCopyState(locale === "zh" ? "請選取上方文字手動複製。" : "Select and copy the challenge text above."); }
  }
  function openTool(toolSlug: string, prefill: boolean) {
    // The raw challenge belongs only in the first tool. Later steps use the student's intermediate output.
    setHandoff({ slug: toolSlug, ...(prefill ? { text: input } : {}), returnPath: localePath(locale, `/learn/${slug}/`) });
    router.push(localePath(locale, `/${toolSlug}/`));
  }
  return (
    <div className="lesson-exercise">
      <div className="lesson-data">
        <h2>{locale === "zh" ? "題目資料" : "Challenge data"}</h2>
        <pre tabIndex={0}><code>{input}</code></pre>
        <div className="lesson-tools">
          <button className="button button--ghost" type="button" onClick={copy}>{locale === "zh" ? "複製題目" : "Copy challenge"}</button>
          {tools.map((tool, index) => <button className={`button ${index === 0 ? "button--primary" : "button--ghost"}`} type="button" key={tool.slug} onClick={() => openTool(tool.slug, index === 0)}>{index === 0 ? (locale === "zh" ? "帶入題目：" : "Load into: ") : (locale === "zh" ? "開啟：" : "Open: ")}{tool.name}</button>)}
        </div>
        <p className="lesson-note" role="status">{copyState || (locale === "zh" ? "第一個工具會帶入題目；後續工具請貼上你的中間結果。工具頁有返回本題的連結。" : "The first tool receives the challenge. Paste your intermediate output into subsequent tools. Each tool links back to this lesson.")}</p>
      </div>
      <section className="lesson-hints" aria-labelledby="hint-title">
        <h2 id="hint-title">{locale === "zh" ? "卡住了？一次看一個提示" : "Stuck? Reveal one hint at a time"}</h2>
        {hintCount > 0 && <ol>{hints.slice(0, hintCount).map((hint) => <li key={hint}>{hint}</li>)}</ol>}
        <button className="button button--ghost" type="button" disabled={hintCount >= hints.length} onClick={() => setHintCount((count) => count + 1)}>{hintCount >= hints.length ? (locale === "zh" ? "已顯示全部提示" : "All hints shown") : (locale === "zh" ? `顯示提示 ${hintCount + 1}` : `Show hint ${hintCount + 1}`)}</button>
      </section>
      <form className="lesson-answer" onSubmit={(event) => {
        event.preventDefault();
        const correct = answer.trim() === flag;
        setFeedback(correct ? "correct" : "incorrect");
        if (correct) completeLesson(slug);
      }}>
        <h2>{locale === "zh" ? "提交你的 Flag" : "Submit your flag"}</h2>
        <label htmlFor="lesson-flag">{locale === "zh" ? "完整 Flag（區分大小寫）" : "Full flag (case-sensitive)"}</label>
        <div className="lesson-answer__input"><input id="lesson-flag" name="flag" value={answer} onChange={(event) => { setAnswer(event.target.value); setFeedback(null); }} placeholder="flag{...}" required maxLength={200} autoComplete="off" autoCapitalize="off" spellCheck={false} aria-describedby="flag-feedback" /><button className="button button--primary" type="submit">{locale === "zh" ? "驗證 Flag" : "Check flag"}</button></div>
        <p id="flag-feedback" className={feedback === "incorrect" ? "lesson-feedback--error" : "lesson-feedback"} role="status">{feedback === "incorrect" ? (locale === "zh" ? "還沒答對。檢查大小寫、括號，以及是否多貼了引號。" : "Not quite. Check capitalization, braces and extra quotation marks.") : solved ? (locale === "zh" ? "答對了！這一關已完成。" : "Correct! Lesson completed.") : (locale === "zh" ? "答案在本機驗證，不會送出。" : "Answers are checked locally, without being sent anywhere.")}</p>
        {solved && <Link className="text-link" href={localePath(locale, next ? `/learn/${next.slug}/` : "/learn/#practice")}>{next ? (locale === "zh" ? `下一關：${next.title}` : `Next: ${next.title}`) : (locale === "zh" ? "完成入門路徑，前往延伸練習" : "Path complete. Explore further practice")}</Link>}
      </form>
    </div>
  );
}
