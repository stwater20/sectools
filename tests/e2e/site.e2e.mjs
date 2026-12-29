// Browser end-to-end tests against the static export in out/.
// Run `npm run build` first, then `npm run test:e2e`.
import assert from "node:assert/strict";
import { createReadStream, existsSync, readdirSync, statSync } from "node:fs";
import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { guides } from "../../lib/guides.ts";
import { lessons } from "../../lib/learning.ts";
import { recipePresets } from "../../lib/recipe-presets.ts";
import { workflows } from "../../lib/workflows.ts";
import { toolCatalog } from "../../lib/tool-catalog.ts";
import { translate } from "../../lib/translate.ts";
import { encodeWav, synthesizeDtmf } from "../../lib/media-utils.ts";

const outDir = fileURLToPath(new URL("../../out/", import.meta.url));
if (!existsSync(join(outDir, "index.html"))) throw new Error("out/ is missing; run `npm run build` first.");
const types = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".txt": "text/plain", ".xml": "application/xml", ".webmanifest": "application/manifest+json", ".woff2": "font/woff2" };
const server = createServer((request, response) => {
  let path = normalize(decodeURIComponent(new URL(request.url, "http://x").pathname)).replace(/^([/\\])+/, "");
  let file = join(outDir, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, "index.html");
  const found = existsSync(file) && file.startsWith(outDir);
  if (!found) file = join(outDir, "404.html");
  response.writeHead(found ? 200 : 404, { "content-type": types[extname(file)] ?? "application/octet-stream" });
  createReadStream(file).pipe(response);
});
await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const B = `http://127.0.0.1:${server.address().port}`;
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {});
const failures = [];
const checkFilter = process.env.E2E_FILTER ? new RegExp(process.env.E2E_FILTER) : null;
async function check(name, fn) {
  if (checkFilter && !checkFilter.test(name)) return;
  try { await fn(); console.log(`✓ ${name}`); } catch (error) { failures.push(`${name}: ${error.message}`); console.log(`✗ ${name}: ${error.message}`); }
}

// --- Every tool returns correct results without network requests ---
const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
ctx.setDefaultTimeout(15_000);
await ctx.grantPermissions(["clipboard-read", "clipboard-write"]);
const ta = (p, n = 0) => p.locator(".workbench textarea").nth(n);
const inp = (p, n = 0) => p.locator(".workbench input:not([type=checkbox]):not([type=range]):not([type=file])").nth(n);
// Specs are written with the Chinese UI text. On English pages, labels and expected text go through the
// same dictionary the site uses; a few composite labels (built from several t() calls) are mapped here.
const cjk = /[\u3400-\u9fff]/;
const composite = { "計算雜湊": "Calculate hash", "計算 SRI": "Calculate SRI", "產生 HOTP": "Generate HOTP", "產生 TOTP": "Generate TOTP", "高風險": "High risk", "1 個字串": "1 strings", "個注意事項": "findings", "注意事項": "findings", "找到": "Found", "不一致": "don't match", "重合指數": "Index of coincidence" };
const localeOf = (p) => (new URL(p.url()).pathname.startsWith("/en/") ? "en" : "zh");
const label = (p, text) => (localeOf(p) === "en" && cjk.test(text) ? composite[text] ?? translate("en", text) : text);
const click = (p, name) => p.locator(".workbench").getByRole("button", { name: label(p, name), exact: true }).first().click();
const file = (p, name, bytes) => p.locator(".workbench input[type=file]").setInputFiles({ name, mimeType: "application/octet-stream", buffer: Buffer.from(bytes) });
async function has(p, text) {
  text = label(p, text);
  const deadline = Date.now() + 3000;
  while (Date.now() < deadline) {
    const body = await p.locator(".workbench").innerText();
    const values = await p.locator(".workbench textarea").evaluateAll((els) => els.map((e) => e.value).join("\n"));
    if (body.includes(text) || values.includes(text)) return;
    await p.waitForTimeout(100);
  }
  throw new Error(`expected "${text}"`);
}

