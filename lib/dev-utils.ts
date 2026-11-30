// Helpers for the single-purpose tools: MD5, text encodings, SPF/DMARC records, UUIDs and JSON.
// Messages are Traditional Chinese source text; the UI translates them where they are shown.

/* ---------- MD5 (RFC 1321) ---------- */

const md5Shifts = [7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21];
const md5Table = Array.from({ length: 64 }, (_, index) => Math.floor(Math.abs(Math.sin(index + 1)) * 2 ** 32) >>> 0);

/** MD5 digest of raw bytes, as lowercase hex. MD5 is broken for security; it is offered for checksums and CTFs. */
export function md5(input: Uint8Array | string) {
  const data = typeof input === "string" ? new TextEncoder().encode(input) : input;
  const bitLength = data.length * 8;
  const padded = new Uint8Array((((data.length + 8) >> 6) + 1) * 64);
  padded.set(data);
  padded[data.length] = 0x80;
  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, bitLength >>> 0, true);
  view.setUint32(padded.length - 4, Math.floor(bitLength / 2 ** 32), true);
  let a0 = 0x67452301, b0 = 0xefcdab89, c0 = 0x98badcfe, d0 = 0x10325476;
  for (let offset = 0; offset < padded.length; offset += 64) {
    let a = a0, b = b0, c = c0, d = d0;
    for (let i = 0; i < 64; i++) {
      let f: number, g: number;
      if (i < 16) { f = (b & c) | (~b & d); g = i; }
      else if (i < 32) { f = (d & b) | (~d & c); g = (5 * i + 1) % 16; }
      else if (i < 48) { f = b ^ c ^ d; g = (3 * i + 5) % 16; }
      else { f = c ^ (b | ~d); g = (7 * i) % 16; }
      const sum = (a + f + md5Table[i] + view.getUint32(offset + g * 4, true)) >>> 0;
      a = d; d = c; c = b;
      b = (b + ((sum << md5Shifts[i]) | (sum >>> (32 - md5Shifts[i])))) >>> 0;
    }
    a0 = (a0 + a) >>> 0; b0 = (b0 + b) >>> 0; c0 = (c0 + c) >>> 0; d0 = (d0 + d) >>> 0;
  }
  const out = new DataView(new ArrayBuffer(16));
  [a0, b0, c0, d0].forEach((word, index) => out.setUint32(index * 4, word, true));
  return Array.from(new Uint8Array(out.buffer), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/* ---------- Text ↔ hex / binary ---------- */

export function textToHex(text: string, separator = " ") {
  return Array.from(new TextEncoder().encode(text), (byte) => byte.toString(16).padStart(2, "0")).join(separator);
}

export function hexToText(hex: string) {
  const clean = hex.replace(/0x/gi, "").replace(/[\s:,-]/g, "");
  if (!clean) return "";
  if (!/^[0-9a-f]*$/i.test(clean)) throw new Error("Hex 只能包含 0–9 與 A–F。");
  if (clean.length % 2) throw new Error("Hex 長度必須是偶數，每個位元組需要兩個字元。");
  const bytes = Uint8Array.from(clean.match(/../g)!, (pair) => parseInt(pair, 16));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

export function textToBinary(text: string) {
  return Array.from(new TextEncoder().encode(text), (byte) => byte.toString(2).padStart(8, "0")).join(" ");
}

export function binaryToText(binary: string) {
  const clean = binary.replace(/[\s,]/g, "");
  if (!clean) return "";
  if (!/^[01]*$/.test(clean)) throw new Error("二進位只能包含 0 與 1。");
  if (clean.length % 8) throw new Error("位元數必須是 8 的倍數；請確認沒有漏掉前導 0。");
  const bytes = Uint8Array.from(clean.match(/.{8}/g)!, (group) => parseInt(group, 2));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
}

/* ---------- ROT13 ---------- */

export function rot13(text: string) {
  return text.replace(/[a-z]/gi, (character) => {
    const base = character <= "Z" ? 65 : 97;
    return String.fromCharCode(((character.charCodeAt(0) - base + 13) % 26) + base);
  });
}

/* ---------- HTML entities ---------- */

const namedEntities: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " ", copy: "©", reg: "®", trade: "™", hellip: "…", mdash: "—", ndash: "–", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”", euro: "€", yen: "¥", pound: "£", middot: "·", times: "×", divide: "÷", deg: "°" };

/** Escape the five HTML-special characters; optionally also every non-ASCII character as &#…;. */
export function encodeHtmlEntities(text: string, allNonAscii = false) {
  let output = text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  if (allNonAscii) output = Array.from(output, (character) => (character.codePointAt(0)! > 126 ? `&#${character.codePointAt(0)};` : character)).join("");
  return output;
}

export function decodeHtmlEntities(text: string) {
  return text.replace(/&(#x[0-9a-f]+|#\d+|[a-z][a-z0-9]*);/gi, (match, body: string) => {
    if (body[0] === "#") {
      const code = body[1] === "x" || body[1] === "X" ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    }
    return namedEntities[body.toLowerCase()] ?? match;
  });
}

/* ---------- SPF ---------- */

/** Bilingual text for analysis output, so templated messages need no translation table. */
export type Bilingual = { zh: string; en: string };
const say = (zh: string, en: string): Bilingual => ({ zh, en });

export type Finding = { level: "ok" | "warn" | "bad"; message: Bilingual };
export type SpfTerm = { term: string; qualifier: string; mechanism: string; value: string; lookup: boolean; meaning: Bilingual };

const qualifierNames: Record<string, string> = { "+": "Pass", "-": "Fail", "~": "SoftFail", "?": "Neutral" };
const lookupMechanisms = new Set(["include", "a", "mx", "ptr", "exists", "redirect"]);
const knownMechanisms = ["ip4", "ip6", "a", "mx", "include", "exists", "ptr", "all", "redirect", "exp"];

function spfMeaning(mechanism: string, value: string): Bilingual {
  switch (mechanism) {
    case "ip4": return say(`IPv4 位址或網段 ${value}`, `IPv4 address or range ${value}`);
    case "ip6": return say(`IPv6 位址或網段 ${value}`, `IPv6 address or range ${value}`);
    case "a": return value ? say(`${value} 的 A／AAAA 記錄`, `A/AAAA records of ${value}`) : say("本網域的 A／AAAA 記錄", "This domain's A/AAAA records");
    case "mx": return value ? say(`${value} 的 MX 主機`, `MX hosts of ${value}`) : say("本網域的 MX 主機", "This domain's MX hosts");
    case "include": return say(`套用 ${value} 的 SPF 記錄`, `Apply the SPF record of ${value}`);
    case "exists": return say(`當 ${value} 有 A 記錄時符合`, `Matches when ${value} has an A record`);
    case "ptr": return say("反查 PTR 名稱（已不建議使用）", "Reverse PTR lookup (discouraged)");
    case "all": return say("其他所有來源", "Every other source");
    case "redirect": return say(`其他情況改用 ${value} 的 SPF`, `Otherwise use the SPF record of ${value}`);
    case "exp": return say(`失敗時的說明文字來自 ${value}`, `Failure explanation is taken from ${value}`);
    default: return say("無法辨識的機制", "Unrecognized mechanism");
  }
}

export function analyzeSpf(record: string) {
  const text = record.trim().replace(/^"|"$/g, "").replace(/"\s*"/g, "");
  if (!text) throw new Error("請貼上 SPF 記錄，例如 v=spf1 include:_spf.google.com ~all");
  const parts = text.split(/\s+/);
  if (parts[0].toLowerCase() !== "v=spf1") throw new Error("SPF 記錄必須以 v=spf1 開頭。");
  const findings: Finding[] = [];
  const terms: SpfTerm[] = [];
  for (const term of parts.slice(1)) {
    const match = /^([+\-~?]?)([a-z0-9]+)(?:[:=](.*))?$/i.exec(term);
    if (!match) { findings.push({ level: "bad", message: say(`無法解析的項目：${term}`, `Cannot parse term: ${term}`) }); continue; }
    const mechanism = match[2].toLowerCase();
    const value = match[3] ?? "";
    terms.push({ term, qualifier: qualifierNames[match[1] || "+"], mechanism, value, lookup: lookupMechanisms.has(mechanism), meaning: spfMeaning(mechanism, value) });
  }
  const lookups = terms.filter((term) => term.lookup).length;
  const all = terms.find((term) => term.mechanism === "all");
  const redirect = terms.find((term) => term.mechanism === "redirect");
  if (lookups > 10) findings.push({ level: "bad", message: say(`這筆記錄本身就需要 ${lookups} 次 DNS 查詢，超過 RFC 7208 的 10 次上限，收件端會回傳 PermError。`, `This record alone needs ${lookups} DNS lookups, over the RFC 7208 limit of 10, so receivers return PermError.`) });
  else findings.push({ level: lookups > 7 ? "warn" : "ok", message: say(`本層需要 ${lookups} 次 DNS 查詢（上限 10 次）。include 的記錄也會計入，實際次數可能更多。`, `This level needs ${lookups} DNS lookups (limit 10). Included records count too, so the real total may be higher.`) });
  if (!all && !redirect) findings.push({ level: "warn", message: say("沒有 all 或 redirect，未列出的來源結果為 Neutral，等於沒有限制。", "There is no all or redirect, so unlisted sources get Neutral, which restricts nothing.") });
  if (all) {
    if (all.qualifier === "Pass") findings.push({ level: "bad", message: say("+all 允許任何伺服器代表你寄信，SPF 失去作用。", "+all lets any server send as you, which defeats SPF.") });
    else if (all.qualifier === "Neutral") findings.push({ level: "warn", message: say("?all 對未列出的來源不做判斷，保護效果有限。", "?all makes no judgement on unlisted sources, giving little protection.") });
    else if (all.qualifier === "SoftFail") findings.push({ level: "ok", message: say("~all 會把未列出的來源標成 SoftFail，常見於導入期，搭配 DMARC 使用。", "~all marks unlisted sources as SoftFail. It is common during rollout and works with DMARC.") });
    else findings.push({ level: "ok", message: say("-all 明確拒絕未列出的來源。", "-all explicitly rejects unlisted sources.") });
    const index = terms.indexOf(all);
    if (terms.slice(index + 1).some((term) => term.mechanism !== "exp")) findings.push({ level: "warn", message: say("all 後面的項目永遠不會被評估，應該把 all 放在最後。", "Terms after all are never evaluated. Put all last.") });
  }
  if (all && redirect) findings.push({ level: "warn", message: say("同時有 all 時，redirect 會被忽略。", "redirect is ignored when all is present.") });
  if (terms.some((term) => term.mechanism === "ptr")) findings.push({ level: "warn", message: say("ptr 機制緩慢且不可靠，RFC 7208 建議不要使用。", "The ptr mechanism is slow and unreliable; RFC 7208 advises against it.") });
  if (terms.some((term) => !knownMechanisms.includes(term.mechanism))) findings.push({ level: "bad", message: say("含有無法辨識的機制，收件端可能回傳 PermError。", "Unrecognized mechanisms may make receivers return PermError.") });
  if (text.length > 255) findings.push({ level: "warn", message: say("單一 TXT 字串超過 255 字元，需要在 DNS 中拆成多段字串。", "A single TXT string over 255 characters must be split into several strings in DNS.") });
  return { terms, lookups, findings };
}

/* ---------- DMARC ---------- */

export type DmarcTag = { tag: string; value: string; meaning: Bilingual };

const policyName = (value: string) => ({ none: say("只監控", "monitor only"), quarantine: say("隔離", "quarantine"), reject: say("拒收", "reject") } as Record<string, Bilingual>)[value];

export function analyzeDmarc(record: string) {
  const text = record.trim().replace(/^"|"$/g, "").replace(/"\s*"/g, "");
  if (!text) throw new Error("請貼上 DMARC 記錄，例如 v=DMARC1; p=reject; rua=mailto:dmarc@example.com");
  const pairs = text.split(";").map((part) => part.trim()).filter(Boolean).map((part): [string, string] => {
    const index = part.indexOf("=");
    return index < 0 ? [part.toLowerCase(), ""] : [part.slice(0, index).trim().toLowerCase(), part.slice(index + 1).trim()];
  });
  if (pairs[0]?.[0] !== "v" || pairs[0][1] !== "DMARC1") throw new Error("DMARC 記錄必須以 v=DMARC1 開頭。");
  const map = new Map<string, string>(pairs);
  const findings: Finding[] = [];
  const meanings: Record<string, (value: string) => Bilingual> = {
    v: () => say("版本", "Version"),
    p: (value) => ({ none: say("只監控，不處理驗證失敗的郵件", "Monitor only; failing mail is not acted on"), quarantine: say("驗證失敗的郵件放進垃圾郵件匣", "Send failing mail to spam"), reject: say("直接拒收驗證失敗的郵件", "Reject failing mail") } as Record<string, Bilingual>)[value] ?? say("無效的政策值", "Invalid policy value"),
    sp: (value) => { const name = policyName(value); return name ? say(`子網域政策：${name.zh}`, `Subdomain policy: ${name.en}`) : say("無效的政策值", "Invalid policy value"); },
    pct: (value) => say(`套用政策的郵件比例：${value}%`, `Share of mail the policy applies to: ${value}%`),
    rua: (value) => say(`彙總報告寄送到 ${value}`, `Aggregate reports go to ${value}`),
    ruf: (value) => say(`失敗報告寄送到 ${value}`, `Failure reports go to ${value}`),
    adkim: (value) => (value === "s" ? say("DKIM 對齊：嚴格（網域必須完全相同）", "DKIM alignment: strict (domains must match exactly)") : say("DKIM 對齊：寬鬆（同一組織網域即可）", "DKIM alignment: relaxed (same organizational domain)")),
    aspf: (value) => (value === "s" ? say("SPF 對齊：嚴格（網域必須完全相同）", "SPF alignment: strict (domains must match exactly)") : say("SPF 對齊：寬鬆（同一組織網域即可）", "SPF alignment: relaxed (same organizational domain)")),
    fo: (value) => say(`失敗報告觸發條件：${value}`, `Failure report options: ${value}`),
    ri: (value) => say(`報告間隔 ${value} 秒`, `Report interval: ${value} seconds`),
    rf: (value) => say(`報告格式 ${value}`, `Report format: ${value}`),
  };
  const tags: DmarcTag[] = pairs.map(([tag, value]) => ({ tag, value, meaning: meanings[tag]?.(value) ?? say("無法辨識的標籤", "Unrecognized tag") }));
  const policy = map.get("p");
  if (!policy) findings.push({ level: "bad", message: say("缺少必要的 p 標籤，收件端會忽略這筆記錄。", "The required p tag is missing, so receivers ignore the record.") });
  else if (pairs[1]?.[0] !== "p") findings.push({ level: "warn", message: say("p 應該緊接在 v=DMARC1 之後。", "p should come right after v=DMARC1.") });
  if (policy === "none") findings.push({ level: "warn", message: say("p=none 只收報告、不攔截偽冒郵件。確認報告沒有問題後，逐步改成 quarantine 或 reject。", "p=none only collects reports and blocks nothing. Once reports look clean, move to quarantine or reject.") });
  if (policy === "quarantine") findings.push({ level: "ok", message: say("p=quarantine 會把驗證失敗的郵件送進垃圾郵件匣。", "p=quarantine sends failing mail to spam.") });
  if (policy === "reject") findings.push({ level: "ok", message: say("p=reject 是最強的保護，驗證失敗的郵件會被拒收。", "p=reject is the strongest protection; failing mail is rejected.") });
  if (policy && !["none", "quarantine", "reject"].includes(policy)) findings.push({ level: "bad", message: say(`p=${policy} 不是有效的政策值。`, `p=${policy} is not a valid policy.`) });
  const pct = map.get("pct");
  if (pct && pct !== "100") findings.push({ level: "warn", message: say(`pct=${pct} 代表只有部分郵件套用政策，導入完成後應改回 100。`, `pct=${pct} applies the policy to only part of your mail. Return it to 100 after rollout.`) });
  if (!map.get("rua")) findings.push({ level: "warn", message: say("沒有設定 rua，你收不到彙總報告，也就看不到誰在用你的網域寄信。", "Without rua you get no aggregate reports and cannot see who sends as your domain.") });
  for (const tag of ["rua", "ruf"]) {
    const value = map.get(tag);
    if (value && value.split(",").some((uri) => !/^mailto:/i.test(uri.trim()))) findings.push({ level: "bad", message: say(`${tag} 的每個位址都必須以 mailto: 開頭。`, `Every ${tag} address must start with mailto:.`) });
  }
  if (map.get("sp") === "none" && policy && policy !== "none") findings.push({ level: "warn", message: say("sp=none 讓子網域不受保護，攻擊者可能改用子網域偽冒。", "sp=none leaves subdomains unprotected, so attackers may spoof a subdomain instead.") });
  for (const [tag] of pairs) if (!meanings[tag]) findings.push({ level: "warn", message: say(`無法辨識的標籤：${tag}`, `Unrecognized tag: ${tag}`) });
  return { tags, policy: policy ?? "", findings };
}

/* ---------- UUID ---------- */

function uuidFromBytes(bytes: Uint8Array) {
  const hex = Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function uuidV4() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return uuidFromBytes(bytes);
}

/** UUIDv7 (RFC 9562): 48-bit Unix milliseconds followed by random bits, so values sort by creation time. */
export function uuidV7(now = Date.now()) {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let time = now;
  for (let index = 5; index >= 0; index--) { bytes[index] = time % 256; time = Math.floor(time / 256); }
  bytes[6] = (bytes[6] & 0x0f) | 0x70;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  return uuidFromBytes(bytes);
}

export function inspectUuid(value: string) {
  const clean = value.trim().replace(/^urn:uuid:/i, "").replace(/[{}]/g, "").toLowerCase();
  if (!/^[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}$/.test(clean)) throw new Error("這不是有效的 UUID 格式（32 個 Hex 字元，通常以 8-4-4-4-12 分段）。");
  const hex = clean.replace(/-/g, "");
  const version = parseInt(hex[12], 16);
  const variantBits = parseInt(hex[16], 16);
  const variant = variantBits >= 0xe ? say("保留（未來使用）", "Reserved (future use)") : variantBits >= 0xc ? say("Microsoft GUID（舊式）", "Microsoft GUID (legacy)") : variantBits >= 0x8 ? say("RFC 9562", "RFC 9562") : say("NCS（舊式）", "NCS (legacy)");
  let time = "";
  if (version === 7) time = new Date(parseInt(hex.slice(0, 12), 16)).toISOString();
  if (version === 1) {
    const ticks = BigInt(`0x${hex.slice(13, 16)}${hex.slice(8, 12)}${hex.slice(0, 8)}`);
    time = new Date(Number((ticks - 122192928000000000n) / 10000n)).toISOString();
  }
  const descriptions: Record<number, Bilingual> = { 1: say("時間＋MAC 位址", "Time and MAC address"), 3: say("名稱的 MD5", "MD5 of a name"), 4: say("隨機", "Random"), 5: say("名稱的 SHA-1", "SHA-1 of a name"), 6: say("重新排序的時間", "Reordered time"), 7: say("Unix 毫秒時間＋隨機", "Unix milliseconds plus random"), 8: say("自訂", "Custom") };
  return { uuid: uuidFromBytes(Uint8Array.from(hex.match(/../g)!, (pair) => parseInt(pair, 16))), version, kind: descriptions[version] ?? say("未知", "Unknown"), variant, time, nil: /^0+$/.test(hex), max: /^f+$/.test(hex) };
}

/* ---------- JSON ---------- */

/** Index of the first JSON syntax error, found with a small validating scanner (engines differ in what they report). */
function jsonErrorIndex(text: string) {
  let index = 0;
  const fail = () => { throw index; };
  const space = () => { while (/\s/.test(text[index] ?? "")) index++; };
  const literal = (word: string) => { if (text.startsWith(word, index)) index += word.length; else fail(); };
  const string = () => {
    index++;
    while (index < text.length && text[index] !== "\"") {
      if (text[index] === "\\") { index++; if (!/["\\/bfnrtu]/.test(text[index] ?? "")) fail(); if (text[index] === "u") { if (!/^[0-9a-f]{4}$/i.test(text.slice(index + 1, index + 5))) fail(); index += 4; } }
      else if (text.charCodeAt(index) < 0x20) fail();
      index++;
    }
    if (text[index] !== "\"") fail();
    index++;
  };
  const value = (): void => {
    space();
    const character = text[index];
    if (character === "{") {
      index++; space();
      if (text[index] === "}") { index++; return; }
      for (;;) { space(); if (text[index] !== "\"") fail(); string(); space(); if (text[index] !== ":") fail(); index++; value(); space(); if (text[index] === ",") { index++; continue; } if (text[index] === "}") { index++; return; } fail(); }
    }
    if (character === "[") {
      index++; space();
      if (text[index] === "]") { index++; return; }
      for (;;) { value(); space(); if (text[index] === ",") { index++; continue; } if (text[index] === "]") { index++; return; } fail(); }
    }
    if (character === "\"") return string();
    if (character === "t") return literal("true");
    if (character === "f") return literal("false");
    if (character === "n") return literal("null");
    const number = /^-?(?:0|[1-9]\d*)(?:\.\d+)?(?:[eE][+-]?\d+)?/.exec(text.slice(index));
    if (!number) fail();
    index += number![0].length;
  };
  try { value(); space(); if (index < text.length) fail(); return -1; } catch (position) { return typeof position === "number" ? position : -1; }
}

/** Parse JSON and report the line and column of a syntax error. */
export function parseJsonWithPosition(text: string) {
  try {
    return JSON.parse(text) as unknown;
  } catch {
    const index = jsonErrorIndex(text);
    if (index >= 0) {
      const before = text.slice(0, index);
      const line = before.split("\n").length;
      const column = index - before.lastIndexOf("\n");
      throw new Error(`JSON 格式錯誤：第 ${line} 行第 ${column} 個字元附近。`);
    }
    throw new Error("JSON 格式錯誤，請檢查引號、逗號與括號是否成對。");
  }
}

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value && typeof value === "object") return Object.fromEntries(Object.keys(value as Record<string, unknown>).sort().map((key) => [key, sortKeys((value as Record<string, unknown>)[key])]));
  return value;
}

export function formatJson(text: string, indent: number | "tab" = 2, sort = false) {
  const value = parseJsonWithPosition(text);
  return JSON.stringify(sort ? sortKeys(value) : value, null, indent === "tab" ? "\t" : indent);
}

export function minifyJson(text: string) {
  return JSON.stringify(parseJsonWithPosition(text));
}
