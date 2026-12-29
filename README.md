# SecTools · 資安、CTF 與日常工具

**🌐 [tools.sectools.tw](https://tools.sectools.tw/)（繁體中文） · [tools.sectools.tw/en](https://tools.sectools.tw/en/)（English）**

82 個免費瀏覽器工具，涵蓋資安分析、CTF 解題與課堂日常用途。提供繁體中文與英文介面，免註冊，工具輸入在本機處理。

> **English:** 82 free browser tools for security analysis, CTF challenges and everyday use, including fullscreen exam timers, a stopwatch, random draws, team generation and dice. Available in Traditional Chinese and English. No account or uploads.

快速入口：[日常工具](https://tools.sectools.tw/categories/everyday/) · [考試倒計時](https://tools.sectools.tw/countdown-timer/) · [CTF 學習路徑](https://tools.sectools.tw/learn/) · [操作教學](https://tools.sectools.tw/guides/)

[English documentation](README.en.md)

## CTF 與 AI 協作

[Flag 格式檢查](https://tools.sectools.tw/flag-checker/)與[二進位檔案比對](https://tools.sectools.tw/file-diff/)提供可預覽的 JSON 摘要，只列出位置、大小及問題類型。遵守比賽規則，敏感內容請使用離線版本。

[AI 使用說明](https://tools.sectools.tw/ai/)提供可下載的 Agent Skill。瀏覽器和 Node.js 22 以上的 CLI 共用 \`public/skills/sectools-check/scripts/checks.mjs\`。靜態目錄 [tools.json](https://tools.sectools.tw/tools.json) 由網站工具清單產生，只有標記 \`localCheck\` 的項目支援這個 Skill。修改 Skill 後執行 \`(cd public/skills && zip -0 -X sectools-check.zip sectools-check/SKILL.md sectools-check/scripts/*.mjs)\`，再執行測試。

## 配方工作區

[中文工作區](https://tools.sectools.tw/recipe-chain/) · [English workspace](https://tools.sectools.tw/en/recipe-chain/) · [8 份配方教學](https://tools.sectools.tw/recipes/) · [與 CyberChef 的比較](https://tools.sectools.tw/cyberchef-alternative/)

- 65 種可串接操作：編解碼、雜湊、HMAC、加解密、解壓縮、文字整理、JSON／JWT、IOC 與二進位處理。操作數與全站 82 個獨立工具是不同計數。
- 自動或手動執行、逐步執行、操作前斷點、停用步驟、拖曳與上下按鈕排序、各步結果檢視。運算在可終止的 Web Worker 中執行，15 秒逾時停止。
- UTF-8／Hex／Base64 與原始檔案輸入，完整 bytes 下載；輸入上限 10 MiB、100 步、單步輸出 20 MiB、保留結果總量 64 MiB，畫面預覽前 64 KiB。裝置效能仍會影響處理速度。
- 按下儲存才寫入本機配方（最多 50 份），保存名稱、操作與參數，不存輸入。參數可能含金鑰，分享連結與 JSON 前請先檢查。支援自有 JSON 匯入／匯出及部分 CyberChef JSON 操作；不支援的操作或參數會拒絕整份匯入。
- 手機使用直向選單與換行分類，不需橫向滑動導覽。工作區依輸入、操作、步驟、輸出排列，支援觸控排序按鈕，輸入字級至少 16px。

教材涵蓋多層解碼、IOC 清理、JWT claims、JSON、SHA-256、ROT13 與名單整理，提供範例、預期輸出與可直接載入的步驟。功能範圍見 [docs/FEATURE_PARITY.md](docs/FEATURE_PARITY.md)；目前不宣稱完整相容 CyberChef。

## 目前工具

- 日常工具：全螢幕倒計時、線上碼錶、隨機抽籤與平均分組、骰子與擲硬幣

- 編碼與雜湊：Base64、URL Codec、Hash、HMAC、SRI
- 密碼與驗證：JWT Decoder、JWT/JWK Signature Verifier、安全密碼產生器、密碼強度檢查、TOTP/HOTP 驗證碼
- 威脅分析：IOC Extractor、URL Defang / Refang、Entropy Calculator
- 網路與風險：IPv4 CIDR Calculator、IPv4 CIDR Aggregator、IPv6 CIDR Calculator、IPv4/IPv6 位址轉換、HTTP Message Parser、DNS Wire Message Decoder、CVSS v3.1 Calculator
- 網站與郵件：Security Headers Analyzer、CSP Policy Analyzer、Email Header Analyzer
- 鑑識與分析：File Signature Checker、PCAP Summary Analyzer、String Extractor、Forensic Timestamp Decoder
- 進階分析：Secret Scanner、Hash Identifier、Hex Viewer、Suspicious URL Analyzer、chmod Calculator
- CTF：配方工作區、PHP 反序列化檢視與編輯、RSA 自動求解器、Vigenère 密碼破解、古典密碼工具組（Atbash／ROT47／Affine／Rail Fence／Bacon）、字母頻率分析、摩斯密碼、JWT 偽造、Brainfuck／Ook!、QR Code 解碼、XOR Tool、Caesar Brute Force、Base/ASCII Converter、Integer Pack/Unpack、Cyclic Pattern 偏移計算（pwntools cyclic）、AES／DES／3DES／RC4 加解密、RSA Math Helper、Unicode/Escape Codec、多層編碼解碼器、Path Traversal Analyzer
- 隱寫與鑑識：Python Pickle 安全分析（靜態反組譯）、LSB 隱寫分析（位元平面檢視）、檔案隱藏資料掃描器（binwalk-lite）、ZIP 分析（偽加密修復、ZipCrypto 字典攻擊）、PNG 寬高／CRC 修復、EXIF／GPS 中繼資料檢視、音訊頻譜圖與 DTMF 解碼、gzip／zlib 解壓縮、Base32／58／85／91 編解碼

首頁的「智慧貼上」可以直接貼上 JWT、雜湊、Base64、IP、網址、郵件標頭等資料，或拖放圖片、ZIP、音檔、PCAP，會自動判斷該用哪個工具並帶入內容開啟（資料只在分頁記憶體中傳遞，不進網址也不送出）。頂部搜尋框與 Ctrl + K 也能辨識貼上的資料。

每個工具都有中英文獨立靜態網址（`/<tool>/` 與 `/en/<tool>/`）、SEO metadata、hreflang、分享預覽圖與結構化資料。操作說明與 FAQ 依資安或日常用途區分。

## 日常工具

| 工具 | 功能 | English |
|---|---|---|
| [全螢幕倒計時](https://tools.sectools.tw/countdown-timer/) | 大字投影、自訂標題、1 秒至 24 小時、今天指定結束時間、暫停／繼續、預設靜音、可選提示音 | [Fullscreen timer](https://tools.sectools.tw/en/countdown-timer/) |
| [線上碼錶](https://tools.sectools.tw/stopwatch/) | 全螢幕、百分之一秒顯示、100 筆記圈、累計與單段時間、複製紀錄 | [Stopwatch](https://tools.sectools.tw/en/stopwatch/) |
| [隨機抽籤與分組](https://tools.sectools.tw/random-picker/) | 一行一個名稱、去除重複、排除已抽中者、平均分組、複製結果，最多 1,000 項 | [Random picker](https://tools.sectools.tw/en/random-picker/) |
| [骰子與擲硬幣](https://tools.sectools.tw/dice-roller/) | D4／D6／D8／D10／D12／D20／D100、硬幣、一次 1–20 顆、加總、最近 10 次紀錄 | [Dice & coins](https://tools.sectools.tw/en/dice-roller/) |

**考試使用：** 輸入標題與時長，按開始後切換全螢幕。結束會顯示「時間到，請停筆」，預設不出聲。指定結束時間使用裝置的本地時間，須晚於現在且在今天之內。暫停後繼續會延後實際結束時間。

倒計時以絕對結束時間計算，不靠累加背景計時器的 tick；切回分頁時會校正剩餘時間。同一分頁重新整理可從 `sessionStorage` 恢復。考試時仍須保持裝置與螢幕開啟，休眠可能延遲聲音提醒。不支援原生 Fullscreen API 的瀏覽器會改用滿版顯示，支援 Popover API 時進入瀏覽器最上層，避免一般浮動橫幅遮擋。可用頁面按鈕或 Escape 退出。

抽籤與骰子使用 Web Crypto 亂數及 rejection sampling，分組使用 Fisher–Yates 洗牌。各組人數最多差一人；完全同名視為同一項，請用座號區分。碼錶、名單與骰子紀錄不持久保存，重新整理即清除。

實作：`components/daily-tools.tsx`；時間與隨機運算：`lib/daily-utils.ts`。

## CTF 學習區

[繁體中文學習區](https://tools.sectools.tw/learn/) 與 [English learning path](https://tools.sectools.tw/en/learn/) 提供原創入門路徑：Base64、Caesar／ROT13、JWT Claims、URL＋Base64 多層編碼。每關都有題目、逐步提示、工具帶入、返回題目連結、Flag 驗證與可展開的解題說明。完成進度只存關卡 slug 於本機，不保存提交內容。答案驗證為公開的前端練習，並非競賽評分系統。

教材在 `lib/learning.ts`；新增關卡需補齊中英文內容、有效工具 slug 與對應測試。`/workflows/<slug>/` 另提供編碼辨識、可疑連結、JWT 除錯、檔案初判的情境入口。兩種內容均列入 sitemap、llms.txt 與站內導覽。

## 使用規範與免責聲明

資安工具與教學僅供學習、CTF、研究及合法授權的安全測試。請只操作自己擁有或已取得明確授權的系統與資料，並遵守授權範圍；禁止用於未經授權的入侵、竊取資料、破壞服務、詐騙或其他違法行為。

工具以現況提供，不保證結果正確、完整或持續可用。使用者應自行驗證輸出、遵守適用法律，並對自己的操作及後果負責。本聲明不排除依法不得排除的責任。網站每頁頁尾均有提醒，完整中英文說明見[使用規範與免責聲明](https://tools.sectools.tw/about/#responsible-use)／[Responsible use & disclaimer](https://tools.sectools.tw/en/about/#responsible-use)。

## 網站功能

- **品牌玻璃介面**：沿用 SecTools 橘色與深藍，採用懸浮導覽、半透明面板、細緻高光與圓角工具卡片；首頁直接進入搜尋、資料辨識、全螢幕計時及 CTF 練習。日常工具使用橘銅色計時面板與可視化骰子，支援手機及明暗模式；全螢幕保留不透明高對比背景。瀏覽器不支援模糊或使用者偏好降低透明度時，面板使用實色。

- **全站快速搜尋**：任何頁面按 `Ctrl/⌘ + K`（或 `/`）開啟搜尋面板，支援中英文、多關鍵字與方向鍵操作。
- **可分享的篩選網址**：首頁搜尋與分類會同步到網址，例如 `/?q=jwt`、`/?category=ctf`，保留 `SearchAction` 語意標記（Google 已停止顯示 Sitelinks Search Box）。
- **分類頁**：`/categories/<slug>/` 為每個分類提供獨立介紹與工具清單，並列入 sitemap。
- **收藏與最近使用**：首頁卡片與工具頁皆可收藏；造訪工具頁會自動記入最近使用（僅存 slug 於 localStorage）。
- **深色模式**：預設跟隨系統，可手動切換並記住選擇。
- **中英雙語**：`/en/` 提供完整英文版（含每個工具的操作介面）。工具介面使用 `t("中文")` 與 `lib/i18n-en.ts` 字典，或依 `useLocale()` 提供明確的雙語文案（日常工具）；頁面內容在 `lib/content-en.ts`。
- **曝光**：`/llms.txt` 給 AI 搜尋與助理、部署後自動通知 IndexNow（Bing 等），並可用 repository variables 設定 Google／Bing 驗證碼。詳見 [docs/GROWTH.md](docs/GROWTH.md)。
- **SEO**：每頁具 canonical、Open Graph／Twitter、`WebApplication`／`BreadcrumbList`／`FAQPage`／`ItemList` 結構化資料、Web App Manifest 與 sitemap。

## 本機開發

需求：Node.js 22.13 或更新版本。

```bash
npm ci
npm run dev
```

完整驗證：

```bash
npm run check
```

瀏覽器端對端測試（逐一以中英文介面驗證每個工具的計算結果、搜尋與收藏流程，並檢查各頁在 320–1280px 不會水平溢出；需先 build）：

```bash
npx playwright install chromium   # 第一次執行時
npm run test:e2e
```

只測新增的日常工具（仍須先完成 build）：

```bash
E2E_FILTER='tool (countdown-timer|stopwatch|random-picker|dice-roller)' npm run test:e2e
```

測試涵蓋倒數到時、暫停／恢復、重新整理復原、全螢幕退出、記圈、抽籤排除與分組、骰子範圍及加總。單元測試另驗證背景延遲下的時間計算、亂數拒絕取樣與分組完整性。靜態輸出位於 `out/`。

## GitHub Pages

Repo 已包含 `.github/workflows/deploy-pages.yml`。推送到 `main` 後：

1. 在 GitHub repo 的 **Settings → Pages → Build and deployment** 選擇 **GitHub Actions**。
2. Workflow 會自動判斷 user site（`owner.github.io`）或 project site（`owner.github.io/repo`）的 base path。
3. 如使用自訂網域，將 `NEXT_PUBLIC_SITE_URL` 與 DNS 設定改為正式網址，並在 `public/` 加入 `CNAME`。

目前正式網域設定為 `tools.sectools.tw`；自訂網域從網站根目錄提供內容，因此 GitHub Actions 會停用 `/sectools` base path，避免 CSS/JavaScript 資源路徑錯誤。

## 安全模型

- Repo 原始碼不使用第三方 CDN、字型、追蹤器或遠端腳本。正式網域目前可觀察到 Cloudflare Zaraz 注入 AdSense 與分析腳本；這些設定不受 Git 管理，需由網站管理者在 Cloudflare 端停用或調整。
- 使用 Web Crypto API 處理 Hash、HMAC 與密碼學安全亂數。
- 資料分析工具各有輸入大小與運算限制；日常抽籤最多 1,000 項／100,000 字元，骰子最多 20 顆。
- 不使用 `innerHTML` 呈現使用者輸入；結果一律當作純文字。
- 收藏與最近使用只存工具 slug；CTF 進度只存關卡 slug。倒計時的標題、時長與執行狀態存於該分頁的 `sessionStorage`，重設可清除有效計時。其他日常工具的輸入與結果僅留在記憶體。

GitHub Pages 無法自訂 HTTP response headers。請在自訂網域前方的 Cloudflare / reverse proxy 設定 CSP、HSTS、Permissions-Policy 等 response headers；不要使用 HTML `<meta http-equiv="Content-Security-Policy">`，Cloudflare 的自動 nonce／分析功能可能改寫該標籤並阻止 Next.js hydration。建議加入：

```text
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=()
X-Content-Type-Options: nosniff
```

Cloudflare 端也應關閉 Zaraz 與 Web Analytics 自動注入，避免加入未由 repo 管理的追蹤腳本，並在每次部署後以真實瀏覽器驗證至少一個互動工具。

## 新增工具

1. 在 `lib/tool-catalog.ts` 加入工具 metadata（分類需已存在於 `categories`；新增分類時一併填寫 `slug`、`summary` 與 `intro`）。
2. 實作純前端元件並在 `components/tool-workbench.tsx` 註冊；日常工具集中於 `components/daily-tools.tsx`。
3. 將可測試的核心運算放進適當的 `lib/*-utils.ts`，補上測試。
4. 在 `lib/content-en.ts` 加入英文頁面內容，並補齊介面雙語文案（字典或 `useLocale()`）。瀏覽器測試會檢查英文工具是否殘留中文。
5. 在 `tests/e2e/site.e2e.mjs` 的 `specs` 加入該工具的瀏覽器測試（中英文頁面都會跑）。
6. 依下方「分享預覽圖」產生新工具的中英文圖片。
7. 更新 README 工具數量與功能說明，執行 `npm run check` 與 `npm run test:e2e`。

## 授權

程式碼建議以 MIT License 發布；品牌名稱與識別仍屬 SecTools.tw。

### 品牌與文案

Logo 採用橘色與深藍組成的 S，頁首、favicon、手機圖示和分享圖片共用 `lib/brand.ts`。工具 Logo 連回目前語言的工具首頁；頁尾另有導向 [SecTools.tw](https://sectools.tw/) 的主站推廣區，介紹資安文章、實作筆記與網頁遊戲。連結帶固定 UTM 來源參數，不包含工具輸入，也沒有新增追蹤腳本。

全站中英文改用用途、操作與限制的直接說明。82 個工具各自提供介紹與三個操作步驟，不再產生共用操作模板。新增內容請參考 [文案準則](docs/VOICE.md)。

重建向量與手機圖示（需先安裝 Playwright Chromium）：

```bash
node scripts/brand-assets.mjs
```

### 分享預覽圖

首頁、工具與教學頁共有 146 張中英文 1200×630 分享圖（`public/og.jpg`、`public/og-en.jpg`、`public/og/`）。修改 Logo、標題或介紹後執行：

```bash
FONT_DIR=/path/to/fonts node scripts/og-images.mjs   # 或只重畫指定項目：… node scripts/og-images.mjs <slug>
```

`FONT_DIR` 需包含 `@fontsource/noto-sans-tc` 的 `noto-sans-tc-chinese-traditional-{500,900}-normal.woff2` 與 `@fontsource-variable/inter` 的 `inter-latin-wght-normal.woff2`。缺圖時單元測試會失敗提醒。
