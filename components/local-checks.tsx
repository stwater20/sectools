"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { useLocale } from "./locale";
import { CopyButton, FileDropField } from "./tool-ui";
import { localePath } from "@/lib/i18n";
import {
  checkFlag, compareBytes, maxFileBytes, maxFlagBytes, prefixPattern,
} from "@/public/skills/sectools-check/scripts/checks.mjs";
import styles from "./local-checks.module.css";

function Summary({ report }: { report: object }) {
  const locale = useLocale();
  const en = locale === "en";
  const json = JSON.stringify(report, null, 2);
  return (
    <section className={styles.summary}>
      <div className={styles.row}>
        <CopyButton value={json} label={en ? "Copy AI summary" : "複製 AI 摘要"} />
        <Link href={localePath(locale, "/ai/")}>{en ? "Use the offline skill" : "使用離線 Skill"} →</Link>
      </div>
      <details>
        <summary>{en ? "Preview JSON · omits names, text and raw bytes" : "預覽 JSON · 不含檔名、原文或原始位元組"}</summary>
        <pre>{json}</pre>
      </details>
    </section>
  );
}

const issues: Record<string, [string, string]> = {
  braces: ["請使用一對半形大括號", "Use one pair of ASCII braces"],
  prefix: ["前綴或大小寫不符", "Prefix or case mismatch"],
  empty: ["括號內缺少內容", "Empty body"],
  "outer-space": ["頭尾多出空白或換行", "Leading or trailing whitespace"],
  invisible: ["不可見或控制字元", "Invisible or control character"],
  space: ["空白字元", "Whitespace"],
  "non-ascii": ["非 ASCII 字元", "Non-ASCII character"],
};

const hex = (n: number) => n.toString(16).padStart(2, "0").toUpperCase();

export function FlagChecker() {
  const en = useLocale() === "en";
  const [text, setText] = useState("");
  const [prefix, setPrefix] = useState("flag");
  const label = (id: string) => issues[id][en ? 1 : 0];
  const error = !prefixPattern.test(prefix)
    ? (en ? "Enter 1–64 letters (A–Z, a–z), digits, dots, hyphens or underscores." : "前綴限 1 到 64 個英數字、句點、連字號或底線。")
    : text.length > maxFlagBytes || new TextEncoder().encode(text).length > maxFlagBytes
      ? (en ? "Input exceeds 4096 UTF-8 bytes." : "輸入超過 4096 個 UTF-8 位元組。") : "";
  const result = text && !error ? checkFlag(text, prefix) : null;
  const chars = Array.from(result ? text : "");
  return (
    <div className={styles.checks}>
      <div className={styles.row}>
        <label className={styles.prefix}>{en ? "Expected prefix" : "題目指定前綴"}
          <input value={prefix} onChange={e => setPrefix(e.target.value)} spellCheck={false} autoCapitalize="off" autoComplete="off" />
        </label>
        <button className="secondary-button" type="button" onClick={() => { setText("flag{de\u200Bmo}\n"); setPrefix("flag"); }}>
          {en ? "Try an example" : "載入範例"}
        </button>
        <button className="secondary-button" type="button" onClick={() => setText("")}>{en ? "Clear" : "清空"}</button>
      </div>
      <label className="field">
        <span>{en ? "Candidate flag · up to 4096 UTF-8 bytes" : "候選 Flag · 上限 4096 個 UTF-8 位元組"}</span>
        <textarea value={text} onChange={e => setText(e.target.value)} rows={3} spellCheck={false}
          autoComplete="off" autoCorrect="off" autoCapitalize="off" placeholder="flag{...}" />
      </label>
      {error && <p className="error-notice" role="alert">{error}</p>}
      <div role="status">
        {result && <strong>{result.issues.length
          ? result.issues.map(label).join(en ? " · " : "、")
          : en ? "Format matches" : "格式符合"} · {result.bytes} B</strong>}
        <p className={styles.note}>{en ? "Only the format is checked. The event platform determines correctness." : "只檢查格式，答案是否正確由比賽平台判定。"}</p>
      </div>
      {result && <>
        {result.positions.length > 0 && <div className={styles.ranges}>
          <p>{en ? "Zero-based positions · first 32 shown" : "位置從 0 開始 · 最多列出前 32 處"}</p>
          {result.positions.map(pos => (
            <div className={styles.entry} key={pos.index}>
              <code>#{pos.index} · 0x{hex(pos.byteOffset)}</code>
              <code>U+{chars[pos.index].codePointAt(0)!.toString(16).toUpperCase().padStart(4, "0")}</code>
              <span>{label(pos.kind)}</span>
            </div>
          ))}
        </div>}
        <Summary report={result} />
      </>}
    </div>
  );
}

