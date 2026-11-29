# 文案準則 / Editorial guidelines

工具頁先讓人知道用途，再說操作方式與限制。不要為了 SEO 字數補上宣傳句。

- **卡片**：一句話說明輸入或輸出。例如「依長度與字元格式列出可能的雜湊類型。」
- **介紹**：補充格式、單位、前提或結果的讀法，不重複卡片。
- **操作步驟**：每個工具都必須提供專屬的三個步驟；不能用共用模板代替。中文放在 `lib/tool-catalog.ts`，英文放在 `lib/content-en.ts`。
- **按鈕**：直接寫操作，如「解碼」「下載結果」。保留通用詞彙，不為了求新換掉熟悉的名稱。
- **結果與限制**：區分候選、解析、驗證與正式判定。不承諾破解成功、完整相容、無限制或檔案安全。
- **雙語**：中英文提供相同資訊，依語言自然表達，不逐字翻譯口號。技術名詞、單位與限制必須一致。
- **中繼資料**：標題用工具名稱，描述使用具體用途。更新內容後同步產生分享圖片。
- **台灣用語**：使用台灣慣用詞，例如程式、檔案、資料、記憶體、金鑰、連接埠、伺服器、套件、預設、支援、執行。避免程序、文件（指檔案時）、數據、內存、密鑰、端口、默認等用語，也不用「坑」「一鍵」這類中國網路用語，改說「踩雷」「直接」。
- **語氣**：像台灣技術社群的學長姐在旁邊教，用「你」直接對讀者說話。教學開場先點出讀者卡住的情境（例如「怎麼看都找不到 flag？」），再說明解法；可以用「其實」「通常」「先別急著」這類口語，但不加驚嘆號、表情符號或誇大的形容詞。工具頁的說明與限制仍以清楚、精確為優先。
- **推廣**：主站廣告放頁尾，清楚說明主站內容。工具 Logo 連回目前語言的工具首頁。

Write what the tool does, how to use it and what the result means. Prefer specific instructions over repeated claims such as “all-in-one,” “powerful” or “effortless.” Keep conventional control labels. Do not promise unlimited usage, guaranteed recovery, full compatibility or a safety verdict. Chinese and English must describe the same behavior and limits.

Privacy copy must distinguish local tool calculations from the hosted domain's advertising and analytics. Keep the responsible-use policy accessible.
