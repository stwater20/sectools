# 曝光與成長計畫（Growth playbook）

網站本身已做好的部分，以及需要網站擁有者在站外執行的步驟。

## 已在程式內完成

| 項目 | 內容 |
|---|---|
| 中英雙語 | 每個頁面都有 `/…` 與 `/en/…` 兩個版本，`<html lang>`、canonical 與 hreflang（zh-Hant-TW / en / x-default）皆正確 |
| Sitemap | `/sitemap.xml` 依工具、教學、情境頁與學習關卡自動生成；只對有編輯日期的內容輸出 lastmod，中英與 x-default 對應一致 |
| 結構化資料 | WebSite + SearchAction（語意標記，Google 已停用搜尋框呈現）、Organization、ItemList、WebApplication、HowTo、BreadcrumbList、FAQPage、CollectionPage |
| 長尾內容 | 每個工具頁都有獨立的介紹、步驟、使用情境與 FAQ（中英各一份） |
| 教學指南 | `/guides/` 7 篇中英對照長文（CTF 入門、編碼辨識、照片 EXIF 隱私、JWT 檢查清單、AI 模型 pickle 風險、PNG CRC、釣魚網址），TechArticle + FAQPage 結構化資料，並與工具頁雙向連結 |
| 分享預覽 | 每個工具與教學都有專屬的中英文分享圖（`public/og/`，由 `scripts/og-images.mjs` 產生），首頁使用 `og.jpg`／`og-en.jpg`；Twitter／X summary_large_image |
| AI 搜尋 | `/llms.txt` 以純文字列出所有工具與說明，方便 ChatGPT、Perplexity、Claude 等引用 |
| IndexNow | 每次部署後自動把 sitemap 網址送給 IndexNow（Bing、Yandex、Seznam、Naver 等） |
| 驗證碼 | 可用 repository variables 設定 `GOOGLE_SITE_VERIFICATION`、`BING_SITE_VERIFICATION` |

## 站外步驟（依效益排序）

### 1. 搜尋引擎（第一週，約 30 分鐘）
1. **Google Search Console**：新增網域資源 `sectools.tw`（DNS TXT 驗證最穩），或新增網址資源 `https://tools.sectools.tw/` 並把驗證碼存成 repository variable `GOOGLE_SITE_VERIFICATION`。接著提交 `https://tools.sectools.tw/sitemap.xml`。
2. **Bing Webmaster Tools**：可直接從 Search Console 匯入；或把驗證碼存成 `BING_SITE_VERIFICATION`。Bing 也會供應 DuckDuckGo、Yahoo 與 ChatGPT 搜尋。
3. 兩週後在 Search Console 檢查「網頁」報表，確認中英文頁面都已被索引、hreflang 沒有錯誤。

### 2. 開發者與資安社群清單（高品質反向連結）
在 GitHub 上對這些清單送 PR（請先閱讀各清單的貢獻規則）：
- `apsdehal/awesome-ctf`（Tools → Crypto / Steganography / Misc）
- `sindresorhus/awesome` 底下的資安相關清單，例如 `sbilly/awesome-security`、`qazbnm456/awesome-web-security`
- `devsecops/awesome-devsecops`、`onlurking/awesome-infosec`
- `meirwah/awesome-incident-response`（IOC、PCAP、時間戳等工具）
- CTF 教學站與 Wiki（例如 CTF Wiki 的工具頁）

也把 GitHub repo 的 **About** 填上網址，並加上 topics：`ctf-tools`、`security-tools`、`cyberchef-alternative`、`jwt`、`steganography`、`rsa`、`privacy`、`nextjs`。

### 3. 發布與社群（集中在同一週，效果最好）
- **Hacker News**：`Show HN: Browser-local security, CTF and everyday tools`，強調「不上傳」與開源。
- **Reddit**：r/securityCTF、r/cybersecurity、r/netsec（遵守自我推廣規則，先貢獻內容）、r/webdev。
- **Product Hunt**：準備 5 張截圖（首頁、RSA 求解、LSB 隱寫、深色模式、手機）。
- **X／Mastodon（infosec.exchange）**：每天介紹一個工具，附 GIF 示範。
- **台灣社群**：PTT（Soft_Job、資安相關板）、Dcard 資訊安全版、Facebook 台灣資安社群、HITCON／CTF 相關 Telegram 與 Discord、iThome 投稿。
- **CTF 賽事**：在 CTFtime 的隊伍頁或 writeup 中引用工具連結；贊助或合作校園 CTF，把工具放進題目提示。