type LocalFile = { name: string; bytes: Uint8Array };
function preview(bytes: Uint8Array, from: number, to: number) {
  if (from >= bytes.length) return "—";
  return Array.from(bytes.subarray(from, Math.min(to, from + 12)), hex).join(" ") +
    (Math.min(bytes.length, to) > from + 12 ? " …" : "");
}

export function FileDiff() {
  const en = useLocale() === "en";
  const [files, setFiles] = useState<(LocalFile | null)[]>([null, null]);
  const [errors, setErrors] = useState(["", ""]);
  const tokens = useRef([0, 0]);
  const [a, b] = files;
  const result = useMemo(() => a && b ? compareBytes(a.bytes, b.bytes) : null, [a, b]);

  function reset(demo: boolean) {
    tokens.current = tokens.current.map(n => n + 1);
    setErrors(["", ""]);
    setFiles(demo ? [
      { name: "A.bin", bytes: Uint8Array.of(65, 66, 67, 68) },
      { name: "B.bin", bytes: Uint8Array.of(65, 88, 67, 68, 69) },
    ] : [null, null]);
  }

  async function load(file: File, i: number) {
    const token = ++tokens.current[i];
    setFiles(previous => previous.map((value, j) => j === i ? null : value));
    const error = file.size > maxFileBytes ? (en ? "File exceeds 10 MB." : "檔案超過 10 MB。") : "";
    setErrors(previous => previous.map((value, j) => j === i ? error : value));
    if (error) return;
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      if (tokens.current[i] === token) setFiles(previous => previous.map((value, j) => j === i ? { name: file.name, bytes } : value));
    } catch {
      if (tokens.current[i] === token) setErrors(previous => previous.map((value, j) => j === i ? (en ? "Read failed." : "讀取失敗。") : value));
    }
  }

  return (
    <div className={styles.checks}>
      <div className={styles.pair}>
        {files.map((file, i) => (
          <section key={i}>
            <strong>{i ? "B" : "A"} · {file ? <><bdi>{file.name}</bdi> ({file.bytes.length} B)</> : (en ? "Choose a file" : "選擇檔案")}</strong>
            <FileDropField onFile={file => void load(file, i)} />
            {errors[i] && <p role="alert" className="error-notice">{errors[i]}</p>}
          </section>
        ))}
      </div>
      <div className={styles.row}>
        <button className="secondary-button" type="button" onClick={() => reset(true)}>{en ? "Try an example" : "載入範例"}</button>
        <button className="secondary-button" type="button" onClick={() => reset(false)}>{en ? "Clear" : "清空"}</button>
      </div>
      <p className={styles.note}>{en ? "Fixed offsets start at zero. An insertion can shift all later positions." : "從位移 0 逐一比較。在中間插入資料可能讓後面的位置全部錯開。"}</p>
      {a && b && result && <>
        <strong role="status">{result.changedBytes === 0 ? (en ? "Files are identical" : "兩份檔案完全相同") :
          en ? result.changedBytes + " differing bytes · " + result.rangeCount + " ranges" :
            result.changedBytes + " 個位元組不同 · " + result.rangeCount + " 個區段"}</strong>
        {result.ranges.length > 0 && <div className={styles.ranges}>
          <p>{en ? "Offset · length · first 12 bytes of A and B" : "起始位移 · 長度 · A 與 B 的前 12 個位元組"}</p>
          {result.ranges.map(({ start, endExclusive }) => (
            <div className={styles.entry} key={start}>
              <code>0x{hex(start)} · {endExclusive - start} B</code>
              <code>A　{preview(a.bytes, start, endExclusive)}</code>
              <code>B　{preview(b.bytes, start, endExclusive)}</code>
            </div>
          ))}
          {result.truncated && <p>{en ? "Showing the first 64 ranges." : "僅列出前 64 個區段。"}</p>}
        </div>}
        <Summary report={result} />
      </>}
    </div>
  );
}
