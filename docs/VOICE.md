# 文案準則 / Editorial guidelines

工具頁先讓人知道用途，再說操作方式與限制。不要為了 SEO 字數補上宣傳句。

- **卡片**：一句話說明輸入或輸出。例如「依長度與字元格式列出可能的雜湊類型。」
- **介紹**：補充格式、單位、前提或結果的讀法，不重複卡片。
- **操作步驟**：每個工具都必須提供專屬的三個步驟；不能用共用模板代替。中文放在 `lib/tool-catalog.ts`，英文放在 `lib/content-en.ts`。
- **按鈕**：直接寫操作，如「解碼」「下載結果」。保留通用詞彙，不為了求新換掉熟悉的名稱。
- **結果與限制**：區分候選、解析、驗證與正式判定。不承諾破解成功、完整相容、無限制或檔案安全。
- **雙語**：中英文提供相同資訊，依語言自然表達，不逐字翻譯口號。技術名詞、單位與限制必須一致。
- **中繼資料**：標題用工具名稱，描述使用具體用途。更新內容後同步產生分享圖片。
- **推廣**：主站廣告放頁尾，清楚說明主站內容。工具 Logo 連回目前語言的工具首頁。

Write what the tool does, how to use it and what the result means. Prefer specific instructions over repeated claims such as “all-in-one,” “powerful” or “effortless.” Keep conventional control labels. Do not promise unlimited usage, guaranteed recovery, full compatibility or a safety verdict. Chinese and English must describe the same behavior and limits.

Privacy copy must distinguish local tool calculations from the hosted domain's advertising and analytics. Keep the responsible-use policy accessible.