### 4. 持續產生內容（長期 SEO）
- 教學文放在 `lib/guides.ts`（中英各一份），新增一篇會自動出現在 `/guides/`、首頁、相關工具頁、sitemap 與 llms.txt。
- 下一批題目建議：「CTF RSA 題型整理」、「ZIP 偽加密原理」、「音訊隱寫與頻譜圖」、「CyberChef 替代方案比較」、「SOC 告警初判流程」。
- 教學文最適合分享到社群：照片 EXIF 與釣魚網址兩篇適合一般大眾（Dcard、Facebook），CTF 與 PNG 適合 CTF 社群，pickle 適合 AI／ML 社群（Hugging Face 論壇、r/MachineLearning）。
- 每次新增工具就在 README 與社群更新一次，IndexNow 會自動通知搜尋引擎。
- 在 Search Console 觀察哪些查詢有曝光但點擊率低，優化那些頁面的標題與描述。

### 5. 衡量方式（不加追蹤碼）
儲存庫原始碼不內建分析腳本；正式站由 Cloudflare Zaraz 額外注入的服務須另行管理。建議用：
- Google Search Console／Bing Webmaster 的曝光、點擊與排名。
- Cloudflare 的匿名流量統計（伺服器端，不注入腳本；記得關閉 Web Analytics 自動注入）。
- GitHub repo 的 Traffic 頁（訪客與來源網站）。

## 本輪改善與驗證方式（2026-11-27）

- 新增中英配方教學首頁、8 篇配方及 CyberChef 比較頁，共 20 個靜態頁面，均列入 sitemap；追蹤這些頁面的收錄、查詢與自然搜尋點擊。
- 配方工作區擴為 65 種操作，新增可儲存配方、逐步與背景執行；不將工具數量當作全功能相容或使用率成長的證據。
- 手機導覽、分類與封包資料改為直向呈現；驗證新使用者能在手機完成載入配方、調整步驟、查看與複製結果。

- 首頁提供搜尋、資料辨識、計時與 CTF 入口；以品牌橘與深藍的玻璃介面統一導覽、工具卡片及日常工具，桌面側欄收錄 CTF 練習及操作教學。
- 新增日常工具分類與 4 個工具（倒計時、碼錶、抽籤／分組、骰子／硬幣），中英共 10 個頁面，導覽可直接進入；每個工具都有操作說明、對應 FAQ 與分享圖。
- 新增 4 個原創 CTF 關卡及學習首頁，中英共 10 頁。提示按需揭露、解答預設收合、工具可帶入題目並返回提交，完成進度只存本機。
- 新增 4 個中英情境教學，共 8 頁，從首頁、相關工具頁、sitemap 與 llms.txt 互相連結。
- 根據瀏覽器或已儲存的語系偏好提供切換提示；不強制重新導向，並保留對應頁面。
- 不再把建置時間當作所有頁面的更新時間；沒有可靠更新日期的頁面省略 lastmod。

這些是改善曝光與首次使用的假設，尚無流量報表可以證明低使用率的原因或本次的提升幅度。上線當天保存 Search Console 最近 28 天基準，待新內容被收錄後，以相同期間比較：

| 觀察項目 | 判讀與下一步 |
|---|---|
| `/learn/`、`/workflows/` 的收錄與曝光 | 未收錄先檢查 URL Inspection、canonical、sitemap 與站內連結；有曝光再看查詢是否符合內容 |
| 中文／英文查詢的點擊與 CTR | 依語系與頁面分開比較；曝光高點擊低時修改標題與摘要 |
| 工具頁的自然搜尋點擊 | 比較主題相關頁面，避免把季節性或品牌流量變化誤當改版效果 |
| 使用體驗 | 邀請新手完成第一關，觀察是否能找到工具、回到題目並提交 Flag |

目前沒有追蹤首次操作率、完成率或回訪率；不能從 Search Console 推算這些數字。本機學習進度不會上傳，亦不作為站方分析資料。

官方參考：
- [Google 多語系頁面與 hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Google sitemap 與準確的 lastmod](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Google 已停止顯示 Sitelinks Search Box](https://developers.google.com/search/blog/2024/10/sitelinks-search-box)
- [picoCTF 官方入口與 CyLab Security Academy 遷移說明](https://picoctf.org/)