const specs = {
  "flag-checker": async (p) => {
    await ta(p).fill("flag{private\u200btest}\n");
    await has(p, "U+200B");
    const summary = JSON.parse(await p.locator(".workbench details pre").first().textContent());
    assert.equal(summary.positions[0].byteOffset, 12);
    assert.ok(!JSON.stringify(summary).includes("private"));
    await ta(p).fill("flag{valid}");
    await has(p, localeOf(p) === "en" ? "Format matches" : "格式符合");
  },
  "file-diff": async (p) => {
    const files = p.locator(".workbench input[type=file]");
    for (const [i, value] of ["ABCD", "AXCDE"].entries()) {
      await files.nth(i).setInputFiles({ name: "personal" + i + ".txt", mimeType: "text/plain", buffer: Buffer.from(value) });
    }
    await has(p, "0x04");
    const summary = JSON.parse(await p.locator(".workbench details pre").first().textContent());
    assert.equal(summary.changedBytes, 2);
    assert.ok(!JSON.stringify(summary).includes("personal"));
  },
  "countdown-timer": async (p) => {
    const en = localeOf(p) === "en";
    const button = (zh, english) => p.locator(".workbench").getByRole("button", { name: en ? english : zh, exact: true });
    await p.getByLabel(en ? "Minutes" : "分鐘", { exact: true }).fill("0");
    await p.getByLabel(en ? "Seconds" : "秒", { exact: true }).fill("2");
    await button("開始", "Start").click();
    await p.waitForFunction(() => document.querySelector(".timer-digits").textContent === "00:00:00");
    assert.match(await p.locator(".timer-status").innerText(), en ? /Time is up/ : /時間到/);
    await button("重設", "Reset").click();
    await p.getByLabel(en ? "Minutes" : "分鐘", { exact: true }).fill("1");
    await button("開始", "Start").click();
    await button("暫停", "Pause").click();
    const paused = await p.locator(".timer-digits").innerText();
    await p.waitForTimeout(1100);
    assert.equal(await p.locator(".timer-digits").innerText(), paused);
    await button("繼續", "Resume").click();
    await p.reload({ waitUntil: "networkidle" });
    assert.match(await p.locator(".timer-status").innerText(), en ? /Running/ : /計時中/);
    await button("全螢幕", "Fullscreen").click();
    await p.locator(".timer-stage.is-presenting").waitFor();
    await button("離開全螢幕", "Exit fullscreen").click();
    await p.locator(".timer-stage:not(.is-presenting)").waitFor();
    await button("重設", "Reset").click();
    await button("指定結束", "End time").click();
    await p.locator(".daily-settings input[type=time]").fill("00:00");
    await button("開始", "Start").click();
    await p.locator(".error-notice").waitFor();
  },
  "stopwatch": async (p) => {
    const en = localeOf(p) === "en";
    const button = (zh, english) => p.locator(".workbench").getByRole("button", { name: en ? english : zh, exact: true });
    await button("開始", "Start").click();
    await p.waitForFunction(() => document.querySelector(".timer-digits").textContent !== "00:00:00.00");
    await button("記圈", "Lap").click();
    assert.equal(await p.locator(".lap-list li").count(), 1);
    await button("暫停", "Pause").click();
    const paused = await p.locator(".timer-digits").innerText();
    await p.waitForTimeout(200);
    assert.equal(await p.locator(".timer-digits").innerText(), paused);
    await button("重設", "Reset").click();
    assert.equal(await p.locator(".timer-digits").innerText(), "00:00:00.00");
    assert.equal(await p.locator(".lap-list li").count(), 0);
  },
  "random-picker": async (p) => {
    const en = localeOf(p) === "en";
    const button = (zh, english) => p.locator(".workbench").getByRole("button", { name: en ? english : zh, exact: true });
    await ta(p).fill("Alice\nBob\nAlice\nCara");
    await inp(p).fill("3");
    await button("抽出結果", "Draw winners").click();
    assert.deepEqual((await p.locator(".draw-result li").allTextContents()).sort(), ["Alice", "Bob", "Cara"]);
    await button("抽出結果", "Draw winners").click();
    await p.locator(".error-notice").waitFor();
    await button("隨機分組", "Make groups").click();
    await button("開始分組", "Create groups").click();
    assert.equal(await p.locator(".draw-result__group").count(), 2);
    assert.equal(await p.locator(".draw-result li").count(), 3);
  },
  "dice-roller": async (p) => {
    const en = localeOf(p) === "en";
    await p.getByRole("button", { name: en ? "Roll dice" : "擲骰子", exact: true }).click();
    const values = await p.locator(".die").evaluateAll((items) => items.map((item) => Number(item.getAttribute("aria-label"))));
    assert.equal(values.length, 2);
    assert.ok(values.every((value) => value >= 1 && value <= 6));
    assert.ok((await p.locator(".dice-total").innerText()).endsWith(String(values.reduce((sum, value) => sum + value, 0))));
    await p.locator(".daily-settings select").selectOption("2");
    await p.getByRole("button", { name: en ? "Flip coins" : "擲硬幣", exact: true }).click();
    assert.equal(await p.locator(".die--coin").count(), 2);
    assert.equal(await p.locator(".roll-history li").count(), 2);
  },

  "md5-generator": async (p) => { await ta(p).fill("abc"); await has(p, "900150983cd24fb0d6963f7d28e17f72"); await file(p, "a.txt", "abc"); await has(p, "a.txt"); },
  "sha256-generator": async (p) => { await ta(p).fill("abc"); await has(p, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"); },
  "base32-codec": async (p) => { await ta(p).fill("flag"); await click(p, "編碼"); await has(p, "MZWGCZY="); await ta(p).fill("MZWGCZY="); await click(p, "解碼"); await has(p, "flag"); },
  "base58-codec": async (p) => { await ta(p).fill("hello"); await click(p, "編碼"); await has(p, "Cn8eVZg"); },
  "hex-codec": async (p) => { await ta(p).fill("0x66 6c:61,67"); await click(p, "解碼"); await has(p, "flag"); await ta(p).fill("資"); await click(p, "編碼"); await has(p, "e8 b3 87"); },
  "binary-text-converter": async (p) => { await ta(p).fill("Hi"); await click(p, "編碼"); await has(p, "01001000 01101001"); },
  "html-entity-codec": async (p) => { await ta(p).fill("<b>"); await click(p, "編碼"); await has(p, "&lt;b&gt;"); await ta(p).fill("&#36039;&#x5B89;"); await click(p, "解碼"); await has(p, "資安"); },
  "rot13": async (p) => { await ta(p).fill("synt{ebg13}"); await click(p, "轉換 ROT13"); await has(p, "flag{rot13}"); },
  "spf-record-analyzer": async (p) => { await ta(p).fill("v=spf1 include:_spf.google.com +all"); await click(p, "分析 SPF"); await has(p, "_spf.google.com"); await has(p, "+all"); },
  "dmarc-record-analyzer": async (p) => { await ta(p).fill("v=DMARC1; p=none"); await click(p, "分析 DMARC"); await has(p, "p=none"); await has(p, "rua"); },
  "json-formatter": async (p) => { await ta(p).fill('{"b":1,"a":true}'); await click(p, "格式化"); await has(p, '"b": 1'); await ta(p).fill("[1,]"); await click(p, "格式化"); await has(p, "JSON"); },
  "regex-tester": async (p) => { await has(p, "flag{regex_works}"); await inp(p).fill("(a+)+$"); await ta(p).fill(`${"a".repeat(40)}!`); await has(p, "ReDoS"); },
  "uuid-generator": async (p) => { await click(p, "產生 UUID"); await inp(p, 1).fill("017f22e2-79b0-7cc3-98c4-dc0c0c07398f"); await has(p, "2022-02-22T19:22:22.000Z"); },
  "bitcoin-address-validator": async (p) => { await ta(p).fill("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa\nbc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5"); await click(p, "驗證地址"); await has(p, "62e907b15cbf27d5425399ebf6f0fb50ebb88f18"); await has(p, "無效地址"); },
  "bitcoin-hash-calculator": async (p) => { await ta(p).fill("hello"); await has(p, "9595c9df90075148eb06860365df33584b75bff782a510c6cd4883a419833d50"); },
  "base64-codec": async (p) => { await ta(p).fill("你好 SecTools"); await click(p, "編碼"); await has(p, "5L2g5aW9IFNlY1Rvb2xz"); await ta(p).fill("5L2g5aW9"); await click(p, "解碼"); await has(p, "你好"); },
  "url-codec": async (p) => { await ta(p).fill("a b&c=中"); await click(p, "編碼"); await has(p, "a%20b%26c%3D%E4%B8%AD"); },
  "hash-generator": async (p) => { await ta(p).fill("abc"); await click(p, "計算雜湊"); await has(p, "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad"); },
  "sri-generator": async (p) => { await ta(p).fill("alert(1)"); await click(p, "計算 SRI"); await has(p, "sha384-HT2E9NfWiuQ/w1PRai+hTyqW16NIoCGA/m8VQDUopfAtcz6YQjtsMmQd5uRbVDpW"); },
  "hmac-generator": async (p) => { await ta(p).fill("The quick brown fox jumps over the lazy dog"); await inp(p).fill("key"); await click(p, "產生 HMAC"); await has(p, "f7bc83f430538424b13298e6aa6fb143ef4d59a14946175997479dbc2d1a3cd8"); },
  "jwt-decoder": async (p) => { await ta(p).fill("eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiZXhwIjoxNTE2MjM5MDIyfQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c"); await click(p, "安全解碼"); await has(p, "John Doe"); await has(p, "已過期"); },
  "jwt-signature-verifier": async (p) => { await click(p, "驗證 JWT 簽章"); await has(p, "簽章有效"); await ta(p, 1).fill("wrong-secret"); await click(p, "驗證 JWT 簽章"); await has(p, "簽章無效"); },
  "password-generator": async (p) => { await click(p, "產生安全密碼"); const pw = await p.locator(".password-result code").innerText(); if (pw.length !== 24) throw new Error(`length ${pw.length}`); },
  "password-strength": async (p) => { await inp(p).fill("password"); await has(p, "弱"); await inp(p).fill("v9#Lq2!xT7@pZr4$Wm8&"); await has(p, "非常強"); },
  "otp-generator": async (p) => { await click(p, "HOTP（Counter 型）"); await inp(p, 0).fill("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"); await inp(p, 1).fill("1"); await click(p, "產生 HOTP"); await has(p, "287082"); await click(p, "TOTP（時間型）"); await inp(p, 0).fill("GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ"); await click(p, "產生 TOTP"); await has(p, "ONE-TIME PASSWORD"); },
  "ioc-extractor": async (p) => { await ta(p).fill("C2 at 8.8.8.8 and hxxp://evil[.]example.com/a, mail bad@phish.test, md5 5d41402abc4b2a76b9719d911017c592"); await click(p, "擷取 IOC"); await has(p, "8.8.8.8"); await has(p, "bad@phish.test"); await has(p, "5d41402abc4b2a76b9719d911017c592"); },
  "url-defanger": async (p) => { await ta(p).fill("https://evil.com/x"); await click(p, "Defang"); await has(p, "hxxps"); await has(p, "evil[.]com"); await ta(p).fill("hxxps://evil[.]com"); await click(p, "Refang"); await has(p, "https://evil.com"); },
  "entropy-calculator": async (p) => { await ta(p).fill("aaaa"); await has(p, "0.0000"); await ta(p).fill("abcd"); await has(p, "2.0000"); },
  "cidr-calculator": async (p) => { await click(p, "計算網段"); await has(p, "192.168.10.255"); await has(p, "254"); await inp(p).fill("10.0.0.1/33"); await click(p, "計算網段"); await p.locator(".error-notice").waitFor(); },
  "ip-address-converter": async (p) => { await inp(p).fill("192.168.1.1"); await click(p, "解析與轉換"); await has(p, "3232235777"); await has(p, "1.1.168.192.in-addr.arpa"); },
  "ipv6-cidr-calculator": async (p) => { await click(p, "計算 IPv6 網段"); await has(p, "2001:db8:1234:5678::/64"); await has(p, "8.7.6.5.4.3.2.1.8.b.d.0.1.0.0.2.ip6.arpa"); },
  "ipv4-cidr-aggregator": async (p) => { await click(p, "合併 CIDR 清單"); await has(p, "10.0.0.0/24"); await has(p, "192.0.2.10/32"); },
  "cvss-calculator": async (p) => { await has(p, "9.8"); await has(p, "CVSS:3.1/AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H"); await p.locator(".cvss-controls fieldset").nth(0).getByRole("button", { name: "Physical" }).click(); await has(p, "6.8"); },
  "security-headers-analyzer": async (p) => { await ta(p).fill("HTTP/2 200\nStrict-Transport-Security: max-age=63072000; includeSubDomains; preload\nContent-Security-Policy: default-src 'self'\nX-Content-Type-Options: nosniff"); await click(p, "分析安全標頭"); await has(p, "/ 100"); await has(p, "Strict-Transport-Security"); },
  "csp-policy-analyzer": async (p) => { await click(p, "深度分析 CSP"); await has(p, "Grade"); await has(p, "script-src"); },
  "http-message-parser": async (p) => { await ta(p).fill("POST /login?next=%2Fadmin HTTP/1.1\nHost: example.test\nContent-Type: application/x-www-form-urlencoded\nContent-Length: 20\n\nuser=admin&pass=test"); await click(p, "解析 HTTP 訊息"); await has(p, "HTTP REQUEST"); await has(p, "POST"); await has(p, "/admin"); },
  "dns-message-decoder": async (p) => { await click(p, "解碼 DNS 封包"); await has(p, "www.example.com"); await has(p, "93.184.216.34"); },
  "email-header-analyzer": async (p) => { await ta(p).fill("Received: from mail.example.com by mx.test\nAuthentication-Results: mx.test; spf=pass smtp.mailfrom=example.com; dkim=fail; dmarc=pass\nFrom: Alice <alice@example.com>\nReply-To: attacker@evil.test\nSubject: Invoice\nDate: Mon, 1 Jan 2024 00:00:00 +0000\nMessage-ID: <1@example.com>"); await click(p, "分析郵件標頭"); await has(p, "SPF"); await has(p, "alice@example.com"); await has(p, "attacker@evil.test"); },
  "file-signature-checker": async (p) => { await file(p, "image.jpg", [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0x0d, 0x49, 0x48, 0x44, 0x52]); await has(p, "PNG"); await has(p, "不一致"); },
  "pcap-summary-analyzer": async (p) => { await click(p, "載入內建 DNS／UDP 範例"); await has(p, "built-in-dns-sample.pcap"); await has(p, "192.0.2.1"); },
  "string-extractor": async (p) => { await file(p, "bin.dat", [0, 1, 2, ...Buffer.from("hello-secret-string"), 0, 255, ...Buffer.from("abc"), 0]); await has(p, "hello-secret-string"); await has(p, "1 個字串"); },
  "timestamp-decoder": async (p) => { await inp(p).fill("1723948800"); await click(p, "解碼時間"); await has(p, "2024-08-18T02:40:00.000Z"); await p.locator(".workbench select").selectOption("filetime"); await inp(p).fill("116444736000000000"); await click(p, "解碼時間"); await has(p, "1970-01-01T00:00:00.000Z"); },
  "secret-scanner": async (p) => { await ta(p).fill("aws_key = AKIAIOSFODNN7EXAMPLE\nfoo = bar"); await has(p, "找到"); await has(p, "L1"); },
  "hash-identifier": async (p) => { await inp(p).fill("5d41402abc4b2a76b9719d911017c592"); await has(p, "MD5"); await inp(p).fill("$2b$12$abcdefghijklmnopqrstuuJ9qOZ6l7F4Wv5yG2z9Q8m1aB2cD3eF4"); await has(p, "bcrypt"); },
  "hex-viewer": async (p) => { await file(p, "abc.txt", Buffer.from("ABC")); await has(p, "41 42 43"); },
  "url-risk-analyzer": async (p) => { await inp(p).fill("https://account.example@evil.test/login"); await click(p, "拆解 URL"); await has(p, "evil.test"); await has(p, "注意事項"); },
  "chmod-calculator": async (p) => { await has(p, "rwxr-xr-x"); await inp(p).fill("4777"); await has(p, "安全提醒"); },
  "xor-tool": async (p) => { await ta(p).fill("Hello"); await inp(p).fill("k"); await click(p, "執行重複 XOR"); await has(p, "230e070704"); await ta(p).fill(Buffer.from("flag{x0r_is_fun}").map((b) => b ^ 0x5a).toString("hex")); await click(p, "Single-byte 暴力枚舉"); const top = await p.locator(".candidate-list > div").first().innerText(); if (!top.includes("flag{x0r_is_fun}") || !top.includes("0x5a")) throw new Error(`top candidate: ${top}`); },
  "caesar-bruteforce": async (p) => { await ta(p).fill("Uryyb Jbeyq"); await has(p, "Hello World"); },
  "base-ascii-converter": async (p) => { await ta(p).fill("ff 10"); await click(p, "轉換進位"); await has(p, "255 16"); await ta(p).fill("66 6c 61 67"); await click(p, "數值 → ASCII"); await has(p, "flag"); },
  "integer-packer": async (p) => { await inp(p).fill("4198400"); await click(p, "Pack"); await has(p, "00 10 40 00 00 00 00 00"); await inp(p).fill("00 10 40 00 00 00 00 00"); await click(p, "Unpack"); await has(p, "4198400"); },
  "rsa-math-helper": async (p) => { await inp(p, 0).fill("12"); await inp(p, 1).fill("18"); await click(p, "GCD(A, B)"); await has(p, "6"); await inp(p, 0).fill("3"); await inp(p, 1).fill("11"); await click(p, "A⁻¹ mod B"); await has(p, "4"); await inp(p, 0).fill("4"); await inp(p, 1).fill("13"); await inp(p, 2).fill("497"); await click(p, "Aᴮ mod M"); await has(p, "445"); },
  "unicode-escape-codec": async (p) => { await ta(p).fill("\\u0066\\u006c\\u0061\\u0067"); await click(p, "解碼"); await has(p, "flag"); },
  "layered-decoder": async (p) => { await ta(p).fill("%5A%6D%78%68%5A%77%3D%3D"); await click(p, "自動逐層解碼"); await has(p, "flag"); },
  "vigenere-cipher": async (p) => { await click(p, "載入範例"); await click(p, "自動破解 Key"); await has(p, "SECTOOLS"); await has(p, "flag{vigenere_cracked}"); },
  "classic-ciphers": async (p) => {
    await click(p, "載入範例"); await click(p, "轉換（加解密相同）"); await has(p, "flag{atbash_mirror}");
    await click(p, "ROT47"); await click(p, "載入範例"); await click(p, "轉換（加解密相同）"); await has(p, "flag{rot47_shifts_symbols}");
    await click(p, "Affine"); await click(p, "載入範例"); await click(p, "暴力枚舉"); await has(p, "flag{affine_cipher} the key was easy to find");
    await click(p, "Rail Fence"); await click(p, "載入範例"); await click(p, "暴力枚舉"); await has(p, "WEAREDISCOVEREDFLEEATONCE");
    await click(p, "Bacon"); await click(p, "載入範例"); await click(p, "解密"); await has(p, "FLAG");
  },
  "morse-code": async (p) => { await click(p, "載入範例"); await click(p, "解碼摩斯碼"); await has(p, "FLAG MORSE IS FUN"); await ta(p).fill("SOS"); await click(p, "文字轉摩斯碼"); await has(p, "... --- ..."); },
  "base-family-codec": async (p) => { await click(p, "載入範例"); await click(p, "解碼"); await has(p, "flag{base58_rocks}"); await ta(p).fill("JBSWY3DPEBLW64TMMQ======"); await click(p, "自動辨識"); await has(p, "Hello World"); },
  "frequency-analysis": async (p) => { await click(p, "載入範例"); await has(p, "ROT 13"); await has(p, "重合指數"); },
  "rsa-solver": async (p) => { await click(p, "載入範例"); await click(p, "自動求解"); await has(p, "Fermat"); await has(p, "flag!"); },
  "brainfuck-interpreter": async (p) => { await click(p, "載入範例"); await click(p, "執行"); await has(p, "Hello World!"); await ta(p).fill("Ook. Ook? Ook. Ook. Ook! Ook."); await click(p, "執行"); await has(p, "已將 Ook! 轉為 Brainfuck"); },
  "jwt-forger": async (p) => {
    await click(p, "載入範例"); await click(p, "產生 JWT");
    const token = await p.locator(".workbench .result-block code").innerText();
    const [header, payload, signature] = token.split(".");
    const decode = (part) => JSON.parse(Buffer.from(part, "base64url").toString());
    if (decode(header).alg !== "none" || decode(payload).role !== "admin" || signature !== "") throw new Error(`unexpected token ${token}`);
    await p.locator(".workbench select").selectOption("HS256"); await inp(p, 0).fill("secret"); await click(p, "產生 JWT");
    await has(p, "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9");
    await click(p, "載入 Header／Payload"); await has(p, "\"role\": \"user\"");
  },
  "lsb-steganography": async (p) => {
    const png = await p.evaluate(() => {
      const canvas = document.createElement("canvas"); canvas.width = 32; canvas.height = 32;
      const context = canvas.getContext("2d"); const image = context.createImageData(32, 32);
      const message = new TextEncoder().encode("flag{lsb_found}"); let bit = 0;
      for (let index = 0; index < image.data.length; index += 4) {
        for (let channel = 0; channel < 3; channel += 1) {
          const byte = message[Math.floor(bit / 8)] ?? 0;
          image.data[index + channel] = 0x80 | ((byte >> (7 - (bit % 8))) & 1); bit += 1;
        }
        image.data[index + 3] = 255;
      }
      context.putImageData(image, 0, 0);
      return canvas.toDataURL("image/png").split(",")[1];
    });
    await p.locator(".workbench input[type=file]").setInputFiles({ name: "stego.png", mimeType: "image/png", buffer: Buffer.from(png, "base64") });
    await has(p, "flag{lsb_found}");
  },
  "qr-code-decoder": async (p) => {
    await p.locator(".workbench input[type=file]").setInputFiles({ name: "qr.png", mimeType: "image/png", buffer: await readFile(new URL("./fixtures/qr-flag.png", import.meta.url)) });
    await has(p, "flag{qr_decoded_locally}");
  },
  "hidden-data-scanner": async (p) => {
    const bytes = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82, 0x50, 0x4b, 0x03, 0x04, ...Buffer.from("flag{hidden_zip}")];
    await file(p, "image.png", bytes); await has(p, "ZIP archive"); await has(p, "IEND 之後有額外資料"); await has(p, "flag{hidden_zip}");
  },
  "symmetric-cipher": async (p) => {
    await click(p, "載入範例"); await click(p, "解密"); await has(p, "flag{aes_cbc_decrypted}");
    await click(p, "RC4"); await inp(p, 0).fill("Key"); await ta(p, 0).fill("Plaintext"); await p.locator(".workbench select").nth(1).selectOption("text"); await p.locator(".workbench select").nth(2).selectOption("hex"); await click(p, "加密"); await has(p, "bbf316e8d940af0ad3");
    await click(p, "DES"); await inp(p, 0).fill("short"); await click(p, "加密"); await p.locator(".error-notice").waitFor();
  },
  "cyclic-pattern": async (p) => { await click(p, "產生 Pattern"); await has(p, "aaaabaaacaaadaaaeaaa"); await click(p, "載入範例"); await has(p, "44"); await inp(p, 1).fill("0x6161616161616164"); await click(p, "64 位元（n = 8）"); await click(p, "計算 Offset"); await has(p, "24"); },
  "compression-codec": async (p) => {
    await click(p, "載入範例"); await click(p, "解壓縮"); await has(p, "flag{zlib_inflated}");
    await file(p, "flag.gz", Buffer.from("1f8b08000000000000034bcb494caf4eafca2ca80500c02e8cdf0a000000", "hex")); await has(p, "flag{gzip}");
  },
  "zip-inspector": async (p) => {
    await click(p, "載入範例"); await has(p, "偽加密"); await has(p, "Hint: is it really encrypted?");
    await p.locator(".zip-table > div").nth(2).getByRole("button", { name: label(p, "預覽"), exact: true }).click(); await has(p, "flag{pseudo_encryption_is_not_encryption}");
    await p.locator(".workbench input[type=file]").setInputFiles({ name: "encrypted.zip", mimeType: "application/zip", buffer: await readFile(new URL("./fixtures/encrypted.zip", import.meta.url)) });
    await has(p, "已加密"); await click(p, "字典攻擊"); await has(p, "letmein"); await has(p, "flag{zipcrypto_cracked}");
  },
  "png-crc-fixer": async (p) => {
    await click(p, "載入範例"); await has(p, "IHDR CRC 錯誤：寬高可能被竄改"); await has(p, "360 × 160");
    await click(p, "修復並預覽"); await p.locator(".workbench canvas:not([hidden])").waitFor();
    const size = await p.locator(".workbench canvas").evaluate((canvas) => `${canvas.width}x${canvas.height}`); if (size !== "360x160") throw new Error(`repaired size ${size}`);
    await p.locator(".workbench input[type=file]").setInputFiles({ name: "short.png", mimeType: "image/png", buffer: await readFile(new URL("./fixtures/short-height.png", import.meta.url)) }); await has(p, "120 × 60");
  },
  "exif-viewer": async (p) => {
    await click(p, "載入範例"); await has(p, "iPhone 15 Pro"); await has(p, "25.033964, 121.564468"); await has(p, "flag{exif_metadata_leaks_location}");
    await p.locator(".workbench input[type=file]").setInputFiles({ name: "exif.jpg", mimeType: "image/jpeg", buffer: await readFile(new URL("./fixtures/exif.jpg", import.meta.url)) }); await has(p, "flag{user_comment}"); await has(p, "-33.856944, -70.168056");
  },
  "audio-spectrogram": async (p) => {
    await click(p, "載入範例"); await has(p, "8675309#");
    await file(p, "tones.wav", encodeWav(synthesizeDtmf("1337", 44100), 44100)); await has(p, "44,100 Hz"); await has(p, "1337");
    const width = await p.locator(".workbench canvas").evaluate((canvas) => canvas.width); if (width < 10) throw new Error(`spectrogram width ${width}`);
  },
  "recipe-chain": async (p) => {
    await click(p, "載入範例"); await has(p, "flag{recipe_chaining_works}");
    const remove = () => p.locator(".recipe-steps li").first().getByRole("button", { name: label(p, "移除"), exact: true }).click();
    await ta(p, 0).fill("synt{ebg13_va_n_erpvcr}"); await remove(); await remove(); await remove();
    await click(p, "+ ROT13／Caesar"); await has(p, "flag{rot13_in_a_recipe}");
    await click(p, "複製分享連結"); const link = await p.evaluate(() => navigator.clipboard.readText());
    if (!link.includes("#recipe=")) throw new Error(`share link ${link}`);
    await remove(); await ta(p, 0).fill("synt{funerq}"); await p.evaluate((url) => { window.location.hash = new URL(url).hash; }, link); await has(p, "flag{shared}");
    const fresh = await p.context().newPage(); await fresh.goto(link, { waitUntil: "networkidle" });
    await fresh.locator(".workbench textarea").first().fill("synt{bcrarq}"); await has(fresh, "flag{opened}"); await fresh.close();
  },
  "php-unserialize": async (p) => {
    await click(p, "載入範例"); await has(p, "\"isAdmin\": false"); await has(p, "User");
    const json = await ta(p, 1).inputValue(); await ta(p, 1).fill(json.replace('"isAdmin": false', '"isAdmin": true').replace('"guest"', '"Ádmín"'));
    await click(p, "重新序列化"); await has(p, 'O:4:"User":3:{s:4:"name";s:7:"Ádmín";s:7:"isAdmin";b:1;');
    await ta(p, 0).fill('s:5:"abc";'); await click(p, "解析資料"); await p.locator(".error-notice").waitFor();
  },
  "pickle-analyzer": async (p) => {
    await click(p, "載入範例"); await has(p, "posix.system"); await has(p, "STACK_GLOBAL"); await has(p, "高風險");
    await ta(p, 0).fill(Buffer.from([0x80, 0x04, 0x4b, 0x2a, 0x2e]).toString("base64")); await click(p, "靜態分析"); await has(p, "沒有任何匯入，只有純資料"); await has(p, "BININT1");
  },
  "path-traversal-analyzer": async (p) => { await click(p, "分析 Path Traversal"); await has(p, "高風險"); await has(p, "etc/passwd"); },
};


for (const [locale, prefix] of [["zh", ""], ["en", "/en"]]) for (const tool of toolCatalog) {
  await check(`tool ${tool.slug}${locale === "en" ? " (en)" : ""}`, async () => {
    if (!specs[tool.slug]) throw new Error("no e2e spec for this tool");
    const page = await ctx.newPage();
    const errors = [];
    const requests = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    await page.goto(`${B}${prefix}/${tool.slug}/`, { waitUntil: "networkidle" });
    // Next.js fetches chunks and link prefetches with GET, and probes static routes with HEAD after reload.
    // Permit HEAD only for an existing static page without a query or body; reject other writes and external requests.
    page.on("request", (r) => {
      const url = new URL(r.url());
      const staticHead = r.method() === "HEAD" && !url.search && !r.postData() && existsSync(join(outDir, url.pathname, "index.html"));
      if (url.origin !== B || (r.method() !== "GET" && !staticHead)) requests.push(`${r.method()} ${r.url()}`);
    });
    try {
      await specs[tool.slug](page);
      assert.deepEqual(errors, [], "console errors");
      assert.deepEqual(requests, [], "cross-origin or data-writing requests while using the tool");
      if (locale === "en") {
        // Everything the tool rendered (labels, results, errors) must be English; textarea values are user data.
        const leftover = (await page.locator(".workbench").innerText()).split("\n").filter((line) => cjk.test(line) && !/flag\{|你好/.test(line));
        assert.deepEqual(leftover, [], `untranslated text in the English workbench: ${leftover.join(" | ").slice(0, 300)}`);
      }
    } finally { await page.close(); }
  });
}

await check("countdown resumes the final fraction of a second and corrects background delays", async () => {
  // Playwright clocks belong to the browser context, even when accessed through page.clock.
  // Isolate time travel so subsequent handoff and lesson tests retain real timers.
  const clockContext = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const view = await clockContext.newPage();
  try {
    await view.clock.install({ time: new Date("2026-11-27T09:00:00") });
    await view.goto(`${B}/countdown-timer/`, { waitUntil: "networkidle" });
    await view.clock.pauseAt(new Date("2026-11-27T10:00:00"));
    await view.getByLabel("分鐘", { exact: true }).fill("0");
    await view.getByLabel("秒", { exact: true }).fill("2");
    await view.getByRole("button", { name: "開始", exact: true }).click();
    await view.clock.runFor(1500);
    await view.getByRole("button", { name: "暫停", exact: true }).click();
    await view.clock.fastForward(10000);
    assert.equal(await view.locator(".timer-digits").innerText(), "00:00:01");
    await view.getByRole("button", { name: "繼續", exact: true }).click();
    assert.equal(await view.locator(".error-notice").count(), 0);
    await view.clock.fastForward(20000);
    assert.equal(await view.locator(".timer-digits").innerText(), "00:00:00");
    assert.match(await view.locator(".timer-status").innerText(), /時間到/);
  } finally { await clockContext.close(); }
});

await check("fullscreen fallback stays above floating overlays and exits cleanly", async () => {
  const view = await ctx.newPage();
  try {
    await view.addInitScript(() => {
      HTMLElement.prototype.requestFullscreen = async () => { throw new DOMException("Fullscreen unavailable", "NotAllowedError"); };
    });
    await view.goto(`${B}/countdown-timer/`, { waitUntil: "networkidle" });
    await view.getByRole("button", { name: "全螢幕", exact: true }).click();
    await view.locator(".timer-stage:popover-open").waitFor();
    await view.evaluate(() => {
      const overlay = document.createElement("div");
      overlay.id = "test-floating-overlay";
      overlay.style.cssText = "position:fixed;inset:0;z-index:2147483647;background:red";
      document.body.append(overlay);
    });
    assert.equal(await view.evaluate(() => document.querySelector(".timer-stage").contains(document.elementFromPoint(innerWidth / 2, innerHeight / 2))), true);
    await view.getByRole("button", { name: "離開全螢幕", exact: true }).click();
    assert.equal(await view.locator(".timer-stage:popover-open").count(), 0);
    await view.evaluate(() => document.getElementById("test-floating-overlay").remove());
    await view.getByRole("button", { name: "全螢幕", exact: true }).click();
    await view.locator(".timer-stage:popover-open").waitFor();
    await view.keyboard.press("Escape");
    assert.equal(await view.locator(".timer-stage.is-presenting").count(), 0);
  } finally { await view.close(); }
});

// --- Site navigation, search, and preferences ---
const page = await ctx.newPage();
await check("agent discovery links cover the catalog and the two local checks", async () => {
  const directory = await (await page.request.get(B + "/tools.json")).json();
  assert.equal(directory.remoteExecution, false);
  assert.deepEqual(directory.tools.map(tool => tool.slug), toolCatalog.map(tool => tool.slug));
  assert.deepEqual(directory.tools.filter(tool => tool.localCheck).map(tool => tool.localCheck.mode).sort(), ["diff", "flag"]);
  const skill = await page.request.get(B + "/skills/sectools-check.zip");
  assert.equal(skill.status(), 200);
  assert.ok((await skill.body()).includes("sectools-check/SKILL.md"));
  for (const prefix of ["", "/en"]) {
    await page.goto(B + prefix + "/ai/");
    assert.equal(await page.locator("main a[download]").count(), 1);
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), "https://tools.sectools.tw" + prefix + "/ai/");
  }
});
await check("flag handoff preserves whitespace and avoids URL history", async () => {
  await page.goto(B, { waitUntil: "networkidle" });
  await page.fill("#tool-search", "flag{private}");
  await page.locator(".search-detected").waitFor();
  assert.ok(!page.url().includes("private"));
  await page.fill("#tool-search", "");
  await page.fill("#smart-paste-input", "flag{demo}\n");
  await page.locator(".smart-paste__results button").first().click();
  await page.waitForURL("**/flag-checker/");
  await has(page, "U+000A");
});
await check("codec results continue in the recipe workspace without URL data", async () => {
  await page.goto(B + "/base64-codec/", { waitUntil: "networkidle" });
  await ta(page).fill("demo");
  await click(page, "編碼");
  await click(page, "送到配方工作區");
  await page.waitForURL("**/recipe-chain/");
  await page.waitForFunction(() => document.querySelector(".recipe-input-pane textarea")?.value === "ZGVtbw==");
  assert.ok(!page.url().includes("ZGVtbw"));
});
await check("glass navigation retains backdrop blur in the production CSS", async () => {
  await page.goto(B);
  const blur = await page.locator(".site-header").evaluate((el) => getComputedStyle(el).backdropFilter);
  assert.ok(blur.includes("blur("), `expected a blurred navigation surface, got ${blur}`);
});
await check("home deep link ?q=", async () => {
  await page.goto(`${B}/?q=jwt`, { waitUntil: "networkidle" });
  await page.waitForFunction(() => document.querySelector("#tool-search")?.value === "jwt");
  const count = await page.locator(".tool-grid .tool-card").count();
  assert.ok(count >= 2 && count < 10, `jwt results ${count}`);
});
await check("category filter syncs to URL", async () => {
  await page.goto(`${B}/?category=ctf`, { waitUntil: "networkidle" });
  await page.waitForFunction((count) => document.querySelectorAll(".tool-grid .tool-card").length === count, toolCatalog.filter((tool) => tool.category === "CTF 工具").length);
  await page.fill("#tool-search", "xor");
  await page.waitForURL(/q=xor.*category=ctf|category=ctf.*q=xor/);
});
await check("favorites filter", async () => {
  await page.goto(B, { waitUntil: "networkidle" });
  await page.locator(".favorite-button").first().click();
  await page.getByRole("button", { name: /★ 收藏/ }).click();
  assert.equal(await page.locator(".tool-grid .tool-card").count(), 1);
});
await check("'/' focuses the hero search", async () => {
  await page.goto(B, { waitUntil: "networkidle" });
  await page.locator("body").click({ position: { x: 5, y: 400 } });
  await page.keyboard.press("/");
  assert.equal(await page.evaluate(() => document.activeElement?.id), "tool-search");
});
await check("command palette opens and navigates", async () => {
  await page.goto(`${B}/jwt-decoder/`, { waitUntil: "networkidle" });
  await page.keyboard.press("Control+k");
  await page.locator("dialog.palette[open]").waitFor();
  await page.keyboard.type("base64");
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/base64-codec\/$/);
  await page.locator("h1", { hasText: "Base64" }).waitFor();
});
await check("tool page visit is recorded as recent", async () => {
  await page.goto(B, { waitUntil: "networkidle" });
  await page.locator(".recent-strip a", { hasText: "Base64" }).first().waitFor({ timeout: 5000 });
});
await check("theme toggle persists across reloads", async () => {
  await page.click(".theme-toggle");
  await page.reload({ waitUntil: "networkidle" });
  assert.equal(await page.evaluate(() => document.documentElement.dataset.theme), "dark");
});
await check("legacy /tools/ URLs redirect", async () => {
  await page.goto(`${B}/tools/hash-generator/`);
  await page.waitForURL(`${B}/hash-generator/`);
});
await check("smart paste routes pasted data and files to the right tool, prefilled", async () => {
  await page.goto(B, { waitUntil: "networkidle" });
  await page.locator(".smart-paste__examples button", { hasText: "JWT" }).click();
  await page.locator(".smart-paste__results button.is-best", { hasText: "JWT 解碼器" }).click();
  await page.waitForURL(/\/jwt-decoder\/$/);
  await page.locator(".handoff-notice").waitFor();
  await page.locator(".workbench", { hasText: "alice" }).waitFor();
  await page.goto(B, { waitUntil: "networkidle" });
  await page.locator(".smart-paste input[type=file]").setInputFiles({ name: "short.png", mimeType: "image/png", buffer: await readFile(new URL("./fixtures/short-height.png", import.meta.url)) });
  await page.locator(".smart-paste__results button.is-best", { hasText: "PNG" }).click();
  await page.waitForURL(/\/png-crc-fixer\/$/);
  await page.locator(".workbench", { hasText: "120 × 60" }).waitFor();
});
await check("hero search and Ctrl+K open the matching tool for pasted data", async () => {
  await page.goto(`${B}/en/`, { waitUntil: "networkidle" });
  await page.fill("#tool-search", "ZmxhZ3tiYXNlNjRfaXNfbm90X2VuY3J5cHRpb259");
  await page.locator(".search-detected").click();
  await page.waitForURL(/\/en\/base64-codec\/$/);
  await page.locator(".workbench").getByText("flag{base64_is_not_encryption}").first().waitFor().catch(async () => {
    const values = await page.locator(".workbench textarea").evaluateAll((items) => items.map((item) => item.value).join("|"));
    if (!values.includes("flag{base64_is_not_encryption}")) throw new Error(`base64 not decoded: ${values}`);
  });
  await page.keyboard.press("Control+k");
  await page.locator("dialog.palette[open]").waitFor();
  await page.keyboard.type("10.0.0.0/8");
  await page.locator(".palette__detected").waitFor();
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/en\/cidr-calculator\/$/);
  await page.locator(".workbench", { hasText: "10.255.255.255" }).waitFor();
});
await check("guides index, articles and tool cross-links", async () => {
  for (const [prefix, locale] of [["", "zh"], ["/en", "en"]]) {
    await page.goto(`${B}${prefix}/guides/`, { waitUntil: "networkidle" });
    assert.equal(await page.locator(".guide-list li").count(), guides.length);
    for (const guide of guides) {
      await page.goto(`${B}${prefix}/guides/${guide.slug}/`, { waitUntil: "load" });
      assert.equal(await page.locator("h1").innerText(), guide[locale].title);
      const links = await page.locator(".guide-tools a").evaluateAll((items) => items.map((item) => item.getAttribute("href")));
      assert.ok(links.length > 0 && links.every((href) => href.startsWith(`${prefix}/`)), `${guide.slug} tool links ${links}`);
      if (locale === "en") assert.ok(!cjk.test(await page.locator("main").innerText()), `${guide.slug} has Chinese text on the English page`);
    }
    await page.goto(`${B}${prefix}/exif-viewer/`, { waitUntil: "load" });
    const ogImage = new URL(await page.locator('meta[property="og:image"]').getAttribute("content")).pathname;
    assert.equal(ogImage, `/og${prefix}/exif-viewer.jpg`);
    const response = await page.request.get(`${B}${ogImage}`);
    assert.equal(response.headers()["content-type"], "image/jpeg");
    await page.locator(`.tool-guides-links a[href="${prefix}/guides/photo-exif-location/"]`).waitFor();
  }
});
await check("CTF lessons load real tools, validate flags and retain bilingual progress", async () => {
  for (const [prefix, locale] of [["", "zh"], ["/en", "en"]]) {
    await page.goto(`${B}${prefix}/learn/`, { waitUntil: "networkidle" });
    assert.equal(await page.locator(".lesson-list > li").count(), lessons.length);
    for (const lesson of lessons) {
      await page.goto(`${B}${prefix}/learn/${lesson.slug}/`, { waitUntil: "networkidle" });
      assert.equal(await page.locator("h1").innerText(), lesson[locale].title);
      assert.equal(await page.locator(".lesson-solution").getAttribute("open"), null);
      assert.equal(await page.locator(".lesson-hints li").count(), 0);
      await page.locator(".lesson-hints button").click();
      assert.equal(await page.locator(".lesson-hints li").count(), 1);
      await page.locator(".lesson-tools .button--primary").click();
      await page.waitForURL((url) => url.pathname.replace(/\/$/, "") === `${prefix}/${lesson.tools[0]}`);
      await page.locator(".handoff-notice").waitFor();
      assert.equal(await ta(page).inputValue(), lesson.input);
      if (lesson.slug === "first-base64-flag") { await click(page, "解碼"); await has(page, lesson.flag); }
      if (lesson.slug === "caesar-rotation") await has(page, lesson.flag);
      if (lesson.slug === "read-jwt-claims") { await click(page, "安全解碼"); await has(page, lesson.flag); }
      if (lesson.slug === "layered-encoding") { await click(page, "解碼"); await has(page, decodeURIComponent(lesson.input)); }
      await page.locator(".lesson-return").click();
      await page.waitForURL((url) => url.pathname.replace(/\/$/, "") === `${prefix}/learn/${lesson.slug}`);
      await page.fill("#lesson-flag", "flag{wrong}");
      await page.locator(".lesson-answer button").click();
      await page.locator(".lesson-feedback--error").waitFor();
      await page.fill("#lesson-flag", `  ${lesson.flag}  `);
      await page.locator(".lesson-answer button").click();
      await page.locator(".lesson-answer a").waitFor();
      await page.reload({ waitUntil: "networkidle" });
      await page.locator(".lesson-answer a").waitFor();
      if (locale === "en") assert.ok(!cjk.test(await page.locator("main").innerText()));
    }
    await page.goto(`${B}${prefix}/learn/`, { waitUntil: "networkidle" });
    await page.waitForFunction((count) => document.querySelector("progress").value === count, lessons.length);
  }
  const stored = JSON.parse(await page.evaluate(() => localStorage.getItem("sectools-learning-v1")));
  assert.deepEqual(stored.sort(), lessons.map((lesson) => lesson.slug).sort());
});
await check("language suggestions preserve page context and explicit choices", async () => {
  const languageContext = await browser.newContext({ locale: "en-US" });
  const view = await languageContext.newPage();
  await view.goto(`${B}/learn/first-base64-flag/`, { waitUntil: "networkidle" });
  await view.locator(".language-suggestion a").click();
  await view.waitForURL(`${B}/en/learn/first-base64-flag/`);
  await view.locator(".lang-switch").click();
  await view.waitForURL(`${B}/learn/first-base64-flag/`);
  await view.reload({ waitUntil: "networkidle" });
  assert.equal(await view.locator(".language-suggestion").count(), 0);
  await languageContext.close();
});
await check("learning and workflow pages expose canonical, reciprocal languages and crawlable links", async () => {
  const sitemap = await (await page.request.get(`${B}/sitemap.xml`)).text();
  for (const prefix of ["", "/en"]) {
    for (const path of ["/learn/", ...lessons.map((lesson) => `/learn/${lesson.slug}/`), ...workflows.map((workflow) => `/workflows/${workflow.slug}/`)]) {
      await page.goto(`${B}${prefix}${path}`, { waitUntil: "load" });
      assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), `https://tools.sectools.tw${prefix}${path}`);
      for (const language of ["en", "zh-Hant-TW", "x-default"]) assert.equal(await page.locator(`link[rel="alternate"][hreflang="${language}"]`).count(), 1);
      assert.ok(sitemap.includes(`<loc>https://tools.sectools.tw${prefix}${path}</loc>`));
      for (const href of await page.locator('main a[href^="/"]').evaluateAll((links) => links.map((link) => link.getAttribute("href").split("#")[0]))) {
        assert.ok(existsSync(join(outDir, href, "index.html")), `broken link ${href}`);
      }
    }
  }
  assert.ok(sitemap.includes('hreflang="x-default"'));
  const homeEntry = sitemap.match(/<url>\s*<loc>https:\/\/tools\.sectools\.tw\/<\/loc>[\s\S]*?<\/url>/)[0];
  assert.ok(!homeEntry.includes("<lastmod>"), "unknown modification dates must be omitted");
});
for (const locale of ["zh", "en"]) {
  await check(`recipe workspace controls, persistence and binary files (${locale})`, async () => {
    const view = await ctx.newPage();
    const name = (zh, en) => locale === "zh" ? zh : en;
    const button = (zh, en) => view.getByRole("button", { name: name(zh, en), exact: true });
    const output = view.locator(".recipe-output-pane textarea");
    try {
      await view.goto(`${B}/${locale === "en" ? "en/" : ""}recipe-chain/#preset=hex-base64-zlib`);
      await view.waitForFunction(() => document.querySelector(".recipe-output-pane textarea")?.value === "flag{recipe_chaining_works}");
      await view.getByRole("checkbox", { name: name("自動執行", "Auto run"), exact: true }).uncheck();
      await view.waitForFunction(() => document.querySelector(".recipe-status")?.textContent.includes("0 / 3"));
      await button("執行下一步", "Step forward").click();
      await view.waitForFunction(() => document.querySelector(".recipe-status")?.textContent.includes("1 / 3"));
      assert.ok((await output.inputValue()).startsWith("eJx"));
      await view.locator(".recipe-steps > li").nth(1).getByRole("button", { name: /斷點|Breakpoint/ }).click();
      await view.waitForFunction(() => document.querySelector(".recipe-status")?.textContent.includes("0 / 3"));
      await button("執行／繼續", "Run / continue").click();
      await view.waitForFunction(() => document.querySelector(".recipe-status")?.textContent.includes("1 / 3"));
      await button("執行／繼續", "Run / continue").click();
      await view.waitForFunction(() => document.querySelector(".recipe-output-pane textarea")?.value === "flag{recipe_chaining_works}");
      await button("複製分享連結", "Copy share link").click();
      const shared = await view.evaluate(() => navigator.clipboard.readText());
      const sharedSteps = JSON.parse(Buffer.from(new URLSearchParams(new URL(shared).hash.slice(1)).get("recipe"), "base64url").toString());
      assert.equal(sharedSteps.length, 3);
      assert.equal(sharedSteps[1].breakpoint, true);
      assert.equal(shared.includes("flag{"), false);
      await view.getByLabel(name("配方名稱", "Recipe name"), { exact: true }).fill(`saved ${locale}`);
      await button("另存配方", "Save recipe").click();
      await view.reload();
      await view.getByRole("combobox", { name: name("已儲存配方", "Saved recipes"), exact: true }).selectOption({ label: `saved ${locale}` });
      await button("載入配方", "Load recipe").click();
      assert.equal(await view.locator('.recipe-steps button[aria-pressed="true"]').count(), 1);
      await view.getByRole("checkbox", { name: name("自動執行", "Auto run"), exact: true }).check();
      const recipeFile = view.getByLabel(name("匯入配方", "Import recipe"), { exact: true });
      await recipeFile.setInputFiles({ name: "recipe.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify([{ op: "From Base64", args: [] }])) });
      await view.locator(".recipe-input-pane textarea").fill("SGVsbG8=");
      await view.waitForFunction(() => document.querySelector(".recipe-output-pane textarea")?.value === "Hello");
      await recipeFile.setInputFiles({ name: "unsupported.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify([{ op: "Fork", args: [] }])) });
      await view.locator(".error-notice").filter({ hasText: "Fork" }).waitFor();
      assert.equal(await view.locator(".recipe-steps > li").count(), 1);
      await recipeFile.setInputFiles({ name: "binary.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ version: 1, steps: [{ op: "bit-not", args: {} }, { op: "bit-not", args: {} }] })) });
      await view.getByLabel(name("輸入檔案", "Input file"), { exact: true }).setInputFiles({ name: "binary.bin", mimeType: "application/octet-stream", buffer: Buffer.from([0, 255, 128]) });
      await view.getByRole("combobox", { name: name("輸出格式", "Output format"), exact: true }).selectOption("hex");
      await view.waitForFunction(() => document.querySelector(".recipe-output-pane textarea")?.value === "00ff80");
      const download = view.waitForEvent("download");
      await button("下載 bytes", "Download bytes").click();
      assert.deepEqual(await readFile(await (await download).path()), Buffer.from([0, 255, 128]));
    } finally { await view.close(); }
  });
}
await check("recipe links reject unsupported steps without silently skipping them", async () => {
  const view = await ctx.newPage();
  try {
    const encoded = Buffer.from(JSON.stringify([{ op: "unknown-operation", args: {} }])).toString("base64url");
    await view.goto(`${B}/en/recipe-chain/#recipe=${encoded}`);
    await view.locator(".error-notice").filter({ hasText: "Unsupported operation" }).waitFor();
    // Allow the initial auto-run debounce to finish; it must not erase this import error.
    await view.waitForTimeout(250);
    assert.match(await view.locator(".error-notice").innerText(), /unknown-operation/);
    assert.equal(await view.locator(".recipe-steps > li").count(), 0);
  } finally { await view.close(); }
});
await check("recipe worker cancellation leaves the interface usable", async () => {
  const view = await ctx.newPage();
  try {
    await view.goto(`${B}/en/recipe-chain/`);
    await view.getByRole("checkbox", { name: "Auto run", exact: true }).uncheck();
    await view.getByLabel("Import recipe", { exact: true }).setInputFiles({ name: "regex.json", mimeType: "application/json", buffer: Buffer.from(JSON.stringify({ version: 1, steps: [{ op: "regex-extract", args: { pattern: "^(a+)+$" } }] })) });
    await view.locator(".recipe-input-pane textarea").fill("a".repeat(100) + "!");
    await view.getByRole("button", { name: "Run / continue", exact: true }).click();
    await view.getByRole("button", { name: "Stop", exact: true }).click();
    await view.locator(".recipe-status").filter({ hasText: "Execution stopped" }).waitFor();
    await view.getByRole("button", { name: "Clear steps", exact: true }).click();
    await view.locator(".recipe-input-pane textarea").fill("still responsive");
    assert.equal(await view.locator(".recipe-output-pane textarea").inputValue(), "still responsive");
  } finally { await view.close(); }
});
await check("mobile navigation, categories and populated PCAP use no horizontal scrolling", async () => {
  const view = await browser.newPage({ viewport: { width: 390, height: 844 } });
  const noScroll = async (selector) => assert.deepEqual(await view.locator(selector).evaluateAll((els) => els.filter((el) => el.clientWidth > 0 && el.scrollWidth > el.clientWidth + 1).map((el) => el.className)), []);
  try {
    await view.goto(B);
    await view.locator(".mobile-nav summary").click();
    await noScroll(".mobile-nav nav, .category-tabs, .recent-strip");
    assert.ok(await view.getByRole("navigation", { name: "手機導覽" }).getByRole("link", { name: "配方工作區", exact: true }).isVisible());
    await view.goto(`${B}/pcap-summary-analyzer/`); await click(view, "載入內建 DNS／UDP 範例");
    await noScroll(".pcap-table, .pcap-table > div");
    await view.goto(`${B}/en/recipe-chain/#preset=hex-base64-zlib`);
    await view.waitForFunction(() => document.querySelector(".recipe-output-pane textarea")?.value === "flag{recipe_chaining_works}");
    await noScroll(".recipe-studio, .recipe-step__actions, .recipe-toolbar__actions");
    const touchTargets = await view.locator(".recipe-quick button, .recipe-step__actions button").evaluateAll((els) => els.map((el) => el.getBoundingClientRect().height));
    assert.ok(touchTargets.every((height) => height >= 44));
    await view.locator('.recipe-mobile-jumps a[href="#recipe-output"]').click();
    await view.waitForFunction(() => { const top = document.querySelector(".recipe-output-pane").getBoundingClientRect().top; return top >= 100 && top <= 160; }, null, { timeout: 5000 });
    const order = await view.evaluate(() => [".recipe-input-pane", ".recipe-catalog", ".recipe-pipeline", ".recipe-output-pane"].map((selector) => document.querySelector(selector).getBoundingClientRect().top));
    assert.deepEqual([...order].sort((a, b) => a - b), order);
    await view.getByRole("button", { name: "Find and add operations", exact: false }).click();
    await view.getByRole("searchbox", { name: "Search operations", exact: true }).fill("SHA-256");
    await view.locator(".recipe-operation-list button").click();
    assert.equal(await view.locator(".recipe-steps > li").count(), 4);
  } finally { await view.close(); }
});
await ctx.close();

// --- No horizontal overflow or runtime errors on any page ---
const basePages = ["/", "/about/", "/recipes/", "/cyberchef-alternative/", ...recipePresets.map((preset) => `/recipes/${preset.slug}/`), ...readdirSync(join(outDir, "categories")).map((slug) => `/categories/${slug}/`), ...toolCatalog.map((tool) => `/${tool.slug}/`), "/guides/", ...guides.map((guide) => `/guides/${guide.slug}/`), "/learn/", ...lessons.map((lesson) => `/learn/${lesson.slug}/`), ...workflows.map((workflow) => `/workflows/${workflow.slug}/`)];
const pages = [...basePages, ...basePages.map((path) => `/en${path}`)];
for (const [width, scheme] of [[320, "light"], [390, "dark"], [768, "light"], [1280, "light"]]) {
  await check(`layout ${width}px ${scheme} (${pages.length} pages)`, async () => {
    const view = await browser.newPage({ viewport: { width, height: 800 }, colorScheme: scheme });
    const problems = [];
    view.on("pageerror", (e) => problems.push(`${view.url()} ${e.message}`));
    for (const path of pages) {
      await view.goto(B + path, { waitUntil: "load" });
      const scrollWidth = await view.evaluate(() => document.documentElement.scrollWidth);
      if (scrollWidth > width) problems.push(`${path} overflows to ${scrollWidth}px`);
    }
    await view.close();
    assert.deepEqual(problems, []);
  });
}

await browser.close();
server.close();
console.log(failures.length ? `\n${failures.length} failed:\n${failures.join("\n")}` : "\nAll e2e checks passed.");
process.exitCode = failures.length ? 1 : 0;
