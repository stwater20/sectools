import type { Locale } from "./i18n";

type WorkflowCopy = {
  name: string;
  title: string;
  description: string;
  intro: string;
  outcome: string;
  steps: Array<{ title: string; body: string; check: string }>;
};

export type Workflow = {
  slug: string;
  icon: string;
  updated: string;
  tools: string[];
  guide: string;
} & Record<Locale, WorkflowCopy>;

/** Ordered steps are shared by the homepage, landing pages and related-tool links. */
export const workflows: Workflow[] = [
  {
    slug: "decode-unknown-string", icon: "{ }", updated: "2026-11-27",
    tools: ["layered-decoder", "hash-identifier", "recipe-chain"], guide: "identify-encoding",
    zh: {
      name: "辨識字串編碼",
      title: "辨識與解碼字串",
      description: "從字元與長度判斷候選格式，嘗試 Base64、Hex 與 URL 解碼，再記錄轉換步驟。",
      intro: "保留原始字串，再檢查可能的編碼與雜湊格式。若是密文，還需要演算法、金鑰等資訊，不能只靠外觀解碼。",
      outcome: "逐層檢查解碼結果，列出雜湊候選，保留可重做的配方。",
      steps: [
        { title: "先嘗試常見編碼", body: "把原始字串貼入多層編碼解碼器，檢查每一層的結果。百分比符號可能是 URL 編碼，只有十六進位字元可能是 Hex；尾端的等號只是 Base64 的線索，不能單靠它下結論。", check: "結果應有可解釋的文字或檔案特徵。自動偵測只是候選，出現可讀字元不代表解對了。" },
        { title: "沒有明文時，排除雜湊", body: "如果字串長度固定且只含十六進位字元，改用雜湊辨識器列出可能格式。例如 32 個十六進位字元可能是 MD5，也可能只是隨機識別碼。", check: "雜湊無法直接解碼回原文。格式辨識不等於破解，也無法單憑長度確定演算法。" },
        { title: "把有效步驟整理成 Recipe", body: "知道轉換順序後，在 配方工作區重建流程，例如先 URL Decode、再 From Base64。逐步比對中間結果，讓隊友能重做同樣的分析。", check: "分享前檢查連結與配方設定，移除金鑰或其他敏感設定；保留原始輸入作為比對依據。" },
      ],
    },
    en: {
      name: "Identify an encoding",
      title: "Identify and Decode a String",
      description: "Inspect character and length clues, try Base64, hex and URL decoding, then record the transformation steps.",
      intro: "Keep the original string and check candidate encodings and hash formats. Ciphertext needs additional information, such as the algorithm and key; its appearance is not enough to decode it.",
      outcome: "Inspect decoded layers, list candidate hash formats and keep a repeatable recipe.",
      steps: [
        { title: "Try common encodings first", body: "Paste the original into the layered decoder and inspect each intermediate result. Percent signs suggest URL encoding; hexadecimal characters suggest hex; trailing equals signs are one clue for Base64, but none of these proves the format.", check: "Look for meaningful text or file signatures. Automatic detection produces candidates, and readable characters alone do not prove a correct decoding." },
        { title: "Rule out a hash", body: "If decoding produces no useful output and the string has a fixed length, use the hash identifier to list candidate formats. A 32-character hexadecimal string might be MD5, but it could also be a random identifier.", check: "A hash cannot simply be decoded to its original input. Format identification is not cracking, and length alone cannot establish the algorithm." },
        { title: "Rebuild the useful steps as a recipe", body: "Once you understand the order, recreate it in the recipe workspace, for example URL Decode followed by From Base64. Compare the intermediate results so a teammate can repeat the analysis.", check: "Review the shared link and recipe settings before sharing; remove keys or other sensitive settings. Keep the original input for comparison." },
      ],
    },
  },
  {
    slug: "check-suspicious-link", icon: "URL", updated: "2026-11-27",
    tools: ["url-risk-analyzer", "email-header-analyzer", "url-defanger"], guide: "phishing-link-check",
    zh: {
      name: "檢查可疑連結",
      title: "檢查網址與郵件線索",
      description: "拆解 URL 主機名稱、比對郵件標頭，將連結去活化後分享。不會開啟目標網站。",
      intro: "先複製網址與原始郵件標頭，再檢查網域和驗證記錄。這個流程只分析文字，不會追蹤轉址或查詢即時黑名單。",
      outcome: "記錄主機名稱與郵件驗證線索，準備去活化網址供後續分析。",
      steps: [
        { title: "找出實際連線的主機", body: "複製連結文字到可疑網址分析器，檢查 hostname、使用者資訊、連接埠和編碼。例如 https://account.example@evil.test/login 的主機是 evil.test，前面的 account.example 並不是目的地。", check: "HTTPS 只表示連線可加密，不保證網站可信。短網址和重新導向後的目的地，單靠靜態文字無法確認。" },
        { title: "如果來自郵件，檢查完整標頭", body: "從郵件程式取得原始郵件標頭，貼入分析器，比對 From、Reply-To、Received 與 Authentication-Results。先看寄件人與回覆位址是否不同，再檢查可信郵件閘道記錄的驗證結果。", check: "SPF、DKIM 或 DMARC 通過不代表內容安全；攻擊者也能替自己控制的網域設定郵件驗證。" },
        { title: "去活化後再分享線索", body: "使用 URL Defang 將 https 改為 hxxps、網域點號改為 [.]，避免報告或聊天軟體把連結變成可直接點擊。保留原始訊息，方便交由資安人員追查。", check: "去活化只降低誤點機會，沒有移除威脅。沒有偵測到異常，也不等於網址安全。" },
      ],
    },
    en: {
      name: "Inspect a suspicious link",
      title: "Inspect URLs and Email Headers",
      description: "Read the URL hostname, compare email headers and defang links for sharing. The tools do not visit the target website.",
      intro: "Copy the URL and original email headers, then inspect the domain and authentication records. This workflow analyzes text; it does not follow redirects or query live blocklists.",
      outcome: "Record the hostname and email authentication clues, then prepare a defanged URL for further analysis.",
      steps: [
        { title: "Find the actual destination host", body: "Copy the link into the suspicious URL analyzer and inspect the hostname, user information, port and encoding. In https://account.example@evil.test/login, the destination host is evil.test; account.example is not the destination.", check: "HTTPS allows an encrypted connection; it does not establish trust. Static inspection cannot resolve shortened links or destinations reached through redirects." },
        { title: "Review the full email headers", body: "Get the original headers from your mail client and compare From, Reply-To, Received and Authentication-Results. Look for mismatched sender and reply addresses, then review authentication results recorded by your trusted mail gateway.", check: "Passing SPF, DKIM or DMARC does not make a message safe. An attacker can configure authentication for a domain they control." },
        { title: "Defang indicators before sharing", body: "Use URL Defang to change https to hxxps and domain dots to [.], reducing accidental clicks in reports and chat. Preserve the original message so your security team can investigate it.", check: "Defanging reduces accidental clicks; it does not remove a threat. No findings in a static check does not mean the URL is safe." },
      ],
    },
  },
  {
    slug: "debug-jwt", icon: "JWT", updated: "2026-11-27",
    tools: ["jwt-decoder", "timestamp-decoder", "jwt-signature-verifier"], guide: "jwt-security-checklist",
    zh: {
      name: "排查 JWT 驗證問題",
      title: "檢查 JWT 內容、時間與簽章",
      description: "依序解碼 Claims、換算 exp 與 nbf，再用可信金鑰驗證簽章。",
      intro: "登入或 API 驗證失敗時，先分開檢查 Token 格式、時間條件與簽章。工具驗簽通過後，仍須確認應用程式的 issuer、audience 與授權規則。",
      outcome: "整理格式、時間與簽章的檢查結果，以及服務端仍需確認的規則。",
      steps: [
        { title: "解碼 Header 與 Payload", body: "將 Token 貼到 JWT 解碼器，確認 alg、kid 和應用程式需要的 Claims。解析錯誤時先檢查是否誤貼 Bearer 前綴、空白，或根本不是三段式的已簽章 JWT。", check: "Header 和 Payload 可以被任何人解碼。這一步尚未驗證簽章，不能信任裡面的身分或角色。" },
        { title: "檢查 exp、nbf 與時間單位", body: "將 exp 或 nbf 交給時間戳解碼器，以 Unix 秒數檢查 UTC 時間。確認是否把毫秒當秒數，並比對服務端時間與驗證器允許的時鐘誤差。iat 是簽發時間，不是到期時間。", check: "尚未到 nbf 或已過 exp 都可能被拒絕；實際結果取決於服務端的驗證規則。" },
        { title: "使用可信來源的金鑰驗簽", body: "在 JWT 驗簽工具使用你已信任的密鑰或公鑰，依發行者文件選擇演算法。不要只因為 Token 內提供了某個 key 或 URL，就把它當成可信來源。", check: "簽章通過後仍要驗證 iss、aud、有效時間與授權。若實際 Token 曾外洩，依系統的撤銷或輪替機制處理。" },
      ],
    },
    en: {
      name: "Debug JWT validation",
      title: "Check JWT Claims, Timestamps and Signatures",
      description: "Decode claims, inspect exp and nbf, then verify the signature with a trusted key.",
      intro: "For login or API authentication failures, check token format, time conditions and the signature separately. A valid signature still requires application checks for issuer, audience and authorization.",
      outcome: "Record the format, timing and signature results, plus rules that still need checking on the server.",
      steps: [
        { title: "Decode the header and payload", body: "Paste the token into the JWT decoder and inspect alg, kid and the claims required by your application. For parsing failures, check for a copied Bearer prefix, whitespace or a value that is not a three-part signed JWT.", check: "Anyone can decode the header and payload. This step does not verify a signature, so the identity and roles are not yet trustworthy." },
        { title: "Inspect exp, nbf and the time units", body: "Use the timestamp decoder to interpret exp or nbf as Unix seconds in UTC. Check for milliseconds mistaken for seconds and compare the server clock with the verifier's allowed clock tolerance. iat is the issued-at time, not the expiration time.", check: "A token before nbf or past exp may be rejected. The application's actual validation policy determines the result." },
        { title: "Verify using a trusted key", body: "Use an already trusted secret or public key in the JWT signature verifier and select the algorithm according to the issuer's documentation. A key or URL included in the token is not automatically a trusted source.", check: "A valid signature still requires issuer, audience, time and authorization checks. If a real token was exposed, follow the system's revocation or rotation process." },
      ],
    },
  },
  {
    slug: "inspect-file", icon: "HEX", updated: "2026-11-27",
    tools: ["file-signature-checker", "exif-viewer", "hidden-data-scanner"], guide: "photo-exif-location",
    zh: {
      name: "檢查檔案與照片資料",
      title: "檢查檔案格式、EXIF 與附加內容",
      description: "比對檔頭與副檔名，查看照片中繼資料，尋找嵌入或附加的檔案。",
      intro: "分析前複製檔案並保留原始證據。以下步驟可用於照片隱私檢查或 CTF 初步分析，無法取代防毒掃描與完整鑑識。",
      outcome: "記錄候選檔案格式、中繼資料與嵌入內容的位置。",
      steps: [
        { title: "用檔頭確認格式", body: "將檔案交給檔案簽章檢查器，比對 magic bytes 與副檔名。名為 photo.jpg 的檔案可能其實是 PNG；副檔名改了，檔案內部格式不會跟著改。", check: "格式吻合只代表已知簽章相符，不能證明檔案安全；損毀或複合格式也可能需要額外判讀。" },
        { title: "檢查照片中繼資料", body: "用 EXIF 檢視器查看支援格式中的拍攝時間、裝置資訊與 GPS。公開分享照片前，注意這些資訊可能透露地點或拍攝習慣。", check: "檢視器不會自動清除 EXIF。若需移除資料，使用能移除中繼資料的匯出流程，並重新檢查輸出的檔案。" },
        { title: "尋找嵌入或附加的檔案", body: "用隱藏資料掃描器尋找可能的 ZIP、圖片或其他已知簽章，記錄偏移位置。如果是 CTF，再依線索使用 Hex 檢視器或 LSB 工具進一步檢查。", check: "命中簽章可能只是巧合；沒有命中也不能排除隱寫。可疑提取檔案應保留在合適的隔離分析環境。" },
      ],
    },
    en: {
      name: "Inspect files and photo data",
      title: "Inspect File Formats, EXIF and Appended Data",
      description: "Compare file headers and extensions, read photo metadata and locate embedded or appended files.",
      intro: "Analyze a copy and preserve the original. These checks help with photo privacy reviews and initial CTF analysis; they do not replace antivirus scanning or a full forensic examination.",
      outcome: "Record candidate formats, metadata and the offsets of embedded content.",
      steps: [
        { title: "Compare the signature with the extension", body: "Open the file in the signature checker and compare its magic bytes with its filename extension. A file called photo.jpg may actually contain PNG data; renaming a file does not convert its internal format.", check: "A matching signature does not prove safety. Damaged files and files combining multiple formats may require further interpretation." },
        { title: "Review photo metadata", body: "Use the EXIF viewer to inspect timestamps, device details and GPS data in supported formats. Before sharing a photo publicly, consider whether these fields reveal locations or shooting habits.", check: "The viewer does not automatically remove EXIF. Use a metadata-removing export process when needed, then inspect the resulting file again." },
        { title: "Look for embedded or appended data", body: "Use the hidden-data scanner to locate possible ZIP archives, images or other known signatures and note their offsets. For CTFs, follow the clues with the hex viewer or LSB tools.", check: "Signature matches can be coincidental, and no matches does not rule out steganography. Keep suspicious extracted files in an appropriate isolated analysis environment." },
      ],
    },
  },
];

export function workflowsForTool(slug: string) {
  return workflows.filter((workflow) => workflow.tools.includes(slug));
}
