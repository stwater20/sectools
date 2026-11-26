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
      name: "這串文字是什麼編碼？",
      title: "線上辨識與解碼字串：Base64、Hex、URL 編碼與雜湊",
      description: "遇到看不懂的字串？從 Base64、Hex 與 URL 編碼逐層解碼，辨識雜湊格式，再用 Recipe 記錄轉換步驟。免費免註冊，內容只在瀏覽器處理。",
      intro: "日誌、網址參數或 CTF 題目裡的亂碼，不一定是加密。先保留原始字串，判斷它是可逆的編碼、單向雜湊，還是需要金鑰的密文，再選擇下一步。",
      outcome: "你會得到可檢查的解碼結果或可能的雜湊格式，以及能重做的轉換流程。",
      steps: [
        { title: "先嘗試常見編碼", body: "把原始字串貼入多層編碼解碼器，檢查每一層的結果。百分比符號可能是 URL 編碼，只有十六進位字元可能是 Hex；尾端的等號只是 Base64 的線索，不能單靠它下結論。", check: "結果應有可解釋的文字或檔案特徵。自動偵測只是候選，出現可讀字元不代表解對了。" },
        { title: "沒有明文時，排除雜湊", body: "如果字串長度固定且只含十六進位字元，改用雜湊辨識器列出可能格式。例如 32 個十六進位字元可能是 MD5，也可能只是隨機識別碼。", check: "雜湊無法直接解碼回原文。格式辨識不等於破解，也無法單憑長度確定演算法。" },
        { title: "把有效步驟整理成 Recipe", body: "知道轉換順序後，在 Recipe 串接解碼器重建流程，例如先 URL Decode、再 From Base64。逐步比對中間結果，讓隊友能重做同樣的分析。", check: "分享前檢查連結與配方設定，移除金鑰或其他敏感設定；保留原始輸入作為比對依據。" },
      ],
    },
    en: {
      name: "What encoding is this string?",
      title: "Identify and Decode a String: Base64, Hex, URL Encoding or Hash",
      description: "Decode unknown strings layer by layer, distinguish encodings from hashes, and build a repeatable recipe. Free tools that process data in your browser.",
      intro: "An unreadable value in a log, URL parameter or CTF challenge is not necessarily encrypted. Keep the original, then distinguish reversible encoding from a one-way hash or ciphertext that needs a key.",
      outcome: "Get an inspectable decoded result or candidate hash formats, plus a transformation sequence you can repeat.",
      steps: [
        { title: "Try common encodings first", body: "Paste the original into the layered decoder and inspect each intermediate result. Percent signs suggest URL encoding; hexadecimal characters suggest hex; trailing equals signs are one clue for Base64, but none of these proves the format.", check: "Look for meaningful text or file signatures. Automatic detection produces candidates, and readable characters alone do not prove a correct decoding." },
        { title: "Rule out a hash", body: "If decoding produces no useful output and the string has a fixed length, use the hash identifier to list candidate formats. A 32-character hexadecimal string might be MD5, but it could also be a random identifier.", check: "A hash cannot simply be decoded to its original input. Format identification is not cracking, and length alone cannot establish the algorithm." },
        { title: "Rebuild the useful steps as a recipe", body: "Once you understand the order, recreate it in the recipe chain, for example URL Decode followed by From Base64. Compare the intermediate results so a teammate can repeat the analysis.", check: "Review the shared link and recipe settings before sharing; remove keys or other sensitive settings. Keep the original input for comparison." },
      ],
    },
  },
  {
    slug: "check-suspicious-link", icon: "URL", updated: "2026-11-27",
    tools: ["url-risk-analyzer", "email-header-analyzer", "url-defanger"], guide: "phishing-link-check",
    zh: {
      name: "這個連結看起來可疑？",
      title: "可疑網址與釣魚郵件檢查：拆解 URL、郵件標頭與安全分享",
      description: "不用開啟可疑網站，先拆解真正主機名稱、檢查郵件標頭，再將連結去活化後交給同事分析。免費線上初判流程，不會連線到你輸入的網址。",
      intro: "收到催促登入、付款或下載附件的訊息時，先不要開啟連結。這個流程只分析你提供的文字，協助整理可疑線索，不會造訪目標網站，也不查詢即時黑名單。",
      outcome: "整理出真正的主機名稱、郵件驗證線索與可安全貼到報告的去活化網址。",
      steps: [
        { title: "找出實際連線的主機", body: "複製連結文字到可疑網址分析器，檢查 hostname、使用者資訊、連接埠和編碼。例如 https://account.example@evil.test/login 的主機是 evil.test，前面的 account.example 並不是目的地。", check: "HTTPS 只表示連線可加密，不保證網站可信。短網址和重新導向後的目的地，單靠靜態文字無法確認。" },
        { title: "如果來自郵件，檢查完整標頭", body: "從郵件程式取得原始郵件標頭，貼入分析器，比對 From、Reply-To、Received 與 Authentication-Results。先看寄件人與回覆位址是否不同，再檢查可信郵件閘道記錄的驗證結果。", check: "SPF、DKIM 或 DMARC 通過不代表內容安全；攻擊者也能替自己控制的網域設定郵件驗證。" },
        { title: "去活化後再分享線索", body: "使用 URL Defang 將 https 改為 hxxps、網域點號改為 [.]，避免報告或聊天軟體把連結變成可直接點擊。保留原始訊息，方便交由資安人員追查。", check: "去活化只降低誤點機會，沒有移除威脅。沒有偵測到異常，也不等於網址安全。" },
      ],
    },
    en: {
      name: "Does this link look suspicious?",
      title: "Check a Suspicious URL or Phishing Email Without Opening the Link",
      description: "Inspect a URL's real hostname, review email headers, and defang links for sharing. Free local analysis without visiting the suspicious website.",
      intro: "If a message pressures you to sign in, pay or download an attachment, inspect it before opening the link. This workflow analyzes supplied text only; it does not visit the target or consult live reputation services.",
      outcome: "Identify the actual hostname, collect email authentication clues, and prepare a defanged URL for your report.",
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
      name: "JWT 過期或驗證失敗？",
      title: "JWT 除錯流程：解碼 Token、檢查過期時間與驗證簽章",
      description: "API 回傳 401？用本機 JWT 解碼器檢查 Header 與 Claims、換算 exp 與 nbf 時間，再以可信金鑰驗證簽章。免費免註冊，Token 不會上傳。",
      intro: "JWT 解得開不代表有效。排查登入或 API 驗證失敗時，把內容解析、時間條件、簽章驗證分開檢查，再回到應用程式確認 issuer、audience 與權限規則。",
      outcome: "分辨問題出在 Token 內容、時間條件還是簽章，並整理需要回到服務端確認的項目。",
      steps: [
        { title: "解碼 Header 與 Payload", body: "將 Token 貼到 JWT 解碼器，確認 alg、kid 和應用程式需要的 Claims。解析錯誤時先檢查是否誤貼 Bearer 前綴、空白，或根本不是三段式的已簽章 JWT。", check: "Header 和 Payload 可以被任何人解碼。這一步尚未驗證簽章，不能信任裡面的身分或角色。" },
        { title: "檢查 exp、nbf 與時間單位", body: "將 exp 或 nbf 交給時間戳解碼器，以 Unix 秒數檢查 UTC 時間。確認是否把毫秒當秒數，並比對服務端時間與驗證器允許的時鐘誤差。iat 是簽發時間，不是到期時間。", check: "尚未到 nbf 或已過 exp 都可能被拒絕；實際結果取決於服務端的驗證規則。" },
        { title: "使用可信來源的金鑰驗簽", body: "在 JWT 驗簽工具使用你已信任的密鑰或公鑰，依發行者文件選擇演算法。不要只因為 Token 內提供了某個 key 或 URL，就把它當成可信來源。", check: "簽章通過後仍要驗證 iss、aud、有效時間與授權。若實際 Token 曾外洩，依系統的撤銷或輪替機制處理。" },
      ],
    },
    en: {
      name: "JWT expired or failing verification?",
      title: "Debug a JWT: Decode Claims, Check Expiration and Verify Its Signature",
      description: "Investigate JWT errors with local tools: decode claims, inspect exp and nbf timestamps, and verify signatures with trusted keys. No token uploads.",
      intro: "A token that decodes successfully is not necessarily valid. When debugging login or API authentication failures, separate parsing, time checks and signature verification, then check your application's issuer, audience and authorization rules.",
      outcome: "Distinguish content, timing and signature problems, and identify what still needs to be checked in the application.",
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
      name: "圖片或檔案藏了什麼？",
      title: "線上檔案初步鑑識：確認格式、檢查 EXIF 與隱藏資料",
      description: "副檔名不對、照片可能含 GPS，或懷疑檔案尾端有隱藏內容？依序檢查檔頭、EXIF 與嵌入資料，免費在瀏覽器完成，不需上傳檔案。",
      intro: "先複製一份檔案再分析，保留原始證據。這個流程適合檢查來源不明的圖片、分享照片前的隱私確認，以及 CTF 題目初判；它不是防毒掃描或完整的惡意程式分析。",
      outcome: "確認可能的檔案格式、可讀取的中繼資料，以及需要進一步檢查的嵌入檔案位置。",
      steps: [
        { title: "用檔頭確認格式", body: "將檔案交給檔案簽章檢查器，比對 magic bytes 與副檔名。名為 photo.jpg 的檔案可能其實是 PNG；副檔名改了，檔案內部格式不會跟著改。", check: "格式吻合只代表已知簽章相符，不能證明檔案安全；損毀或複合格式也可能需要額外判讀。" },
        { title: "檢查照片中繼資料", body: "用 EXIF 檢視器查看支援格式中的拍攝時間、裝置資訊與 GPS。公開分享照片前，注意這些資訊可能透露地點或拍攝習慣。", check: "檢視器不會自動清除 EXIF。若需移除資料，使用能移除中繼資料的匯出流程，並重新檢查輸出的檔案。" },
        { title: "尋找嵌入或附加的檔案", body: "用隱藏資料掃描器尋找可能的 ZIP、圖片或其他已知簽章，記錄偏移位置。如果是 CTF，再依線索使用 Hex 檢視器或 LSB 工具進一步檢查。", check: "命中簽章可能只是巧合；沒有命中也不能排除隱寫。可疑提取檔案應保留在合適的隔離分析環境。" },
      ],
    },
    en: {
      name: "What is hidden in this file?",
      title: "Inspect a File Online: File Signatures, Photo EXIF and Embedded Data",
      description: "Check file signatures, inspect photo EXIF and GPS metadata, and locate embedded data. Free browser-based file triage without uploading your files.",
      intro: "Analyze a copy and preserve the original file. This workflow helps triage unfamiliar images, check photo privacy before sharing, or start a CTF challenge. It is not an antivirus scanner or a complete malware analysis environment.",
      outcome: "Identify candidate file formats, readable metadata and embedded-data offsets that warrant further inspection.",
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
