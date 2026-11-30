"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useT } from "@/components/locale";
import { CopyButton, ErrorNotice, FileDropField, TextArea } from "@/components/tool-ui";
import { decodeBase, encodeBase } from "@/lib/ctf-utils";
import { analyzeDmarc, analyzeSpf, binaryToText, decodeHtmlEntities, encodeHtmlEntities, formatJson, hexToText, inspectUuid, md5, minifyJson, rot13, textToBinary, textToHex, uuidV4, uuidV7, type Finding } from "@/lib/dev-utils";

const message = (cause: unknown, fallback: string) => (cause instanceof Error ? cause.message : fallback);
const toHex = (buffer: ArrayBuffer) => Array.from(new Uint8Array(buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");

/** MD5 or SHA-256 of text or a file, recomputed as you type. */
export function SingleHashTool({ algorithm }: { algorithm: "md5" | "sha256" }) { const t = useT();
  const [input, setInput] = useState("");
  const [file, setFile] = useState<{ name: string; digest: string } | null>(null);
  const [digest, setDigest] = useState("");
  const [upper, setUpper] = useState(false);
  const [error, setError] = useState("");
  const label = algorithm === "md5" ? "MD5" : "SHA-256";
  const hashBytes = async (bytes: Uint8Array) => (algorithm === "md5" ? md5(bytes) : toHex(await crypto.subtle.digest("SHA-256", bytes as BufferSource)));
  const tooLong = input.length > 2_000_000;
  useEffect(() => {
    let current = true;
    if (tooLong) return;
    hashBytes(new TextEncoder().encode(input)).then((value) => { if (current) setDigest(value); });
    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [input, algorithm]);
  async function onFile(selected: File) {
    setError("");
    if (selected.size > 50 * 1024 * 1024) { setError(t("檔案上限為 50 MB。")); return; }
    setFile({ name: selected.name, digest: await hashBytes(new Uint8Array(await selected.arrayBuffer())) });
  }
  const show = (value: string) => (upper ? value.toUpperCase() : value);
  return (
    <div className="single-workbench">
      <TextArea label={t("輸入文字")} value={input} onChange={setInput} placeholder={t("輸入文字，結果會即時更新…")} rows={6} />
      <div className="result-block"><span>{label} · {t("文字")}</span><code>{show(digest)}</code></div>
      <div className="button-row"><CopyButton value={show(digest)} /><label className="toggle-line"><input type="checkbox" checked={upper} onChange={(event) => setUpper(event.target.checked)} /> {t("大寫顯示")}</label></div>
      <div className="dev-file"><strong>{t("計算檔案的雜湊")}</strong><FileDropField onFile={onFile} /></div>
      {file && <div className="result-block"><span>{label} · {file.name}</span><code>{show(file.digest)}</code></div>}
      <ErrorNotice message={tooLong ? t("文字輸入上限為 2 MB。") : error} />
    </div>
  );
}

type CodecMode = "base32" | "base58" | "hex" | "binary" | "html" | "rot13";

/** Encode/decode text in one format. Decoded bytes that are not valid UTF-8 are shown as hex. */
export function TextCodecTool({ mode }: { mode: CodecMode }) { const t = useT();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [allEntities, setAllEntities] = useState(false);
  const [error, setError] = useState("");
  const decodeBytes = (bytes: Uint8Array) => {
    try { return new TextDecoder("utf-8", { fatal: true }).decode(bytes); }
    catch { return `${t("（不是 UTF-8 文字，以 Hex 顯示）")}\n${Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join(" ")}`; }
  };
  function run(direction: "encode" | "decode") {
    try {
      setError("");
      if (input.length > 2_000_000) throw new Error("文字輸入上限為 2 MB。");
      const bytes = () => new TextEncoder().encode(input);
      let result = "";
      switch (mode) {
        case "base32": case "base58": result = direction === "encode" ? encodeBase(bytes(), mode) : decodeBytes(decodeBase(input.trim(), mode)); break;
        case "hex": result = direction === "encode" ? textToHex(input) : hexToText(input); break;
        case "binary": result = direction === "encode" ? textToBinary(input) : binaryToText(input); break;
        case "html": result = direction === "encode" ? encodeHtmlEntities(input, allEntities) : decodeHtmlEntities(input); break;
        case "rot13": result = rot13(input); break;
      }
      setOutput(result);
    } catch (cause) { setOutput(""); setError(message(cause, "無法處理輸入內容。")); }
  }
  const placeholders: Record<CodecMode, string> = { base32: "貼上文字或 Base32 字串…", base58: "貼上文字或 Base58 字串…", hex: "貼上文字或 Hex，例如 66 6c 61 67…", binary: "貼上文字或 01100110 這類二進位…", html: "貼上文字或 &lt;b&gt; 這類 HTML 實體…", rot13: "貼上要轉換的英文文字…" };
  return (
    <div className="workbench-grid">
      <div>
        <TextArea label={t("輸入")} value={input} onChange={setInput} placeholder={t(placeholders[mode])} />
        <div className="button-row">
          {mode === "rot13" ? <button className="primary-button" type="button" onClick={() => run("encode")}>{t("轉換 ROT13")}</button> : <><button className="primary-button" type="button" onClick={() => run("encode")}>{t("編碼")}</button><button className="ghost-button" type="button" onClick={() => run("decode")}>{t("解碼")}</button></>}
        </div>
        {mode === "html" && <label className="toggle-line"><input type="checkbox" checked={allEntities} onChange={(event) => setAllEntities(event.target.checked)} /> {t("非 ASCII 字元也轉成數字實體")}</label>}
        <ErrorNotice message={error ? t(error) : ""} />
      </div>
      <div>
        <TextArea label={t("結果")} value={output} onChange={setOutput} placeholder={t("結果會顯示在這裡")} />
        <CopyButton value={output} />
      </div>
    </div>
  );
}

function FindingList({ findings }: { findings: Finding[] }) {
  const locale = useLocale();
  const status = { ok: "pass", warn: "warn", bad: "fail" } as const;
  return <div className="check-list">{findings.map((finding, index) => <div key={index} className={`check-item check-item--${status[finding.level]}`}><i>{finding.level === "ok" ? "✓" : finding.level === "warn" ? "!" : "×"}</i><div><p>{finding.message[locale]}</p></div></div>)}</div>;
}

/** Explain a pasted SPF or DMARC TXT record; nothing is looked up in DNS. */
export function MailRecordTool({ kind }: { kind: "spf" | "dmarc" }) { const t = useT(); const locale = useLocale();
  const [input, setInput] = useState("");
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ rows: Array<[string, string, string]>; findings: Finding[]; summary: string } | null>(null);
  function run() {
    try {
      setError("");
      if (kind === "spf") {
        const spf = analyzeSpf(input);
        setResult({ rows: spf.terms.map((term) => [term.term, term.qualifier, term.meaning[locale]]), findings: spf.findings, summary: `${spf.terms.length} terms · ${spf.lookups} DNS lookups` });
      } else {
        const dmarc = analyzeDmarc(input);
        setResult({ rows: dmarc.tags.map((tag) => [tag.tag, tag.value, tag.meaning[locale]]), findings: dmarc.findings, summary: `p=${dmarc.policy || "—"}` });
      }
    } catch (cause) { setResult(null); setError(message(cause, "無法處理輸入內容。")); }
  }
  return (
    <div className="single-workbench">
      <div className="warning-banner"><strong>{t("只分析你貼上的記錄，不查詢 DNS")}</strong><span>{kind === "spf" ? t("可用 dig TXT example.com 或 nslookup -type=TXT example.com 取得 SPF 記錄。") : t("可用 dig TXT _dmarc.example.com 取得 DMARC 記錄。")}</span></div>
      <TextArea label={kind === "spf" ? t("SPF 記錄") : t("DMARC 記錄")} value={input} onChange={setInput} placeholder={kind === "spf" ? "v=spf1 ip4:203.0.113.0/24 include:_spf.google.com ~all" : "v=DMARC1; p=quarantine; rua=mailto:dmarc@example.com; adkim=s"} rows={5} />
      <button className="primary-button" type="button" onClick={run}>{kind === "spf" ? t("分析 SPF") : t("分析 DMARC")}</button>
      <ErrorNotice message={error ? t(error) : ""} />
      {result && <div className="csp-report"><div className="report-score"><strong>{kind.toUpperCase()}</strong><span>{result.summary}</span></div><div className="csp-directives">{result.rows.map(([name, value, meaning], index) => <div key={`${name}-${index}`}><strong>{name}</strong><code>{value ? `${value} · ` : ""}{meaning}</code></div>)}</div><FindingList findings={result.findings} /></div>}
    </div>
  );
}

export function JsonTool() { const t = useT();
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");
  const [indent, setIndent] = useState("2");
  const [sort, setSort] = useState(false);
  const [error, setError] = useState("");
  function run(action: "format" | "minify") {
    try {
      setError("");
      if (input.length > 2_000_000) throw new Error("文字輸入上限為 2 MB。");
      setOutput(action === "format" ? formatJson(input, indent === "tab" ? "tab" : Number(indent), sort) : minifyJson(input));
    } catch (cause) { setOutput(""); setError(message(cause, "無法處理輸入內容。")); }
  }
  return (
    <div className="workbench-grid">
      <div>
        <TextArea label="JSON" value={input} onChange={setInput} placeholder={'{"user":"alice","roles":["reader"]}'} rows={14} />
        <div className="button-row"><button className="primary-button" type="button" onClick={() => run("format")}>{t("格式化")}</button><button className="ghost-button" type="button" onClick={() => run("minify")}>{t("壓縮成一行")}</button></div>
        <div className="dev-options">
          <label className="field field--short"><span>{t("縮排")}</span><select value={indent} onChange={(event) => setIndent(event.target.value)}><option value="2">{t("2 個空白")}</option><option value="4">{t("4 個空白")}</option><option value="tab">Tab</option></select></label>
          <label className="toggle-line"><input type="checkbox" checked={sort} onChange={(event) => setSort(event.target.checked)} /> {t("依字母排序欄位")}</label>
        </div>
        <ErrorNotice message={error ? t(error) : ""} />
      </div>
      <div>
        <TextArea label={t("結果")} value={output} onChange={setOutput} placeholder={t("格式正確時，結果會顯示在這裡")} rows={14} />
        <CopyButton value={output} />
      </div>
    </div>
  );
}

type RegexMatch = { index: number; text: string; groups: string[] };
const regexWorkerSource = `onmessage = (event) => {
  const { pattern, flags, text } = event.data;
  try {
    const regex = new RegExp(pattern, flags.includes("g") ? flags : flags + "g");
    const matches = [];
    for (const match of text.matchAll(regex)) {
      matches.push({ index: match.index, text: match[0], groups: match.slice(1).map((value) => value ?? "") });
      if (matches.length >= 1000) break;
      if (match[0] === "") regex.lastIndex++;
    }
    postMessage({ matches, global: flags.includes("g") });
  } catch (error) { postMessage({ error: String(error && error.message || error) }); }
};`;

/** Runs the regex in a worker with a time limit, so a catastrophic pattern cannot freeze the page. */
export function RegexTool() { const t = useT();
  const [pattern, setPattern] = useState("flag\\{([^}]+)\\}");
  const [flags, setFlags] = useState("gi");
  const [text, setText] = useState("Try flag{regex_works} and FLAG{Case_Insensitive}.");
  const [matches, setMatches] = useState<RegexMatch[]>([]);
  const [error, setError] = useState("");
  const workerRef = useRef<Worker | null>(null);
  const flagsValid = /^[dgimsuyv]*$/.test(flags);
  useEffect(() => {
    if (!pattern || !flagsValid) return;
    const url = URL.createObjectURL(new Blob([regexWorkerSource], { type: "text/javascript" }));
    const worker = new Worker(url);
    workerRef.current = worker;
    const timer = window.setTimeout(() => { worker.terminate(); setMatches([]); setError(t("比對超過 1 秒已停止，這個 Pattern 可能有災難性回溯（ReDoS）。")); }, 1000);
    worker.onmessage = (event: MessageEvent<{ matches?: RegexMatch[]; global?: boolean; error?: string }>) => {
      window.clearTimeout(timer);
      worker.terminate();
      if (event.data.error) { setMatches([]); setError(event.data.error); return; }
      const all = event.data.matches ?? [];
      setMatches(event.data.global ? all : all.slice(0, 1));
      setError("");
    };
    worker.postMessage({ pattern, flags, text: text.slice(0, 200_000) });
    return () => { window.clearTimeout(timer); worker.terminate(); URL.revokeObjectURL(url); };
  }, [pattern, flags, flagsValid, text, t]);
  const active = useMemo(() => (pattern && flagsValid ? matches : []), [pattern, flagsValid, matches]);
  const shownError = !flagsValid ? t("Flags 只能是 d、g、i、m、s、u、v、y。") : pattern ? error : "";
  const preview = useMemo(() => {
    const parts: Array<{ value: string; hit: boolean }> = [];
    let last = 0;
    for (const match of active) {
      if (!match.text) continue;
      parts.push({ value: text.slice(last, match.index), hit: false }, { value: match.text, hit: true });
      last = match.index + match.text.length;
    }
    parts.push({ value: text.slice(last), hit: false });
    return parts;
  }, [active, text]);
  return (
    <div className="single-workbench">
      <div className="regex-row">
        <label className="field"><span>Pattern</span><input value={pattern} onChange={(event) => setPattern(event.target.value)} spellCheck={false} /></label>
        <label className="field field--short"><span>Flags</span><input value={flags} onChange={(event) => setFlags(event.target.value)} spellCheck={false} /></label>
      </div>
      <TextArea label={t("測試文字")} value={text} onChange={setText} rows={8} />
      <ErrorNotice message={shownError} />
      <div className="result-block"><span>{t("符合 {0} 筆", active.length)}</span><pre className="regex-preview">{preview.map((part, index) => (part.hit ? <mark key={index}>{part.value}</mark> : <span key={index}>{part.value}</span>))}</pre></div>
      {active.length > 0 && <div className="csp-directives regex-matches">{active.slice(0, 200).map((match, index) => <div key={`${match.index}-${index}`}><strong>#{index + 1} @ {match.index}</strong><code>{match.text}{match.groups.length > 0 ? `  →  ${match.groups.map((group, groupIndex) => `$${groupIndex + 1}=${group}`).join("  ")}` : ""}</code></div>)}</div>}
    </div>
  );
}

export function UuidTool() { const t = useT(); const locale = useLocale();
  const [version, setVersion] = useState<"4" | "7">("4");
  const [count, setCount] = useState(5);
  const [upper, setUpper] = useState(false);
  const [hyphens, setHyphens] = useState(true);
  const [list, setList] = useState<string[]>([]);
  const [inspect, setInspect] = useState("");
  function generate() {
    const safe = Math.min(100, Math.max(1, Math.floor(count) || 1));
    setList(Array.from({ length: safe }, () => {
      const value = version === "7" ? uuidV7() : uuidV4();
      const shaped = hyphens ? value : value.replace(/-/g, "");
      return upper ? shaped.toUpperCase() : shaped;
    }));
  }
  const { details, error } = useMemo(() => {
    if (!inspect.trim()) return { details: null, error: "" };
    try { return { details: inspectUuid(inspect), error: "" }; } catch (cause) { return { details: null, error: message(cause, "") }; }
  }, [inspect]);
  const output = list.join("\n");
  return (
    <div className="workbench-grid">
      <div>
        <div className="dev-options">
          <label className="field field--short"><span>{t("版本")}</span><select value={version} onChange={(event) => setVersion(event.target.value as "4" | "7")}><option value="4">{t("v4（隨機）")}</option><option value="7">{t("v7（依時間排序）")}</option></select></label>
          <label className="field field--short"><span>{t("數量")}</span><input type="number" min={1} max={100} value={count} onChange={(event) => setCount(Number(event.target.value))} /></label>
        </div>
        <div className="dev-options">
          <label className="toggle-line"><input type="checkbox" checked={upper} onChange={(event) => setUpper(event.target.checked)} /> {t("大寫")}</label>
          <label className="toggle-line"><input type="checkbox" checked={hyphens} onChange={(event) => setHyphens(event.target.checked)} /> {t("保留連字號")}</label>
        </div>
        <div className="button-row"><button className="primary-button" type="button" onClick={generate}>{t("產生 UUID")}</button><CopyButton value={output} /></div>
        {output && <div className="result-block"><span>UUID v{version}</span><code className="uuid-list">{output}</code></div>}
      </div>
      <div>
        <label className="field"><span>{t("解析 UUID")}</span><input value={inspect} onChange={(event) => setInspect(event.target.value)} placeholder="c232ab00-9414-11ec-b3c8-9f6bdeced846" spellCheck={false} /></label>
        <ErrorNotice message={error ? t(error) : ""} />
        {details && <div className="csp-directives">
          <div><strong>{t("標準格式")}</strong><code>{details.uuid}</code></div>
          <div><strong>{t("版本")}</strong><code>v{details.version} · {details.kind[locale]}</code></div>
          <div><strong>Variant</strong><code>{details.variant[locale]}</code></div>
          {details.time && <div><strong>{t("時間")}</strong><code>{details.time}</code></div>}
          {(details.nil || details.max) && <div><strong>{t("特殊值")}</strong><code>{details.nil ? "Nil UUID" : "Max UUID"}</code></div>}
        </div>}
      </div>
    </div>
  );
}
