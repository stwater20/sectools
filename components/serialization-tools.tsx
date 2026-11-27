"use client";

import { useT } from "@/components/locale";
import { useState } from "react";
import { CopyButton, ErrorNotice, FileDropField, TextArea } from "@/components/tool-ui";
import { errorMessage, maxFileSize, SampleButton } from "@/components/ctf-tools";
import { formatBytes, parseBytes, type ByteFormat } from "@/lib/crypto-utils";
export { RecipeTool } from "@/components/recipe-workspace";
import { disassemblePickle, normalizePhpInput, parsePhpSerialized, phpClasses, phpFromJson, phpToJson, serializePhp, type PickleReport } from "@/lib/serialization-utils";

/* ---------- PHP serialize ---------- */

const phpSample = "O%3A4%3A%22User%22%3A3%3A%7Bs%3A4%3A%22name%22%3Bs%3A5%3A%22guest%22%3Bs%3A7%3A%22isAdmin%22%3Bb%3A0%3Bs%3A4%3A%22tags%22%3Ba%3A2%3A%7Bi%3A0%3Bs%3A6%3A%22reader%22%3Bi%3A1%3Bs%3A5%3A%22caf%C3%A9%22%3B%7D%7D";

export function PhpSerializeTool() { const t = useT();
  const [input, setInput] = useState("");
  const [json, setJson] = useState("");
  const [info, setInfo] = useState<{ classes: string[]; decoded: string } | null>(null);
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");
  function parse(value = input) {
    try {
      const normalized = normalizePhpInput(value);
      const parsed = parsePhpSerialized(normalized.text);
      setJson(phpToJson(parsed));
      setInfo({ classes: phpClasses(parsed), decoded: normalized.decoded });
      setOutput(""); setError("");
    } catch (cause) { setJson(""); setInfo(null); setError(errorMessage(cause, t("處理失敗。 "))); }
  }
  function rebuild() {
    try { setOutput(serializePhp(phpFromJson(json))); setError(""); } catch (cause) { setOutput(""); setError(errorMessage(cause, t("處理失敗。 "))); }
  }
  const base64 = output ? formatBytes(new TextEncoder().encode(output), "base64") : "";
  return (
    <div className="single-workbench">
      <div className="workbench-grid">
        <div>
          <TextArea label={t("serialize() 資料")} value={input} onChange={setInput} rows={8} placeholder={'O:4:"User":1:{s:4:"name";s:5:"guest";}'} />
          <div className="button-row">
            <button className="primary-button" type="button" onClick={() => parse()}>{t("解析資料")}</button>
            <SampleButton onClick={() => { setInput(phpSample); parse(phpSample); }} />
          </div>
          {info && (
            <p className="tool-hint">
              {info.decoded && <>{t("已自動 {0}。", info.decoded)} </>}
              {info.classes.length ? t("包含類別：{0}。檢查這些類別的 __wakeup、__destruct、__toString 是否有危險行為。", info.classes.join(", ")) : t("沒有物件，只有純資料。")}
            </p>
          )}
        </div>
        <div>
          <TextArea label={t("JSON（可編輯）")} value={json} onChange={setJson} rows={12} placeholder={t("解析後的結構會顯示在這裡")} />
          <div className="button-row"><button className="primary-button" type="button" onClick={rebuild} disabled={!json}>{t("重新序列化")}</button></div>
        </div>
      </div>
      <ErrorNotice message={error} />
      {output && <>
        <div className="result-block"><span>SERIALIZED</span><code>{output}</code><CopyButton value={output} /></div>
        <div className="result-block"><span>URL ENCODED</span><code>{encodeURIComponent(output)}</code><CopyButton value={encodeURIComponent(output)} /></div>
        <div className="result-block"><span>BASE64</span><code>{base64}</code><CopyButton value={base64} /></div>
      </>}
      <p className="tool-hint">{t("物件以 \"__class__\" 表示類別名稱；protected 屬性名稱是 \\u0000*\\u0000name，private 是 \\u0000類別\\u0000name。重新序列化時會以 UTF-8 bytes 重新計算每個字串長度，避免手動修改 s:長度 出錯。請只用於授權測試與 CTF。")}</p>
    </div>
  );
}

