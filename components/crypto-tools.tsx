"use client";

import { useEffect, useState } from "react";
import { useLocale, useT } from "@/components/locale";
import { CopyButton, ErrorNotice, TextArea } from "@/components/tool-ui";
import { analyzeBitcoinAddress, bitcoinHashes, type AddressInfo } from "@/lib/bitcoin-utils";

/** Validate and explain Bitcoin addresses, one per line. Never asks for keys or seed phrases. */
export function BitcoinAddressTool() { const t = useT(); const locale = useLocale();
  const [input, setInput] = useState("");
  const [results, setResults] = useState<AddressInfo[]>([]);
  async function run() {
    const lines = input.split(/\s+/).map((line) => line.trim()).filter(Boolean).slice(0, 100);
    setResults(await Promise.all(lines.map((line) => analyzeBitcoinAddress(line))));
  }
  return (
    <div className="single-workbench">
      <div className="warning-banner"><strong>{t("只需要地址，絕對不要輸入助記詞或私鑰")}</strong><span>{t("任何要求你在網頁輸入助記詞（12 或 24 個英文單字）的網站或客服，都是詐騙。")}</span></div>
      <TextArea label={t("比特幣地址（一行一個）")} value={input} onChange={setInput} placeholder={"bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t4\n1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa"} rows={6} />
      <button className="primary-button" type="button" onClick={run}>{t("驗證地址")}</button>
      {results.length > 0 && <div className="check-list btc-results">{results.map((result, index) => (
        <div key={`${result.address}-${index}`} className={`check-item check-item--${result.valid ? "pass" : "fail"}`}>
          <i>{result.valid ? "✓" : "×"}</i>
          <div>
            <strong className="btc-address">{result.address}</strong>
            <p>{result.valid ? `${result.type} · ${result.network[locale]} · ${result.encoding}` : t("無效地址")}</p>
            <p>{result.detail[locale]}</p>
            {result.payload && <code>{result.payload}</code>}
          </div>
        </div>
      ))}</div>}
    </div>
  );
}

const hexToBytes = (value: string) => {
  const clean = value.replace(/^0x/i, "").replace(/\s/g, "");
  if (!/^(?:[0-9a-f]{2})*$/i.test(clean)) throw new Error("Hex 長度必須是偶數，每個位元組需要兩個字元。");
  return Uint8Array.from(clean.match(/../g) ?? [], (pair) => parseInt(pair, 16));
};

/** SHA-256, double SHA-256, RIPEMD-160 and HASH160 of text or hex bytes, updated as you type. */
export function BitcoinHashTool() { const t = useT();
  const [input, setInput] = useState("");
  const [asHex, setAsHex] = useState(false);
  const [result, setResult] = useState<Awaited<ReturnType<typeof bitcoinHashes>> | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let current = true;
    let bytes: Uint8Array;
    try { bytes = asHex ? hexToBytes(input) : new TextEncoder().encode(input); }
    catch (cause) { queueMicrotask(() => { if (current) { setResult(null); setError(cause instanceof Error ? cause.message : ""); } }); return () => { current = false; }; }
    bitcoinHashes(bytes).then((value) => { if (current) { setResult(value); setError(""); } });
    return () => { current = false; };
  }, [input, asHex]);
  const rows: Array<[string, keyof NonNullable<typeof result>, string]> = [["SHA-256", "sha256", "一次 SHA-256"], ["SHA-256d", "sha256d", "連續兩次 SHA-256：區塊、交易 ID 與 Base58Check 校驗碼使用"], ["RIPEMD-160", "ripemd160", "160 位元雜湊"], ["HASH160", "hash160", "RIPEMD-160(SHA-256(x))：公鑰轉成地址時使用"]];
  return (
    <div className="single-workbench">
      <TextArea label={t("輸入")} value={input} onChange={setInput} placeholder={asHex ? "0279be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798" : t("輸入文字，結果會即時更新…")} rows={5} />
      <label className="toggle-line"><input type="checkbox" checked={asHex} onChange={(event) => setAsHex(event.target.checked)} /> {t("輸入為 Hex（例如公鑰或交易資料）")}</label>
      <ErrorNotice message={error ? t(error) : ""} />
      {result && <div className="csp-directives btc-hashes">{rows.map(([label, key, note]) => (
        <div key={key}><strong>{label}</strong><span><code>{result[key]}</code><small>{t(note)}</small></span></div>
      ))}</div>}
      {result && <div className="button-row"><CopyButton value={rows.map(([label, key]) => `${label}: ${result[key]}`).join("\n")} label={t("複製全部結果")} /></div>}
    </div>
  );
}
