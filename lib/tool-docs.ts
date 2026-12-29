import type { Locale } from "./i18n.ts";

/** Text that differs by language; plain strings are shared (code, hex, numbers). */
type Text = string | Record<Locale, string>;

export type ToolDoc = {
  /** A worked example with values checked against the reference algorithm. */
  example?: { input: Text; output: Text; note: Record<Locale, string> };
  /** Mistakes people actually make with this tool, and how to read its result. */
  pitfalls: Record<Locale, [string, string, string]>;
};

export function docText(value: Text, locale: Locale) {
  return typeof value === "string" ? value : value[locale];
}

export const toolDocs: Record<string, ToolDoc> = {
  "flag-checker": {
    example: { input: "flag{demo} + U+000A", output: "outer-space, invisible · 0x0A", note: {
      zh: "範例在右括號後多一個換行，從 0 算起位於第 10 個位元組。", en: "The extra newline after the closing brace starts at byte offset 10, counting from zero.",
    } },
    pitfalls: {
      zh: ["前綴區分大小寫。", "非 ASCII 字元可能是題目刻意安排，先核對再修改。", "格式符合仍可能答錯，請依主辦方的判定為準。"],
      en: ["Prefixes are case-sensitive.", "Non-ASCII characters may be intentional. Verify before editing.", "A matching format does not establish a correct answer."],
    },
  },
  "file-diff": {
    example: { input: "A   41 42 43 44\nB   41 58 43 44 45", output: "[1, 2)   [4, 5)", note: {
      zh: "位移 1 的 42 變成 58，檔尾位移 4 多了 45。範圍含起點、不含終點。", en: "Offset 1 changed from 42 to 58, and 45 was appended at offset 4. Ends are exclusive.",
    } },
    pitfalls: {
      zh: ["插入一個位元組可能讓後續位置都不相同。", "較短檔案的缺值與 00 不同。", "統計涵蓋整份檔案，清單只保留前 64 個區段。"],
      en: ["An insertion can shift every following byte.", "A missing byte differs from 00.", "Counts cover both files in full. Only the first 64 ranges are listed."],
    },
  },
  "hash-generator": {
    example: { input: "hello", output: "SHA-1   aaf4c61ddcc5e8a2dabede0f3b482cd9aea9434d\nSHA-256 2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824", note: { zh: "只要多一個換行，兩個雜湊都會完全不同。", en: "Add a single trailing newline and both digests change completely." } },
    pitfalls: {
      zh: ["從編輯器複製時常多帶結尾換行，導致雜湊和參考值對不上。", "雜湊無法「解密」回原文；線上反查只是比對已知字串的資料庫。", "SHA-1 已有實際碰撞案例，數位簽章與憑證請改用 SHA-256 以上。"],
      en: ["Text copied from an editor often carries a trailing newline, so the digest no longer matches.", "A hash cannot be decrypted. Online “reverse lookups” only match known strings in a database.", "SHA-1 has practical collisions. Use SHA-256 or stronger for signatures and certificates."],
    },
  },
  "base64-codec": {
    example: { input: "SecTools 資安", output: "U2VjVG9vbHMg6LOH5a6J", note: { zh: "中文先轉成 UTF-8 位元組，每個字佔 3 bytes，所以輸出比原文長。", en: "Chinese characters become 3 UTF-8 bytes each, so the output is longer than the input." } },
    pitfalls: {
      zh: ["Base64 不是加密，任何人都能還原，不要拿來保護密碼或 Token。", "網址與 JWT 常用 Base64URL：以 - 和 _ 取代 + 和 /，且常省略結尾的 =。", "解出亂碼通常代表內容是圖片、壓縮檔等二進位資料，不是解碼失敗。"],
      en: ["Base64 is not encryption. Anyone can decode it, so never use it to protect passwords or tokens.", "URLs and JWTs often use Base64URL, which swaps + and / for - and _ and drops trailing = padding.", "Garbled output usually means the content is binary, such as an image or archive, not that decoding failed."],
    },
  },
  "url-codec": {
    example: { input: "q=資安 工具&lang=zh", output: "q%3D%E8%B3%87%E5%AE%89%20%E5%B7%A5%E5%85%B7%26lang%3Dzh", note: { zh: "整串都編碼後，= 與 & 也被轉換；實務上通常只編碼參數「值」。", en: "Encoding the whole string also converts = and &. In practice, encode only the parameter values." } },
    pitfalls: {
      zh: ["對完整網址編碼會把 :// 與 ? 一起轉掉，網址就無法使用。", "表單送出的空白可能是 +，標準百分比編碼則是 %20，兩者要分清楚。", "重複編碼會出現 %2520 這類結果；解碼後仍有 % 時，可能還有下一層。"],
      en: ["Encoding a full URL also converts :// and ?, which breaks the link.", "Form submissions may encode spaces as +, while standard percent encoding uses %20.", "Double encoding produces values such as %2520. If % remains after decoding, there may be another layer."],
    },
  },
  "hmac-generator": {
    example: { input: { zh: "訊息：hello\n金鑰：secret\n演算法：HMAC-SHA256", en: "Message: hello\nKey: secret\nAlgorithm: HMAC-SHA256" }, output: "88aab3ede8d3adf94d26ab90d3bafd4a2083070c3bcce9c014ee04a443847c0b", note: { zh: "同樣的訊息換一個金鑰，結果就完全不同，這正是 HMAC 用來驗證來源的原因。", en: "The same message with another key yields an unrelated value, which is how HMAC proves the sender holds the key." } },
    pitfalls: {
      zh: ["API 文件多半要求 Hex 或 Base64 其中一種輸出，格式不同就會被判定簽章錯誤。", "JSON 的欄位順序、空白與換行都會改變簽章，請簽「實際送出的位元組」。", "比對簽章時伺服器應使用固定時間比較，避免時序攻擊。"],
      en: ["APIs usually expect either Hex or Base64 output. The wrong format looks like a bad signature.", "JSON key order, spaces and newlines change the result. Sign the exact bytes you send.", "Servers should compare signatures in constant time to avoid timing attacks."],
    },
  },
  "sri-generator": {
    example: { input: "alert(1)", output: "sha384-HT2E9NfWiuQ/w1PRai+hTyqW16NIoCGA/m8VQDUopfAtcz6YQjtsMmQd5uRbVDpW", note: { zh: "填入 <script integrity=\"…\" crossorigin=\"anonymous\">；檔案改一個字元就會被瀏覽器拒絕載入。", en: "Use it as <script integrity=\"…\" crossorigin=\"anonymous\">. Change one character and the browser refuses the file." } },
    pitfalls: {
      zh: ["CDN 上「最新版」網址內容會變動，SRI 只適合鎖定版本號的資源。", "跨網域資源需加上 crossorigin 屬性，否則瀏覽器無法檢查完整性。", "請用實際下載的檔案內容計算；從網頁複製可能少了換行或被格式化。"],
      en: ["“Latest” CDN URLs change over time. Use SRI only with version-pinned resources.", "Cross-origin resources need the crossorigin attribute, or the browser cannot check integrity.", "Hash the downloaded file itself. Text copied from a web page may lose newlines or formatting."],
    },
  },
  "jwt-decoder": {
    example: { input: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJhbGljZSIsInJvbGUiOiJ1c2VyIiwiZXhwIjoxNzAwMDAwMDAwfQ.kpABl8YBe-iwyP3OCwFusIou9XWOKg_BvGC74mXzH94", output: "Header\n{\"alg\":\"HS256\",\"typ\":\"JWT\"}\n\nPayload\n{\"sub\":\"alice\",\"role\":\"user\",\"exp\":1700000000}\n\nexp → 2023-11-14 22:13:20 UTC", note: { zh: "exp 是 Unix 秒數；這個 Token 已過期。", en: "exp is in Unix seconds; this token has already expired." } },
    pitfalls: {
      zh: ["能解碼不代表 Token 有效；驗證簽章要另外使用簽章驗證器。", "Payload 任何人都看得到，不要在 JWT 裡放密碼或個資。", "exp、iat、nbf 是秒，不是毫秒；用毫秒換算會得到幾萬年後的日期。"],
      en: ["Decoding does not prove a token is valid. Use the signature verifier for that.", "Anyone can read the payload. Do not put passwords or personal data in a JWT.", "exp, iat and nbf are seconds, not milliseconds. Treating them as milliseconds gives absurd dates."],
    },
  },
  "jwt-signature-verifier": {
    example: { input: { zh: "上方 JWT 解碼器範例的 Token\nSecret：secret", en: "The token from the JWT Decoder example\nSecret: secret" }, output: { zh: "HS256 簽章有效；exp 已過期（警告）", en: "HS256 signature valid; exp has passed (warning)" }, note: { zh: "把 Secret 改成 secret2 就會驗證失敗。簽章有效仍要另外判斷過期與權限。", en: "Change the secret to secret2 and verification fails. A valid signature still needs expiry and permission checks." } },
    pitfalls: {
      zh: ["一律以伺服器預期的演算法驗證，不要照抄 Token Header 裡的 alg。", "RS／ES 系列要用「公開金鑰」驗證；把私鑰貼到網頁上沒有必要也不安全。", "JWK 必須來自可信的 JWKS 端點，用 Token 自帶的 jwk 或 jku 驗證等於沒驗。"],
      en: ["Verify with the algorithm your server expects. Never trust the alg value in the token header.", "RS and ES tokens are verified with the public key. There is no need to paste a private key.", "Take JWKs from a trusted JWKS endpoint. Verifying with a jwk or jku embedded in the token proves nothing."],
    },
  },
  "password-generator": {
    example: { input: { zh: "長度 20，大小寫、數字與符號", en: "Length 20, upper, lower, digits and symbols" }, output: { zh: "例如 q7#Vt…（每次都不同）", en: "For example q7#Vt… (different every time)" }, note: { zh: "長度比字元種類更重要：20 字的隨機密碼遠比 10 字加上符號難猜。", en: "Length matters more than character variety: 20 random characters beat 10 characters with symbols." } },
    pitfalls: {
      zh: ["隨機密碼只有在「每個網站都不同」時才有意義，請存進密碼管理器。", "有些服務不接受特定符號；被拒絕時關閉符號並增加長度即可。", "產生後不要貼進聊天或筆記軟體，以免留下明文紀錄。"],
      en: ["A random password helps only if each site gets its own. Store it in a password manager.", "Some services reject certain symbols. Turn symbols off and increase the length instead.", "Do not paste the result into chats or notes apps where it stays in plain text."],
    },
  },
  "password-strength": {
    example: { input: "P@ssw0rd2024", output: { zh: "看似有四種字元，但結構是常見單字＋符號替換＋年份", en: "Four character classes, but built from a common word, substitutions and a year" }, note: { zh: "破解工具會優先嘗試這類變形，實際強度比字元種類看起來低。", en: "Cracking tools try these patterns first, so the real strength is lower than the character mix suggests." } },
    pitfalls: {
      zh: ["估算只看字串本身，沒有比對外洩密碼資料庫。", "請不要輸入正在使用的密碼；用相同結構的範例測試即可。", "@ 代替 a、0 代替 o 這類替換幾乎不增加強度。"],
      en: ["The estimate only examines the string. It is not checked against breached-password lists.", "Do not enter a password you actually use. Test a sample with the same structure.", "Substitutions such as @ for a or 0 for o add almost no strength."],
    },
  },
  "otp-generator": {
    example: { input: { zh: "Secret：GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ\nSHA-1、8 位數、時間 59 秒", en: "Secret: GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ\nSHA-1, 8 digits, time 59 s" }, output: "94287082", note: { zh: "這是 RFC 6238 的官方測試向量，可用來確認設定是否正確。", en: "This is the official RFC 6238 test vector, useful for checking your settings." } },
    pitfalls: {
      zh: ["驗證碼不符最常見的原因是裝置時間不準，請先校正系統時間。", "Secret 是 Base32，不分大小寫，但空格與 = 補位要正確處理。", "Secret 等同於第二個密碼，不要在共用電腦上輸入正式帳號的金鑰。"],
      en: ["The most common cause of mismatched codes is an inaccurate device clock. Sync the time first.", "Secrets are Base32 and case-insensitive, but spaces and = padding must be handled correctly.", "The secret is effectively a second password. Do not enter production secrets on shared computers."],
    },
  },
  "ioc-extractor": {
    example: { input: "Beacon to hxxp://bad[.]example/a from 203.0.113.7, hash 5d41402abc4b2a76b9719d911017c592", output: { zh: "網址：hxxp://bad[.]example/a\nIP：203.0.113.7\n雜湊：5d41402abc4b2a76b9719d911017c592", en: "URL: hxxp://bad[.]example/a\nIP: 203.0.113.7\nHash: 5d41402abc4b2a76b9719d911017c592" }, note: { zh: "去活化的網址會原樣保留在清單中，需要查詢時再用 URL Defang／Refang 還原。", en: "Defanged URLs stay defanged in the list; refang them with the URL Defanger when you need to look them up." } },
    pitfalls: {
      zh: ["版本號（1.2.3.4）或檔名（report.pdf）可能被當成 IP 或網域，請人工排除。", "擷取只看格式，項目是否惡意需要威脅情資或沙箱佐證。", "分享清單前先去活化，避免收件者誤點。"],
      en: ["Version numbers (1.2.3.4) or file names (report.pdf) can look like IPs or domains. Remove them manually.", "Extraction matches formats only. Use threat intelligence or a sandbox to decide what is malicious.", "Defang the list before sharing it so recipients do not click by mistake."],
    },
  },
  "url-defanger": {
    example: { input: "https://evil.example.com/login", output: "hxxps[:]//evil[.]example[.]com/login", note: { zh: "還原（refang）時會把 hxxp、[.]、[:] 轉回原本的寫法。", en: "Refanging converts hxxp, [.] and [:] back to the original form." } },
    pitfalls: {
      zh: ["不同團隊習慣不同，例如 [.]、(.) 或 [dot]，交換資料前先約定格式。", "去活化只是避免誤點，不代表連結已被分析或封鎖。", "還原後的網址請在隔離環境開啟，不要在日常瀏覽器直接點擊。"],
      en: ["Teams use different styles such as [.], (.) or [dot]. Agree on one before exchanging data.", "Defanging only prevents accidental clicks. It does not mean the link was analyzed or blocked.", "Open refanged URLs only in an isolated environment, not your everyday browser."],
    },
  },
  "entropy-calculator": {
    example: { input: "aaaa / abcd", output: { zh: "aaaa：0 bits／字元\nabcd：2 bits／字元", en: "aaaa: 0 bits per symbol\nabcd: 2 bits per symbol" }, note: { zh: "以 byte 計算時上限是 8；接近 7.5 以上常見於壓縮或加密資料。", en: "Measured per byte the maximum is 8. Values above about 7.5 are typical of compressed or encrypted data." } },
    pitfalls: {
      zh: ["樣本太短時熵值天生偏低，幾十個字元的結果參考價值有限。", "高熵值不等於加密，ZIP、JPEG 等壓縮格式本來就很高。", "Base64 編碼後熵值最多約 6，不要誤判成「低熵所以不是密文」。"],
      en: ["Short samples naturally score low. A few dozen characters tell you little.", "High entropy does not mean encryption. ZIP and JPEG data are high by design.", "Base64 text tops out near 6 bits per character, so a lower value does not rule out ciphertext."],
    },
  },
  "cidr-calculator": {
    example: { input: "192.168.1.10/24", output: { zh: "網路位址 192.168.1.0\n廣播位址 192.168.1.255\n可用主機 192.168.1.1 – .254（254 台）\n遮罩 255.255.255.0", en: "Network 192.168.1.0\nBroadcast 192.168.1.255\nHosts 192.168.1.1 – .254 (254)\nMask 255.255.255.0" }, note: { zh: "/24 有 256 個位址，扣掉網路與廣播位址後剩 254 個可分配。", en: "A /24 has 256 addresses; removing network and broadcast leaves 254 assignable hosts." } },
    pitfalls: {
      zh: ["/31 與 /32 是特例：/31 常用於點對點連線，兩個位址都可使用。", "防火牆規則填的是網路位址；寫成主機位址可能被設備自動改寫或拒絕。", "雲端平台常保留子網路前幾個位址，實際可用數量會再少一些。"],
      en: ["/31 and /32 are special. /31 is common on point-to-point links where both addresses are usable.", "Firewall rules expect the network address. Some devices rewrite or reject a host address.", "Cloud providers often reserve several addresses per subnet, so fewer are actually usable."],
    },
  },
  "ip-address-converter": {
    example: { input: "192.168.1.10", output: { zh: "十進位 3232235786\nHex 0xC0A8010A\n反向 DNS 10.1.168.192.in-addr.arpa", en: "Decimal 3232235786\nHex 0xC0A8010A\nReverse DNS 10.1.168.192.in-addr.arpa" }, note: { zh: "瀏覽器也接受 http://3232235786/ 這種寫法，釣魚網址常用它隱藏 IP。", en: "Browsers accept forms like http://3232235786/, which phishing links use to disguise an IP." } },
    pitfalls: {
      zh: ["反向 DNS 名稱的位元組順序是顛倒的，手寫時很容易弄錯。", "IPv6 的 :: 在一個位址中只能出現一次。", "前導零在部分系統會被當成八進位，例如 010 可能代表 8。"],
      en: ["Reverse DNS names list the bytes in reverse order, which is easy to get wrong by hand.", ":: may appear only once in an IPv6 address.", "Some systems treat leading zeros as octal, so 010 can mean 8."],
    },
  },
  "ipv6-cidr-calculator": {
    example: { input: "2001:db8:1234:5678::1/64", output: { zh: "第一個位址 2001:db8:1234:5678::\n最後位址 2001:db8:1234:5678:ffff:ffff:ffff:ffff\n位址數 2^64", en: "First 2001:db8:1234:5678::\nLast 2001:db8:1234:5678:ffff:ffff:ffff:ffff\nAddresses 2^64" }, note: { zh: "反向 zone 為 8.7.6.5.4.3.2.1.8.b.d.0.1.0.0.2.ip6.arpa。", en: "The reverse zone is 8.7.6.5.4.3.2.1.8.b.d.0.1.0.0.2.ip6.arpa." } },
    pitfalls: {
      zh: ["一般區網建議使用 /64，SLAAC 自動設定需要這個長度。", "2001:db8::/32 是文件專用範圍，不會出現在網際網路上。", "反向 DNS 委派以 4 bits（一個 nibble）為單位，prefix 最好是 4 的倍數。"],
      en: ["Use /64 for ordinary LAN segments. SLAAC requires it.", "2001:db8::/32 is reserved for documentation and never routed on the Internet.", "Reverse DNS delegates in 4-bit nibbles, so prefixes work best as multiples of 4."],
    },
  },
  "ipv4-cidr-aggregator": {
    example: { input: "10.0.0.0/25\n10.0.0.128/25\n10.0.1.5", output: "10.0.0.0/24\n10.0.1.5/32", note: { zh: "兩個相鄰的 /25 合併成一個 /24；單一 IP 會保留為 /32。", en: "Two adjacent /25 blocks merge into one /24; the single IP stays a /32." } },
    pitfalls: {
      zh: ["合併不會擴大範圍，但套用前仍要確認清單本身沒有多貼錯誤網段。", "各家防火牆對 /32 的寫法不同，有些只接受單一 IP。", "允許清單與封鎖清單請分開處理，混在一起合併會失去意義。"],
      en: ["Aggregation never widens coverage, but check that the source list has no wrong ranges.", "Firewalls differ on /32 syntax; some accept only a bare IP.", "Aggregate allow lists and block lists separately. Mixing them makes the result meaningless."],
    },
  },
  "cvss-calculator": {
    example: { input: "AV:N/AC:L/PR:N/UI:N/S:U/C:H/I:H/A:H", output: { zh: "9.8 Critical", en: "9.8 Critical" }, note: { zh: "可從網路遠端、免驗證、免使用者互動，並完全影響機密性、完整性與可用性。", en: "Remotely reachable, no privileges or user interaction, full impact on confidentiality, integrity and availability." } },
    pitfalls: {
      zh: ["基礎分數描述弱點本身，不等於你環境中的實際風險。", "Scope 只有在影響跨出原本的安全邊界時才選 Changed。", "請把向量字串和選擇理由一起記錄，事後才能檢查評分。"],
      en: ["The base score describes the vulnerability, not the actual risk in your environment.", "Choose Scope: Changed only when impact crosses a security boundary.", "Record the vector with your reasoning so the score can be reviewed later."],
    },
  },
  "security-headers-analyzer": {
    example: { input: "Strict-Transport-Security: max-age=31536000\nX-Frame-Options: SAMEORIGIN", output: { zh: "HSTS 已啟用；未設定 Content-Security-Policy 與 X-Content-Type-Options", en: "HSTS present; Content-Security-Policy and X-Content-Type-Options missing" }, note: { zh: "缺少的項目代表需要評估，不一定是漏洞，例如 API 回應不一定需要 CSP。", en: "Missing headers need review but are not automatically vulnerabilities; an API response may not need CSP." } },
    pitfalls: {
      zh: ["請分析實際回應：首頁、登入頁與 API 的標頭可能不同。", "CDN 或反向代理可能加上或移除標頭，以使用者實際收到的為準。", "X-XSS-Protection 已被主流瀏覽器淘汰，不需要為了分數而加上。"],
      en: ["Analyze real responses: the home page, login page and API may send different headers.", "CDNs and proxies can add or strip headers. What the user receives is what counts.", "X-XSS-Protection is obsolete in modern browsers. Do not add it just for a score."],
    },
  },
  "csp-policy-analyzer": {
    example: { input: "script-src 'self' 'unsafe-inline' https:", output: { zh: "'unsafe-inline' 允許內嵌腳本；https: 允許任何 HTTPS 網域的腳本", en: "'unsafe-inline' allows inline scripts; https: allows scripts from any HTTPS origin" }, note: { zh: "兩者都會大幅削弱 CSP 對 XSS 的防護，可改用 nonce 或 hash。", en: "Both largely defeat CSP's XSS protection. Use nonces or hashes instead." } },
    pitfalls: {
      zh: ["先用 Content-Security-Policy-Report-Only 觀察，確認不會擋掉正常功能再正式啟用。", "沒有設定 object-src 與 base-uri 時，可能留下繞過空間。", "允許整個 CDN 網域時，攻擊者也可能利用同網域上的其他套件。"],
      en: ["Start with Content-Security-Policy-Report-Only and enforce only after legitimate features keep working.", "Missing object-src and base-uri directives can leave bypasses open.", "Allowing a whole CDN domain also allows any other library hosted there."],
    },
  },
  "http-message-parser": {
    example: { input: "GET /search?q=test&page=2 HTTP/1.1\nHost: example.com\nCookie: sid=abc; theme=dark", output: { zh: "Method GET，路徑 /search\nQuery：q=test、page=2\nCookie：sid=abc、theme=dark", en: "Method GET, path /search\nQuery: q=test, page=2\nCookies: sid=abc, theme=dark" }, note: { zh: "重複的標頭與參數會分開列出，方便發現參數污染。", en: "Duplicate headers and parameters are listed separately, which helps spot parameter pollution." } },
    pitfalls: {
      zh: ["標頭與 Body 之間必須有一個空行，否則 Body 會被當成標頭。", "同時出現 Content-Length 與 Transfer-Encoding 時要特別留意請求走私風險。", "從瀏覽器複製的請求常帶有登入 Cookie，分享前請遮蔽。"],
      en: ["Headers and body must be separated by a blank line, or the body is parsed as headers.", "Content-Length together with Transfer-Encoding deserves a closer look for request smuggling.", "Requests copied from a browser often include session cookies. Redact them before sharing."],
    },
  },
  "dns-message-decoder": {
    example: { input: "123401000001000000000000076578616d706c6503636f6d0000010001", output: { zh: "ID 0x1234，RD=1（遞迴查詢）\nQuestion：example.com  A  IN", en: "ID 0x1234, RD=1 (recursion desired)\nQuestion: example.com  A  IN" }, note: { zh: "這是一個標準查詢；回應封包會把 QR 位元設成 1，並帶有 Answer 記錄。", en: "This is a standard query. A response sets the QR bit and carries answer records." } },
    pitfalls: {
      zh: ["從 TCP 擷取的 DNS 前面有 2 bytes 長度欄位，貼上前要先去掉。", "名稱壓縮指標（0xC0 開頭）指向訊息中前面的位置，截斷的資料會解不出來。", "TXT 記錄常被用於資料外洩，長而隨機的子網域值得留意。"],
      en: ["DNS over TCP starts with a 2-byte length prefix. Remove it before pasting.", "Name compression pointers (starting 0xC0) refer back into the message, so truncated data cannot be decoded.", "TXT records and long random subdomains are common in DNS tunnelling and exfiltration."],
    },
  },
  "email-header-analyzer": {
    example: { input: "Authentication-Results: mx.example.net;\n spf=pass smtp.mailfrom=example.com;\n dkim=fail; dmarc=fail", output: { zh: "SPF 通過，但 DKIM 與 DMARC 失敗", en: "SPF passes, but DKIM and DMARC fail" }, note: { zh: "SPF 只驗證信封寄件者；顯示給使用者看的 From 可能仍是偽造的。", en: "SPF checks only the envelope sender. The From address users see may still be forged." } },
    pitfalls: {
      zh: ["Received 標頭由下往上讀，最下面是最早的傳遞節點。", "只採信自家郵件閘道加上的驗證結果，外部節點寫的可以偽造。", "轉寄或郵件清單常讓 SPF 失敗，需搭配 DKIM 一起判斷。"],
      en: ["Read Received headers bottom to top. The lowest one is the earliest hop.", "Trust only authentication results added by your own gateway. External hops can forge them.", "Forwarding and mailing lists often break SPF, so read it together with DKIM."],
    },
  },
  "file-signature-checker": {
    example: { input: "50 4B 03 04 …", output: { zh: "ZIP 容器", en: "ZIP container" }, note: { zh: "DOCX、XLSX、APK 與 JAR 也都是 ZIP 格式，開頭同樣是 PK。", en: "DOCX, XLSX, APK and JAR files are ZIP containers too, and also start with PK." } },
    pitfalls: {
      zh: ["純文字檔（CSV、JSON、腳本）沒有固定的 Magic Bytes，無法只靠簽章判斷。", "簽章符合不代表檔案完整，後面的內容仍可能損壞或被附加資料。", "副檔名與簽章不符是值得調查的線索，但不一定是惡意。"],
      en: ["Plain-text files (CSV, JSON, scripts) have no fixed magic bytes.", "A matching signature does not mean the rest of the file is intact or free of appended data.", "An extension that does not match the signature is worth investigating, but not proof of malice."],
    },
  },
  "pcap-summary-analyzer": {
    example: { input: "d4 c3 b2 a1 02 00 04 00 …", output: { zh: "classic PCAP（little-endian、微秒精度）", en: "Classic PCAP (little-endian, microsecond timestamps)" }, note: { zh: "以 0a 0d 0d 0a 開頭的是 PCAPNG，需要先在 Wireshark 另存為 .pcap。", en: "Files starting 0a 0d 0d 0a are PCAPNG. Save them as .pcap in Wireshark first." } },
    pitfalls: {
      zh: ["Wireshark 預設存成 PCAPNG，請用「另存新檔」選擇 pcap 格式。", "擷取點只看得到經過該介面的流量，沒出現不代表沒有發生。", "封包可能含帳密與個資，處理前確認你有權分析這份擷取檔。"],
      en: ["Wireshark saves PCAPNG by default. Use Save As and choose pcap.", "A capture shows only traffic seen at that interface. Absence is not proof.", "Captures can contain credentials and personal data. Confirm you are authorized to analyze them."],
    },
  },
  "string-extractor": {
    example: { input: "00 01 68 74 74 70 3A 2F 2F 63 32 2E 74 65 73 74 00 FF", output: "http://c2.test", note: { zh: "最短長度設成 4 時，零散的 1–3 個可列印字元會被濾掉。", en: "With a minimum length of 4, stray runs of one to three printable bytes are filtered out." } },
    pitfalls: {
      zh: ["Windows 程式常用 UTF-16LE 字串（字元間夾著 00），只找 ASCII 會漏掉。", "壓縮或加殼的執行檔幾乎找不到有意義的字串。", "最短長度設太小會出現大量雜訊，建議從 6 開始調整。"],
      en: ["Windows programs often store UTF-16LE strings (with 00 between characters), which an ASCII scan misses.", "Packed or compressed executables rarely contain meaningful strings.", "A very small minimum length produces noise. Start around 6."],
    },
  },
  "timestamp-decoder": {
    example: { input: "1735689600", output: { zh: "2025-01-01 00:00:00 UTC\nFILETIME 133801632000000000\nWebKit 13380163200000000", en: "2025-01-01 00:00:00 UTC\nFILETIME 133801632000000000\nWebKit 13380163200000000" }, note: { zh: "同一個時間點在不同系統的數值相差極大，先確認來源格式。", en: "The same moment has very different values on different systems. Identify the source format first." } },
    pitfalls: {
      zh: ["10 位數通常是秒、13 位數是毫秒；混用會差到 1970 年或數萬年後。", "FILETIME 從 1601 年起算、單位 100 奈秒；WebKit／Chrome 從 1601 年起算、單位微秒。", "日誌時間可能是本地時區也可能是 UTC，時間軸比對前要統一。"],
      en: ["Ten digits usually means seconds, thirteen means milliseconds. Mixing them lands in 1970 or the far future.", "FILETIME counts 100 ns intervals since 1601; WebKit/Chrome counts microseconds since 1601.", "Logs may use local time or UTC. Normalize before building a timeline."],
    },
  },
  "secret-scanner": {
    example: { input: "aws_access_key_id = AKIAIOSFODNN7EXAMPLE", output: { zh: "疑似 AWS Access Key ID", en: "Possible AWS access key ID" }, note: { zh: "這是 AWS 文件中的範例金鑰。實際找到時，請先撤銷再調查用途。", en: "This is AWS's documentation example. For a real finding, revoke the key first, then investigate." } },
    pitfalls: {
      zh: ["從 Git 刪除檔案不會移除歷史紀錄，外洩的金鑰一定要撤銷或更換。", "測試用假資料與範例金鑰會造成誤報，請逐筆確認。", "未偵測到不代表安全；自訂格式的密碼與內部 Token 不一定有規則。"],
      en: ["Deleting a file from Git leaves it in history. Leaked keys must be revoked or rotated.", "Test fixtures and documentation keys cause false positives. Review each finding.", "No findings does not mean no secrets. Custom passwords and internal tokens may have no rule."],
    },
  },
  "hash-identifier": {
    example: { input: "5d41402abc4b2a76b9719d911017c592", output: { zh: "32 個 Hex 字元：MD5、NTLM、MD4 等候選", en: "32 hex characters: MD5, NTLM, MD4 and others" }, note: { zh: "這其實是 hello 的 MD5，但光看長度無法和 NTLM 區分。", en: "This is the MD5 of hello, but length alone cannot distinguish it from NTLM." } },
    pitfalls: {
      zh: ["$2b$、$6$、$argon2id$ 等前綴最能確定類型，請保留完整字串。", "相同長度的雜湊可能是不同演算法，也可能只是隨機 ID 或 UUID。", "辨識出類型不代表能還原，加鹽或慢雜湊的破解成本很高。"],
      en: ["Prefixes such as $2b$, $6$ and $argon2id$ are the strongest clue. Keep the full string.", "Equal lengths can mean different algorithms, or a random ID or UUID.", "Knowing the type does not mean it can be reversed. Salted and slow hashes are costly to crack."],
    },
  },
  "hex-viewer": {
    example: { input: { zh: "一個 PNG 檔", en: "A PNG file" }, output: "00000000  89 50 4e 47 0d 0a 1a 0a  00 00 00 0d 49 48 44 52  .PNG........IHDR", note: { zh: "Offset 以十六進位表示；0x10 等於第 16 個位元組。", en: "Offsets are hexadecimal: 0x10 is byte 16." } },
    pitfalls: {
      zh: ["ASCII 欄的「.」代表不可列印的位元組，不是真的句點。", "多位元組數值要考慮大小端序，例如 0d 00 00 00 在 little-endian 是 13。", "這裡只顯示前 64 KB；檔尾附加資料請改用隱藏資料掃描器。"],
      en: ["Dots in the ASCII column are non-printable bytes, not real periods.", "Multi-byte numbers depend on endianness: 0d 00 00 00 is 13 in little-endian.", "Only the first 64 KB is shown. Use the hidden data scanner for appended data at the end."],
    },
  },
  "url-risk-analyzer": {
    example: { input: "https://paypal.com@203.0.113.5:8080/login", output: { zh: "實際主機：203.0.113.5（連接埠 8080）\n「paypal.com」位於帳號欄位", en: "Actual host: 203.0.113.5 (port 8080)\n\"paypal.com\" is in the userinfo field" }, note: { zh: "@ 前面的文字只是帳號，瀏覽器真正連線的是 @ 後面的主機。", en: "Text before @ is only a username; the browser connects to the host after @." } },
    pitfalls: {
      zh: ["縮網址與重新導向的最終目的地不會出現在原始網址裡。", "國際化網域（xn-- 開頭）可能用相似字母冒充知名品牌。", "看起來正常的網域也可能已被入侵，結構分析不能取代信譽查詢。"],
      en: ["Shorteners and redirects hide the final destination from the original URL.", "Internationalized domains (starting xn--) can imitate brands with look-alike letters.", "A normal-looking domain can still be compromised. Structure analysis does not replace reputation checks."],
    },
  },
  "chmod-calculator": {
    example: { input: "rwxr-x---", output: "750", note: { zh: "擁有者 7（rwx）、群組 5（r-x）、其他人 0。", en: "Owner 7 (rwx), group 5 (r-x), others 0." } },
    pitfalls: {
      zh: ["777 讓任何人都能修改檔案，幾乎沒有正當使用情境。", "目錄需要 x 權限才能進入；只有 r 只能列出名稱。", "4755 的 4 是 setuid，會以檔案擁有者身分執行，請特別謹慎。"],
      en: ["777 lets anyone modify the file and is almost never appropriate.", "Directories need x to be entered; r alone only lists names.", "The leading 4 in 4755 is setuid, which runs as the file owner. Use it with great care."],
    },
  },
  "xor-tool": {
    example: { input: { zh: "文字 Hi，金鑰 0x41", en: "Text Hi, key 0x41" }, output: "09 28", note: { zh: "XOR 是可逆的：用同一個金鑰對 09 28 再做一次，就回到 Hi。", en: "XOR is its own inverse: applying 0x41 to 09 28 again gives Hi." } },
    pitfalls: {
      zh: ["已知明文（例如 flag{ 或檔頭）和密文 XOR，就能直接算出金鑰片段。", "可讀性排名第一不一定正確，請以題目格式確認。", "金鑰是文字或 Hex 要選對，\"41\" 與 0x41 是不同的位元組。"],
      en: ["XOR known plaintext (such as flag{ or a file header) with the ciphertext to reveal key bytes.", "The most readable candidate is not always right. Confirm against the expected format.", "Choose text or hex keys correctly: \"41\" and 0x41 are different bytes."],
    },
  },
  "caesar-bruteforce": {
    example: { input: "khoor zruog", output: { zh: "位移 3 → hello world", en: "Shift 3 → hello world" }, note: { zh: "26 種位移全部列出，直接找出讀得懂的那一行即可。", en: "All 26 shifts are listed; just find the readable line." } },
    pitfalls: {
      zh: ["加密位移 3 等於解密位移 23，回報時說清楚是哪個方向。", "如果每個位移都讀不通，可能是 Vigenère 或其他代換密碼。", "數字與標點不會位移；ROT47 才會連符號一起轉換。"],
      en: ["Encrypting with shift 3 equals decrypting with 23. State which direction you mean.", "If no shift reads correctly, try Vigenère or another substitution cipher.", "Digits and punctuation are not shifted. ROT47 transforms symbols as well."],
    },
  },
  "base-ascii-converter": {
    example: { input: "66 6c 61 67", output: "flag", note: { zh: "同一份資料的二進位是 01100110 01101100 01100001 01100111。", en: "In binary the same bytes are 01100110 01101100 01100001 01100111." } },
    pitfalls: {
      zh: ["二進位每 8 位元一組；缺少前導零會讓整段錯位。", "Hex 是否帶 0x 或空白都要一致，混用時請先清理。", "中文等非 ASCII 字元請用 UTF-8 相關工具處理。"],
      en: ["Binary is grouped in 8 bits. A missing leading zero shifts everything.", "Be consistent with 0x prefixes and spaces in hex; clean mixed input first.", "Use a UTF-8 tool for Chinese and other non-ASCII text."],
    },
  },
  "integer-packer": {
    example: { input: { zh: "0xdeadbeef，32 位元，Little Endian", en: "0xdeadbeef, 32-bit, little-endian" }, output: "ef be ad de", note: { zh: "x86 與多數 ARM 系統使用 little-endian，位元組順序與書寫順序相反。", en: "x86 and most ARM systems are little-endian, so bytes appear in reverse." } },
    pitfalls: {
      zh: ["64 位元程式的位址要用 64 位元打包，長度不足會讓後續資料錯位。", "網路協定通常使用 big-endian（network byte order）。", "負數會以二補數表示，請確認目標是有號還是無號整數。"],
      en: ["Pack 64-bit addresses as 64-bit values, or later data shifts.", "Network protocols usually use big-endian (network byte order).", "Negative numbers use two's complement. Check whether the target is signed or unsigned."],
    },
  },
  "rsa-math-helper": {
    example: { input: { zh: "e = 17，φ(n) = 3120\n模冪：65^17 mod 3233", en: "e = 17, φ(n) = 3120\nModular power: 65^17 mod 3233" }, output: { zh: "d = e⁻¹ mod φ(n) = 2753\n密文 c = 2790", en: "d = e⁻¹ mod φ(n) = 2753\nCiphertext c = 2790" }, note: { zh: "這是教科書常用的 p = 61、q = 53 範例，可用來確認運算流程。", en: "This is the textbook p = 61, q = 53 example, handy for checking your steps." } },
    pitfalls: {
      zh: ["私鑰 d 是 e 對 φ(n)（或 λ(n)）的模反元素，不是對 n。", "gcd(e, φ(n)) ≠ 1 時模反元素不存在，請檢查 p、q 是否正確。", "大數請直接貼上完整數字，不要用科學記號。"],
      en: ["The private exponent d is the inverse of e modulo φ(n) or λ(n), not modulo n.", "If gcd(e, φ(n)) ≠ 1 there is no inverse. Check p and q.", "Paste large numbers in full; scientific notation loses digits."],
    },
  },
  "unicode-escape-codec": {
    example: { input: "\\u8cc7\\u5b89", output: { zh: "資安\nHTML：&#36039;&#23433;", en: "資安\nHTML: &#36039;&#23433;" }, note: { zh: "\\u 後接 4 位 Hex；超出 BMP 的字元（如 emoji）要用 \\u{…} 或兩個代理字元。", en: "\\u takes 4 hex digits. Characters beyond the BMP, such as emoji, need \\u{…} or a surrogate pair." } },
    pitfalls: {
      zh: ["&#36039; 是十進位，&#x8CC7; 是十六進位，兩者表示同一個字。", "XSS 酬載常以跳脫序列繞過過濾，解碼結果只用純文字檢視。", "混合多種格式時，請一次處理一種，再交給其他工具。"],
      en: ["&#36039; is decimal and &#x8CC7; is hex; both are the same character.", "XSS payloads use escapes to slip past filters. View decoded output as plain text only.", "When formats are mixed, decode one at a time and hand off to other tools."],
    },
  },
  "layered-decoder": {
    example: { input: "ZmxhZ3tsYXllcnNfaGF2ZV9hbl9vcmRlcn0%3D", output: { zh: "第 1 層 URL 解碼 → ZmxhZ3tsYXllcnNfaGF2ZV9hbl9vcmRlcn0=\n第 2 層 Base64 → flag{layers_have_an_order}", en: "Layer 1 URL decode → ZmxhZ3tsYXllcnNfaGF2ZV9hbl9vcmRlcn0=\nLayer 2 Base64 → flag{layers_have_an_order}" }, note: { zh: "從最外層開始拆；順序顛倒時 Base64 會因為 %3D 而解不開。", en: "Peel from the outside in. Reversed, Base64 fails on the %3D." } },
    pitfalls: {
      zh: ["純英文單字有時也符合 Base64 格式，會被誤解成亂碼。", "層數上限設太高可能把正確答案再「解」成亂碼，請逐層檢查。", "找到解法後用配方工作區記錄步驟，下次可以直接重跑。"],
      en: ["Plain English words sometimes look like valid Base64 and decode to garbage.", "A high layer limit can decode the right answer into noise. Check each layer.", "Once solved, save the steps in the recipe workspace to rerun them later."],
    },
  },
  "path-traversal-analyzer": {
    example: { input: "..%252f..%252fetc%252fpasswd", output: { zh: "第 1 層 → ..%2f..%2fetc%2fpasswd\n第 2 層 → ../../etc/passwd", en: "Layer 1 → ..%2f..%2fetc%2fpasswd\nLayer 2 → ../../etc/passwd" }, note: { zh: "雙重編碼常用來繞過只解碼一次的過濾器。", en: "Double encoding is used to slip past filters that decode only once." } },
    pitfalls: {
      zh: ["防禦應在「完整解碼並正規化」之後檢查路徑，而不是比對 ../ 字串。", "Windows 同時接受 \\ 與 /，只過濾其中一種不夠。", "%00 空位元組在現代語言多半無效，但舊系統仍可能截斷路徑。"],
      en: ["Defenses must check paths after full decoding and canonicalization, not by matching ../.", "Windows accepts both \\ and /; filtering only one is not enough.", "%00 null bytes rarely work in modern runtimes, but legacy systems may still truncate."],
    },
  },
  "vigenere-cipher": {
    example: { input: { zh: "明文 attackatdawn，金鑰 lemon", en: "Plaintext attackatdawn, key lemon" }, output: "lxfopvefrnhr", note: { zh: "金鑰不斷重複使用，所以密文長時可以用字頻推回金鑰。", en: "The key repeats, so long ciphertexts let frequency analysis recover it." } },
    pitfalls: {
      zh: ["密文少於約 100 個字母時，自動破解很容易猜錯金鑰長度。", "部分題目跳過非字母時不推進金鑰，有些會推進，兩種都要試。", "結果只差幾個字母時，通常是金鑰其中一位錯了，手動修正即可。"],
      en: ["Below roughly 100 letters, automatic solving often guesses the wrong key length.", "Some variants advance the key on non-letters and some do not. Try both.", "If only a few letters are wrong, one key letter is usually off. Fix it manually."],
    },
  },
  "classic-ciphers": {
    example: { input: { zh: "Atbash：uozt", en: "Atbash: uozt" }, output: "flag", note: { zh: "Atbash 把 a↔z、b↔y 對調，加密與解密是同一個動作。", en: "Atbash swaps a↔z, b↔y, so encryption and decryption are the same step." } },
    pitfalls: {
      zh: ["Bacon 密碼常把 A／B 藏在大小寫或兩種字型裡，先轉成 A／B 再解。", "Rail Fence 的欄數與起始偏移都會影響結果，候選要逐一看。", "Affine 的 a 必須與 26 互質，只有 12 個合法值。"],
      en: ["Bacon's cipher often hides A/B as letter case or two fonts. Convert to A/B first.", "Rail Fence depends on both rail count and offset. Check each candidate.", "In Affine, a must be coprime with 26, giving only 12 valid values."],
    },
  },
  "morse-code": {
    example: { input: "... --- ...", output: "SOS", note: { zh: "字母之間用空白分隔，單字之間常用 / 或兩個以上空白。", en: "Letters are separated by spaces; words usually by / or extra spaces." } },
    pitfalls: {
      zh: ["題目可能用 0／1、長短音或其他符號代替點劃，先替換成 . 和 -。", "少了字母間的分隔會讓整串變成無法辨識的長碼。", "摩斯碼不分大小寫，輸出一律以大寫表示。"],
      en: ["Puzzles may use 0/1, sounds or other symbols for dots and dashes. Replace them with . and - first.", "Without letter separators, the whole message becomes one unreadable code.", "Morse is case-insensitive, so output is shown in capitals."],
    },
  },
  "base-family-codec": {
    example: { input: "NBUQ====", output: { zh: "Base32 → hi", en: "Base32 → hi" }, note: { zh: "只有 A–Z 與 2–7、結尾常有 = 的字串，多半是 Base32。", en: "Strings using only A–Z and 2–7, often ending in =, are usually Base32." } },
    pitfalls: {
      zh: ["Base58 去掉了容易混淆的 0、O、I、l，常見於比特幣位址。", "Ascii85 可能包在 <~ 和 ~> 之間，解碼前要去掉。", "Base62 與 Base91 有多種字元表，來源不同時結果可能對不上。"],
      en: ["Base58 omits the confusable 0, O, I and l, and is common in Bitcoin addresses.", "Ascii85 may be wrapped in <~ and ~>; strip them before decoding.", "Base62 and Base91 have several alphabets, so results vary by source."],
    },
  },
  "frequency-analysis": {
    example: { input: { zh: "一段較長的英文密文", en: "A long English ciphertext" }, output: { zh: "重合指數約 0.066 → 單表代換\n約 0.038 → 多表代換或隨機", en: "Index of coincidence ≈ 0.066 → monoalphabetic\n≈ 0.038 → polyalphabetic or random" }, note: { zh: "英文中最常見的字母是 E、T、A、O，最常見的雙字母是 TH、HE。", en: "In English the commonest letters are E, T, A, O, and the commonest digrams TH and HE." } },
    pitfalls: {
      zh: ["樣本少於數百個字母時，頻率分布很不穩定。", "英文參考值不適用於中文拼音或其他語言。", "重合指數低時，可接著用 Vigenère 工具猜金鑰長度。"],
      en: ["With fewer than a few hundred letters, the distribution is unreliable.", "English reference values do not apply to other languages.", "A low index of coincidence suggests trying the Vigenère solver next."],
    },
  },
  "rsa-solver": {
    example: { input: { zh: "e = 3，且明文很短（m³ < n）", en: "e = 3 with a short message (m³ < n)" }, output: { zh: "c 的整數立方根就是 m", en: "The integer cube root of c is m" }, note: { zh: "沒有 padding 的小 e 是 CTF 常見弱點；正式系統使用 OAEP padding 就不會有這個問題。", en: "Small e without padding is a classic CTF weakness. Real systems use OAEP padding to avoid it." } },
    pitfalls: {
      zh: ["每種攻擊只對特定弱參數有效，跑不出結果時先回頭找題目提示。", "p 與 q 太接近時適合 Fermat；d 太小時適合 Wiener。", "n 可分解時，先到 factordb 查詢，比本機運算快得多。"],
      en: ["Each attack targets a specific weakness. If nothing works, look for hints in the challenge.", "Fermat suits close p and q; Wiener suits a small d.", "Check factordb first; known factorizations are much faster than local computation."],
    },
  },
  "brainfuck-interpreter": {
    example: { input: "++++++++[>++++++++<-]>+.", output: "A", note: { zh: "迴圈算出 8 × 8 = 64，再加 1 得到 65，也就是 A。", en: "The loop computes 8 × 8 = 64, plus 1 gives 65: the letter A." } },
    pitfalls: {
      zh: ["[ 與 ] 數量不相等時程式無法執行，請先檢查括號配對。", "需要輸入的程式（含 ,）要先填好標準輸入。", "Ook! 由 Ook. Ook? Ook! 兩兩組成，少一個字會讓指令全部錯位。"],
      en: ["Unbalanced [ and ] prevent execution. Check bracket pairs first.", "Programs that read input (using ,) need standard input filled in.", "Ook! instructions are pairs of Ook. Ook? Ook!; one missing word shifts everything."],
    },
  },
  "jwt-forger": {
    example: { input: { zh: "把 role 改成 admin，alg 選 none", en: "Change role to admin, choose alg none" }, output: "eyJhbGciOiJub25lIiwidHlwIjoiSldUIn0.eyJzdWIiOiJhbGljZSIsInJvbGUiOiJhZG1pbiIsImV4cCI6MTcwMDAwMDAwMH0.", note: { zh: "注意結尾的點：alg=none 的 Token 簽章部分是空的。正確實作的伺服器應拒絕它。", en: "Note the trailing dot: the signature is empty. A correctly implemented server rejects this token." } },
    pitfalls: {
      zh: ["只在 CTF 或取得授權的測試環境使用。", "HS256 偽造需要知道 Secret；可先用字典測試弱 Secret。", "演算法混淆攻擊（RS256 改 HS256）只對錯誤實作有效，現代函式庫多已防範。"],
      en: ["Use it only in CTFs or authorized test environments.", "Forging HS256 requires the secret; test weak secrets with a wordlist first.", "Algorithm confusion (RS256 to HS256) only works against flawed implementations; modern libraries block it."],
    },
  },
  "lsb-steganography": {
    example: { input: { zh: "R、G、B 位元 0，順序 RGB", en: "R, G, B bit 0, order RGB" }, output: "89 50 4E 47 0D 0A 1A 0A …", note: { zh: "擷取出的 bytes 以 PNG 檔頭開始，代表圖片裡藏了另一張 PNG。", en: "The extracted bytes start with a PNG header, so another PNG is hidden inside." } },
    pitfalls: {
      zh: ["JPEG 有損壓縮會破壞 LSB 資料，這類隱寫通常只出現在 PNG、BMP。", "通道順序、位元順序與掃描方向都要試，常見組合是 RGB、bit 0、逐列。", "截圖或經過通訊軟體傳送的圖片多半已被重新壓縮。"],
      en: ["Lossy JPEG compression destroys LSB data, so this is mostly found in PNG and BMP.", "Try channel order, bit order and scan direction. RGB, bit 0, row by row is the usual start.", "Screenshots and images sent through chat apps are usually recompressed."],
    },
  },
  "qr-code-decoder": {
    pitfalls: {
      zh: ["掃描結果若是網址，先看清楚網域再決定是否開啟，QR 釣魚相當常見。", "圖片太小、模糊或有反光時，裁切出 QR 區域再試一次。", "反色（白底黑碼對調）或缺角的 QR 可能需要先修圖。"],
      en: ["If the result is a URL, check the domain before opening it. QR phishing is common.", "If the image is small, blurry or glaring, crop to the code and retry.", "Inverted colors or damaged corners may need image editing first."],
    },
  },
  "hidden-data-scanner": {
    example: { input: { zh: "JPEG 結尾 FF D9 之後還有 50 4B 03 04 …", en: "A JPEG with 50 4B 03 04 … after its FF D9 end marker" }, output: { zh: "檔尾附加了一個 ZIP", en: "A ZIP archive is appended to the file" }, note: { zh: "圖片檢視器會忽略結尾之後的資料，所以圖片看起來完全正常。", en: "Image viewers ignore data after the end marker, so the picture looks normal." } },
    pitfalls: {
      zh: ["短簽章（例如 2 bytes）可能是巧合，擷取後要確認結構完整。", "內嵌資料可能被加密或壓縮，擷取後再用對應工具處理。", "處理來源不明的檔案時，擷取結果不要直接執行。"],
      en: ["Short signatures (such as 2 bytes) can occur by chance. Verify the extracted structure.", "Embedded data may be encrypted or compressed; continue with the matching tool.", "Never execute extracted content from untrusted files."],
    },
  },
  "symmetric-cipher": {
    example: { input: { zh: "AES-128-CBC\nKey 00112233445566778899aabbccddeeff\nIV 全為 0，明文 hello", en: "AES-128-CBC\nKey 00112233445566778899aabbccddeeff\nIV all zeros, plaintext hello" }, output: "9d86c8612e085e93a235794a708af7a9", note: { zh: "PKCS#7 padding 把 5 bytes 補到 16 bytes，所以密文是一整個區塊。", en: "PKCS#7 padding extends 5 bytes to 16, so the ciphertext is one full block." } },
    pitfalls: {
      zh: ["Key 與 IV 是文字還是 Hex 要選對，這是解密失敗最常見的原因。", "ECB 模式下相同明文區塊會得到相同密文，會洩漏資料結構。", "固定或重複使用的 IV 會削弱 CBC 與 CTR 的安全性。"],
      en: ["Picking text versus hex for the key and IV wrongly is the most common cause of failure.", "ECB encrypts identical blocks identically, leaking structure.", "Fixed or reused IVs weaken CBC and CTR."],
    },
  },
  "cyclic-pattern": {
    example: { input: { zh: "32 位元崩潰時 EIP = 0x61616174", en: "32-bit crash with EIP = 0x61616174" }, output: "offset 76", note: { zh: "0x61616174 以 little-endian 讀取是 taaa，位於樣式第 76 個位元組。", en: "Read little-endian, 0x61616174 is taaa, at byte 76 of the pattern." } },
    pitfalls: {
      zh: ["產生與查找要用同一個子序列長度：32 位元用 4，64 位元通常用 8。", "64 位元程式常在 ret 前就崩潰，請改看 RSP 指向的值，而不是 RIP。", "輸入被程式截斷或轉換時，偏移量會對不上，請確認完整樣式有送進去。"],
      en: ["Use the same subsequence length to generate and search: 4 for 32-bit, usually 8 for 64-bit.", "64-bit programs often crash before ret; read the value at RSP rather than RIP.", "If input is truncated or transformed, offsets will not match. Make sure the full pattern arrives."],
    },
  },
  "compression-codec": {
    example: { input: "eJzLSM3JyVfIQJAAOi4GfQ==", output: { zh: "zlib → hello hello hello", en: "zlib → hello hello hello" }, note: { zh: "Base64 以 eJ 開頭，解成 bytes 後是 78 9c，正是 zlib 的檔頭。", en: "Base64 starting with eJ decodes to 78 9c, the zlib header." } },
    pitfalls: {
      zh: ["gzip 以 1f 8b 開頭、zlib 常見 78 01／78 9c／78 da；raw deflate 沒有檔頭。", "HTTP 的 Content-Encoding: deflate 實際上多半是 zlib。", "解壓後不一定是文字，可能是另一個檔案，請用檔案簽章辨識器確認。"],
      en: ["gzip starts with 1f 8b; zlib usually with 78 01, 78 9c or 78 da; raw deflate has no header.", "HTTP Content-Encoding: deflate is usually zlib in practice.", "Decompressed output may be another file rather than text; check it with the file signature checker."],
    },
  },
  "zip-inspector": {
    example: { input: "50 4B 03 04 14 00 09 00 …", output: { zh: "通用旗標 bit 0 = 1（標示為加密）", en: "General-purpose flag bit 0 = 1 (marked as encrypted)" }, note: { zh: "若資料其實沒有加密，就是「偽加密」，把旗標改回 0 即可開啟。", en: "If the data is not actually encrypted, this is fake encryption; clearing the flag opens it." } },
    pitfalls: {
      zh: ["本地檔頭與中央目錄都有加密旗標，修復時兩處都要一致。", "AES 加密的 ZIP 無法用 ZipCrypto 字典測試。", "字典攻擊只會嘗試清單內的密碼，找不到不代表密碼很強。"],
      en: ["Both the local header and central directory carry the flag; keep them consistent when fixing.", "AES-encrypted ZIPs cannot be tested with the ZipCrypto dictionary attack.", "A dictionary attack only tries listed passwords. No match does not prove the password is strong."],
    },
  },
  "png-crc-fixer": {
    example: { input: { zh: "IHDR 寬 768、高 256，CRC 不符", en: "IHDR width 768, height 256, CRC mismatch" }, output: { zh: "找到讓 CRC 相符的正確高度，修正後顯示完整圖片", en: "Finds the height that matches the CRC and reveals the full image" }, note: { zh: "CTF 常把高度改小來藏住圖片下半部，CRC 會因此對不上。", en: "CTFs often shrink the height to hide the bottom of an image, which breaks the CRC." } },
    pitfalls: {
      zh: ["請保留原檔，修復結果另存新檔。", "只有 IHDR 的 CRC 錯誤才適合暴力找寬高；IDAT 損壞無法這樣修。", "看圖軟體可能忽略 CRC 錯誤照常顯示，不能據此判斷檔案沒問題。"],
      en: ["Keep the original and save the repaired file separately.", "Brute-forcing dimensions only applies to IHDR CRC errors; damaged IDAT data cannot be fixed this way.", "Some viewers ignore CRC errors, so a displayed image does not prove the file is intact."],
    },
  },
  "exif-viewer": {
    example: { input: "GPS 25° 2' 0.8\" N", output: { zh: "25.033556（十進位度數）", en: "25.033556 (decimal degrees)" }, note: { zh: "換算方式：度 + 分 ÷ 60 + 秒 ÷ 3600，南緯與西經為負值。", en: "Degrees + minutes ÷ 60 + seconds ÷ 3600; south and west are negative." } },
    pitfalls: {
      zh: ["多數社群平台上傳時會移除 EXIF，但直接傳檔案或用雲端分享通常會保留。", "EXIF 可以被任意修改，時間與座標只能當作線索。", "PNG、HEIC 也可能帶有中繼資料；這裡的清除功能只處理 JPEG。"],
      en: ["Many social platforms strip EXIF, but direct file transfers and cloud sharing usually keep it.", "EXIF can be edited freely. Treat time and location as leads, not proof.", "PNG and HEIC can carry metadata too; the removal feature here handles JPEG only."],
    },
  },
  "audio-spectrogram": {
    example: { input: { zh: "697 Hz 與 1209 Hz 同時出現", en: "697 Hz and 1209 Hz together" }, output: { zh: "DTMF 按鍵 1", en: "DTMF key 1" }, note: { zh: "每個按鍵由一個低頻與一個高頻組成，頻譜圖上會看到兩條平行的亮線。", en: "Each key combines one low and one high tone, shown as two parallel bright lines." } },
    pitfalls: {
      zh: ["藏在頻譜裡的文字常在高頻區，記得調高顯示頻率上限。", "MP3 等有損格式會濾掉高頻，原始 WAV 通常更清楚。", "FFT 越大頻率越精細但時間越模糊，兩種設定都試試看。"],
      en: ["Text hidden in spectrograms is often in high frequencies. Raise the display limit.", "Lossy formats such as MP3 cut high frequencies; the original WAV is usually clearer.", "Larger FFT sizes sharpen frequency but blur time. Try both settings."],
    },
  },
  "recipe-chain": {
    example: { input: "654a784c79306c4d72793…", output: { zh: "From Hex → From Base64 → Inflate\n→ flag{recipe_chaining_works}", en: "From Hex → From Base64 → Inflate\n→ flag{recipe_chaining_works}" }, note: { zh: "每一步都能檢視中間的 bytes，找不到問題時可在任一步設斷點。", en: "Each step shows its intermediate bytes; set a breakpoint anywhere to investigate." } },
    pitfalls: {
      zh: ["步驟順序很重要，解碼要從最外層開始。", "分享連結只包含步驟與參數，不包含輸入資料。", "從 CyberChef 匯入時，未支援的操作會被明確拒絕而不是略過。"],
      en: ["Order matters. Decode from the outermost layer first.", "Share links contain steps and parameters only, never your input.", "When importing from CyberChef, unsupported operations are rejected rather than skipped."],
    },
  },
  "php-unserialize": {
    example: { input: "O:4:\"User\":1:{s:7:\"isAdmin\";b:0;}", output: "O:4:\"User\":1:{s:7:\"isAdmin\";b:1;}", note: { zh: "s:7 是字串長度；手動修改字串時長度不對，PHP 就會解析失敗，這裡會自動重算。", en: "s:7 is the string length. Hand edits that break it make PHP fail; this tool recalculates it." } },
    pitfalls: {
      zh: ["private 與 protected 屬性名稱前後有 \\0 字元，複製時容易遺失。", "Cookie 裡的序列化資料常先經過 URL 或 Base64 編碼，要先解開。", "只在授權的測試環境驗證；反序列化漏洞可能造成遠端程式執行。"],
      en: ["Private and protected property names contain \\0 bytes that are easily lost when copying.", "Serialized data in cookies is often URL- or Base64-encoded; decode it first.", "Test only in authorized environments. Deserialization flaws can lead to remote code execution."],
    },
  },
  "pickle-analyzer": {
    example: { input: "cos\\nsystem\\n(S'id'\\ntR.", output: { zh: "匯入 os.system，並以 REDUCE 呼叫，參數為 'id'", en: "Imports os.system and calls it via REDUCE with argument 'id'" }, note: { zh: "pickle.load 會直接執行這行指令；這裡只讀 opcode，不會執行。", en: "pickle.load would run this command. This tool only reads opcodes and never executes them." } },
    pitfalls: {
      zh: ["不要對來源不明的 .pkl、.pt 檔案執行 pickle.load 或 torch.load。", "PyTorch 檔案是 ZIP，裡面的 data.pkl 才是 pickle。", "沒有警示不代表安全，攻擊者可能使用較少見的模組。"],
      en: ["Never run pickle.load or torch.load on untrusted .pkl or .pt files.", "PyTorch files are ZIP archives; the pickle is the data.pkl inside.", "No warnings does not mean safe. Attackers can use less common modules."],
    },
  },
  "md5-generator": {
    example: { input: "hello", output: "5d41402abc4b2a76b9719d911017c592", note: { zh: "同一段文字在任何地方算出來的 MD5 都一樣，所以適合拿來核對檔案。", en: "The same text always gives the same MD5 anywhere, which is why it works for checking files." } },
    pitfalls: {
      zh: ["MD5 可以被刻意製造碰撞，不要拿來存密碼或驗證來源，請改用 SHA-256 以上。", "多一個空白或換行，MD5 就完全不同；從編輯器複製時特別容易多帶換行。", "核對檔案請用檔案模式，把檔案內容貼成文字會改變位元組。"],
      en: ["MD5 collisions can be produced on purpose. Do not use it for passwords or authenticity; use SHA-256 or stronger.", "One extra space or newline changes the MD5 completely. Text copied from editors often carries a newline.", "Use file mode to check files. Pasting file contents as text changes the bytes."],
    },
  },
  "sha256-generator": {
    example: { input: "hello", output: "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824", note: { zh: "SHA-256 固定是 64 個 Hex 字元；長度不對通常是複製時少了字。", en: "SHA-256 is always 64 hex characters; a different length usually means a copy error." } },
    pitfalls: {
      zh: ["官方公布的雜湊要從 HTTPS 官網取得，和下載檔放在同一個被入侵的地方就沒有意義。", "大小寫不影響比對結果，A1B2 和 a1b2 是同一個值。", "雜湊只能確認檔案沒變，不能證明檔案本身安全。"],
      en: ["Get the published hash from the official HTTPS site; a hash hosted next to a compromised download proves nothing.", "Case does not matter: A1B2 and a1b2 are the same value.", "A matching hash shows the file is unchanged, not that it is safe."],
    },
  },
  "base32-codec": {
    example: { input: "flag", output: "MZWGCZY=", note: { zh: "Base32 每 5 個位元組變成 8 個字元，不足時用 = 補齊。", en: "Base32 turns every 5 bytes into 8 characters and pads the rest with =." } },
    pitfalls: {
      zh: ["Base32 只有大寫 A–Z 和 2–7；出現 0、1、8、9 代表可能是別的編碼。", "TOTP 金鑰常省略 = 補位或加上空格，解碼前先整理。", "Base32hex 用的是 0–9 和 A–V，字元表不同，結果也會不同。"],
      en: ["Base32 uses only A–Z and 2–7. A 0, 1, 8 or 9 suggests another encoding.", "TOTP secrets often drop = padding or add spaces. Clean them first.", "Base32hex uses 0–9 and A–V, a different alphabet with different results."],
    },
  },
  "base58-codec": {
    example: { input: "hello", output: "Cn8eVZg", note: { zh: "Base58 沒有固定的區塊長度，輸出長度會隨內容變化，也沒有 = 補位。", en: "Base58 has no fixed block size, so output length varies and there is no = padding." } },
    pitfalls: {
      zh: ["比特幣位址是 Base58Check，最後 4 個位元組是校驗碼，解出來會多一段。", "Flickr、Ripple 等服務使用不同的字元表，同一串字解出來會不一樣。", "開頭的 1 代表原始資料開頭的 0x00 位元組，不是數字 1。"],
      en: ["Bitcoin addresses use Base58Check; the last four bytes are a checksum.", "Flickr, Ripple and others use different alphabets, so the same string decodes differently.", "Each leading 1 stands for a leading 0x00 byte, not the digit 1."],
    },
  },
  "hex-codec": {
    example: { input: "flag", output: "66 6c 61 67", note: { zh: "每個字元對應一個位元組；中文字會變成 3 個位元組，例如「資」是 e8 b3 87。", en: "Each ASCII character is one byte; a Chinese character such as 資 becomes three: e8 b3 87." } },
    pitfalls: {
      zh: ["Hex 長度一定是偶數；奇數長度代表少貼或多貼了一個字元。", "解出亂碼時，原始資料可能不是 UTF-8 文字，例如圖片或壓縮檔。", "\\x41 這類跳脫寫法請改用 Unicode／跳脫序列工具。"],
      en: ["Hex length is always even. An odd length means a character was lost or added.", "Garbled output may mean the bytes are not UTF-8 text, such as an image or archive.", "For escapes like \\x41, use the Unicode escape tool."],
    },
  },
  "binary-text-converter": {
    example: { input: "Hi", output: "01001000 01101001", note: { zh: "H 是 72，二進位 01001000；前面的 0 不能省略。", en: "H is 72, or 01001000 in binary; the leading zero must stay." } },
    pitfalls: {
      zh: ["總位元數不是 8 的倍數時，最常見的原因是少了前導 0。", "題目若是 7 位元一組，代表使用 7-bit ASCII，要先補成 8 位元。", "只有兩種符號的密文（例如 A／B）也可能是 Bacon 密碼，不一定是二進位。"],
      en: ["If the bit count is not a multiple of 8, a leading zero is usually missing.", "Groups of seven bits mean 7-bit ASCII; pad them to eight first.", "Ciphertext with two symbols such as A/B may be Bacon's cipher rather than binary."],
    },
  },
  "html-entity-codec": {
    example: { input: "<script>alert(1)</script>", output: "&lt;script&gt;alert(1)&lt;/script&gt;", note: { zh: "轉換後瀏覽器只會把它當文字顯示，不會執行腳本。", en: "After encoding, the browser shows it as text instead of running the script." } },
    pitfalls: {
      zh: ["HTML 實體只適用於 HTML 內文；放進 JavaScript 字串或 URL 參數需要不同的跳脫方式。", "重複編碼會出現 &amp;lt; 這類結果，解碼一次後仍有 & 時要再解一次。", "輸出到網頁時應由框架自動跳脫，手動編碼容易漏掉。"],
      en: ["Entities only protect HTML text. JavaScript strings and URL parameters need different escaping.", "Double encoding produces &amp;lt;. If & remains after decoding, decode again.", "Let your framework escape output automatically; manual encoding is easy to miss."],
    },
  },
  "rot13": {
    example: { input: "synt{ebg13}", output: "flag{rot13}", note: { zh: "看到 synt、fynt 這類字開頭時，八成就是 ROT13 版本的 flag。", en: "A string starting with synt is almost always a ROT13 flag." } },
    pitfalls: {
      zh: ["ROT13 不是加密，任何人都能還原。", "數字不會跟著轉；數字也被位移時，可能是 ROT18 或 ROT47。", "轉完還是看不懂，代表位移量不是 13，請用 Caesar 暴力枚舉。"],
      en: ["ROT13 is not encryption; anyone can reverse it.", "Digits stay the same. If digits are shifted too, try ROT18 or ROT47.", "If the result is still unreadable, the shift is not 13. Use the Caesar brute-forcer."],
    },
  },
  "spf-record-analyzer": {
    example: { input: "v=spf1 include:_spf.google.com ~all", output: { zh: "include：套用 Google 的 SPF（1 次 DNS 查詢）\n~all：其他來源標成 SoftFail", en: "include: apply Google's SPF (1 DNS lookup)\n~all: mark other sources SoftFail" }, note: { zh: "include 裡面的記錄也會計入 10 次上限，實際查詢次數通常比表面多。", en: "Records behind include count toward the limit of 10, so the real total is usually higher." } },
    pitfalls: {
      zh: ["一個網域只能有一筆 v=spf1 記錄，兩筆會讓收件端回傳 PermError。", "SPF 只檢查信封寄件者（Return-Path），使用者看到的 From 要靠 DMARC 保護。", "改用新的寄信服務時記得加進 SPF，否則正常信件也會被判失敗。"],
      en: ["A domain may have only one v=spf1 record; two cause PermError.", "SPF checks the envelope sender (Return-Path). The visible From needs DMARC.", "Add new mail services to SPF, or legitimate mail will fail too."],
    },
  },
  "dmarc-record-analyzer": {
    example: { input: "v=DMARC1; p=none; rua=mailto:dmarc@example.com", output: { zh: "p=none：只收報告，不攔截偽冒郵件", en: "p=none: reports only, spoofed mail is not blocked" }, note: { zh: "p=none 適合導入初期觀察，確認合法來源都通過後，再升級到 quarantine 或 reject。", en: "p=none suits the observation phase. Once legitimate sources pass, move to quarantine or reject." } },
    pitfalls: {
      zh: ["DMARC 記錄要放在 _dmarc 子網域，不是網域本身。", "SPF 或 DKIM 通過還不夠，網域還要和 From 對齊，DMARC 才算通過。", "一開始就設 reject 可能擋掉電子報、客服系統等合法寄件來源。"],
      en: ["The record lives at the _dmarc subdomain, not the domain itself.", "Passing SPF or DKIM is not enough; the domain must also align with From.", "Starting with reject can block legitimate senders such as newsletters or help desks."],
    },
  },
  "json-formatter": {
    example: { input: "{\"b\":1,\"a\":true}", output: "{\n  \"a\": true,\n  \"b\": 1\n}", note: { zh: "勾選排序欄位後，兩份 JSON 就能逐行比對。", en: "With key sorting on, two JSON documents can be compared line by line." } },
    pitfalls: {
      zh: ["JSON 不接受結尾多餘的逗號，也不接受單引號。", "超過 2^53 的整數會失去精度，ID 之類的大數字建議用字串表示。", "註解（// 或 /* */）不是合法 JSON，JSON5 或 JSONC 需要先移除註解。"],
      en: ["JSON does not allow trailing commas or single quotes.", "Integers above 2^53 lose precision; store large IDs as strings.", "Comments (// or /* */) are not valid JSON; remove them from JSON5 or JSONC first."],
    },
  },
  "regex-tester": {
    example: { input: "\\b\\d{1,3}(?:\\.\\d{1,3}){3}\\b\nfrom 10.0.0.5 to 192.168.1.1", output: { zh: "符合 2 筆：10.0.0.5、192.168.1.1", en: "2 matches: 10.0.0.5, 192.168.1.1" }, note: { zh: "這個 Pattern 也會符合 999.1.1.1，需要精確驗證 IP 時要另外檢查範圍。", en: "This pattern also matches 999.1.1.1; check ranges separately when validating IPs." } },
    pitfalls: {
      zh: ["這裡使用 JavaScript 語法；Python、PCRE 的部分寫法（例如 (?P<name>)）不一樣。", "沒有 g 只會找第一筆；要找全部記得加上 g。", "(a+)+ 這類巢狀量詞容易造成 ReDoS，用在伺服器上可能被拿來癱瘓服務。"],
      en: ["This uses JavaScript syntax; some Python or PCRE forms such as (?P<name>) differ.", "Without g only the first match is found.", "Nested quantifiers like (a+)+ invite ReDoS and can take down a server."],
    },
  },
  "uuid-generator": {
    example: { input: "017f22e2-79b0-7cc3-98c4-dc0c0c07398f", output: { zh: "v7（Unix 毫秒時間＋隨機）\n建立時間 2022-02-22T19:22:22.000Z", en: "v7 (Unix milliseconds plus random)\nCreated 2022-02-22T19:22:22.000Z" }, note: { zh: "這是 RFC 9562 的範例值；v7 的前 12 個 Hex 字元就是毫秒時間戳。", en: "This is the RFC 9562 example; the first 12 hex characters of a v7 UUID are a millisecond timestamp." } },
    pitfalls: {
      zh: ["UUID 不是密碼也不是存取權杖，不能拿來當作唯一的授權依據。", "v1 會洩漏產生時間與網卡 MAC 位址，對外公開時要注意。", "v7 能推算建立時間；不想讓別人知道建立時間時請改用 v4。"],
      en: ["A UUID is not a secret or access token and must not be the only authorization check.", "v1 reveals its creation time and the network card's MAC address.", "v7 reveals its creation time; use v4 when that should stay private."],
    },
  },
  "bitcoin-address-validator": {
    example: { input: "1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa", output: { zh: "有效 · P2PKH · 主網 · Base58Check\nHASH160：62e907b15cbf27d5425399ebf6f0fb50ebb88f18", en: "Valid · P2PKH · Mainnet · Base58Check\nHASH160: 62e907b15cbf27d5425399ebf6f0fb50ebb88f18" }, note: { zh: "這是比特幣創世區塊的收款地址。把最後一個字母 a 改成 b，校驗碼就會對不上。", en: "This is the genesis block's payout address. Change the final a to b and the checksum fails." } },
    pitfalls: {
      zh: ["地址有效只代表格式正確，不代表是對的收款人；剪貼簿惡意程式會把你複製的地址換成攻擊者的。", "「地址投毒」詐騙會用開頭結尾都很像的地址轉小額給你，複製歷史紀錄時要逐字核對。", "比特幣轉錯就拿不回來；第一次轉帳先小額測試。"],
      en: ["A valid address only means a correct format, not the right recipient. Clipboard malware swaps copied addresses for the attacker's.", "Address poisoning sends you dust from a look-alike address; check every character before copying from your history.", "Bitcoin transfers cannot be reversed. Send a small test amount first."],
    },
  },
  "bitcoin-hash-calculator": {
    example: { input: "hello", output: "SHA-256  2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824\nSHA-256d 9595c9df90075148eb06860365df33584b75bff782a510c6cd4883a419833d50", note: { zh: "雙重 SHA-256 就是把第一次的「位元組」結果再算一次，不是對 Hex 字串再算。", en: "Double SHA-256 hashes the raw bytes of the first digest again, not its hex string." } },
    pitfalls: {
      zh: ["區塊瀏覽器顯示的交易 ID 與區塊雜湊是位元組反轉後的結果，和直接計算的順序相反。", "公鑰、交易資料要用 Hex 模式輸入；當成文字會算出完全不同的結果。", "雜湊不能還原出原始資料，也不能從地址推回私鑰。"],
      en: ["Block explorers show transaction IDs and block hashes byte-reversed compared with the raw digest.", "Enter public keys and transaction data in hex mode; hashing them as text gives different results.", "A hash cannot be reversed, and an address does not reveal its private key."],
    },
  },
  "countdown-timer": {
    pitfalls: {
      zh: ["電腦或手機進入休眠時計時提示可能延遲，請關閉自動鎖定。", "提示音預設關閉，需要聲音時先開啟並測試音量。", "投影前先進入全螢幕確認字體大小，教室後排也能看清楚。"],
      en: ["Sleep mode can delay alerts. Turn off auto-lock.", "Sound is off by default. Turn it on and test the volume if you need it.", "Enter fullscreen before projecting to check the digits are readable from the back of the room."],
    },
  },
  "stopwatch": {
    pitfalls: {
      zh: ["記圈資料只存在目前頁面，重新整理前先複製。", "最多保留 100 筆記圈，超過時請先匯出。", "手動按鍵有反應時間誤差，正式比賽請使用專用計時設備。"],
      en: ["Lap records live only on this page. Copy them before reloading.", "Up to 100 laps are kept. Export before you exceed it.", "Manual taps include reaction time. Use dedicated equipment for official races."],
    },
  },
  "random-picker": {
    pitfalls: {
      zh: ["同名的項目會合併成一筆，請加上座號區分。", "抽中的名單在重設前不會再被抽到；需要可重複抽時請重設。", "公開抽籤時建議投影操作過程，讓參與者看到結果。"],
      en: ["Identical names are merged into one entry. Add numbers to tell them apart.", "Picked names are not drawn again until you reset.", "For public draws, project the screen so everyone sees the result."],
    },
  },
  "dice-roller": {
    pitfalls: {
      zh: ["每次擲骰都是獨立事件，連續出現同一點數也屬於正常機率。", "最近十次結果在重新整理後會清除。", "多顆骰子的總和不是平均分布，例如兩顆六面骰最常出現 7。"],
      en: ["Each roll is independent. Repeats are normal probability.", "The last ten results are cleared on reload.", "Totals of several dice are not uniform: two six-sided dice most often total 7."],
    },
  },
};