/* ---------- Python pickle ---------- */

const pickleSample = "gASVHQAAAAAAAACMBXBvc2l4lIwGc3lzdGVtlJOUjAJpZJSFlFKULg==";

export function PickleTool() { const t = useT();
  const [input, setInput] = useState("");
  const [format, setFormat] = useState<ByteFormat>("base64");
  const [report, setReport] = useState<PickleReport | null>(null);
  const [error, setError] = useState("");
  function run(bytes: Uint8Array) {
    try { setReport(disassemblePickle(bytes)); setError(""); } catch (cause) { setReport(null); setError(errorMessage(cause, t("處理失敗。 "))); }
  }
  function analyze(value = input, valueFormat = format) {
    try { run(parseBytes(value, valueFormat)); } catch (cause) { setReport(null); setError(errorMessage(cause, t("處理失敗。 "))); }
  }
  async function loadFile(file: File) {
    if (file.size > maxFileSize) { setError(t("檔案超過 10 MB 上限。 ")); return; }
    run(new Uint8Array(await file.arrayBuffer()));
  }
  const high = report?.imports.filter((item) => item.risk === "high") ?? [];
  const listing = report ? report.ops.map((op) => `${op.offset.toString().padStart(6)}: ${op.name.padEnd(16)} ${op.arg}`).join("\n") : "";
  const riskLabel = { high: t("高風險"), medium: t("需檢查"), low: t("常見") };
  return (
    <div className="single-workbench">
      <FileDropField onFile={loadFile} accept=".pkl,.pickle,.pt,.bin,application/octet-stream" />
      <div className="workbench-grid">
        <div>
          <TextArea label={t("Pickle 資料")} value={input} onChange={setInput} rows={5} placeholder="gASV…" />
        </div>
        <div>
          <label className="field"><span>{t("輸入格式")}</span><select value={format} onChange={(event) => setFormat(event.target.value as ByteFormat)}><option value="base64">Base64</option><option value="hex">Hex</option></select></label>
          <div className="button-row">
            <button className="primary-button" type="button" onClick={() => analyze()}>{t("靜態分析")}</button>
            <SampleButton onClick={() => { setInput(pickleSample); setFormat("base64"); analyze(pickleSample, "base64"); }} />
          </div>
        </div>
      </div>
      <ErrorNotice message={error} />
      {report && (
        <div className="hidden-report">
          <div className={`file-verdict ${high.length ? "is-mismatch" : ""}`}>
            <span>{t("Protocol {0} · {1} 個 opcode · {2} 次呼叫", report.protocol, report.ops.length.toLocaleString(), report.calls)}</span>
            <strong>{high.length ? t("危險：載入時會呼叫 {0}", high.map((item) => `${item.module}.${item.name}`).join(", ")) : report.imports.length ? t("沒有發現已知危險的匯入") : t("沒有任何匯入，只有純資料")}</strong>
            {!report.complete && <p>{t("找不到 STOP opcode，資料可能被截斷。")}</p>}
          </div>
          {report.imports.length > 0 && (
            <div className="zip-table pickle-table">
              <div><span>OFFSET</span><span>{t("匯入")}</span><span>{t("風險")}</span></div>
              {report.imports.map((item, index) => (
                <div key={`${item.offset}-${index}`}>
                  <code>{item.offset}</code>
                  <strong>{item.module}.{item.name}</strong>
                  <span className={`zip-status zip-status--${item.risk === "high" ? "encrypted" : item.risk === "medium" ? "pseudo" : "plain"}`}>{riskLabel[item.risk]}</span>
                </div>
              ))}
            </div>
          )}
          <div className="result-block"><span>{t("反組譯（類似 pickletools.dis）")}</span><pre className="pickle-listing">{listing}</pre><CopyButton value={listing} /></div>
        </div>
      )}
      <p className="tool-hint">{t("只逐一解析 opcode，不會執行任何程式碼。pickle.load 會呼叫 GLOBAL／STACK_GLOBAL 匯入的函式（REDUCE），所以不可信任的 pickle、PyTorch .pt 或模型檔載入前請先檢查這裡列出的匯入。")}</p>
    </div>
  );
}
