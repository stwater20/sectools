export type ToolCategory = "編碼與雜湊" | "威脅分析" | "網路與風險" | "密碼與驗證" | "鑑識與分析" | "CTF 工具" | "開發者工具" | "日常工具";

export type ToolDefinition = {
  slug: string;
  name: string;
  englishName: string;
  description: string;
  category: ToolCategory;
  icon: string;
  tags: string[];
  featured?: boolean;
  status?: "new" | "popular";
  guide: {
    intro: string;
    steps: [string, string, string];
    useCases: [string, string, string];
  };
};

export type CategoryDefinition = {
  name: ToolCategory;
  label: string;
  slug: string;
  title: string;
  summary: string;
  intro: string;
  useCase: string;
};

export const categories: CategoryDefinition[] = [
{
  "name": "日常工具",
  "label": "EVERYDAY",
  "slug": "everyday",
  "title": "日常、課堂與活動工具",
  "summary": "倒計時、碼錶、抽籤、分組與骰子。",
  "intro": "考試與簡報可用全螢幕計時；活動名單可用抽籤或分組。各工具的操作方式與保存範圍列在工具頁。",
  "useCase": "用於考試、讀書、簡報排練、課堂抽籤與桌遊活動。"
},
  {
    name: "編碼與雜湊",
    label: "ENCODE",
    slug: "encoding",
    title: "編碼與雜湊工具",
    summary: "文字編解碼、雜湊、HMAC 與 SRI。",
    intro: "編碼用來表示資料，雜湊用來比對內容，HMAC 另需要金鑰。依資料來源選擇格式，再核對輸出。",
    useCase: "處理 API、檔案驗證、資料編碼與惡意程式分析時常見的格式。",
  },
  {
    name: "威脅分析",
    label: "THREAT INTEL",
    slug: "threat-intel",
    title: "威脅分析與事件調查工具",
    summary: "整理指標、檢查網址與郵件標頭。",
    intro: "這裡的分析只使用你提供的資料，不查詢即時黑名單。結果是待確認的線索，不是惡意與否的判決。",
    useCase: "整理事件調查、SOC 告警、釣魚郵件與 Threat Intelligence 資料。",
  },
  {
    name: "網路與風險",
    label: "NETWORK",
    slug: "network",
    title: "網路、Web 安全與風險評估工具",
    summary: "網段計算、HTTP／DNS 解析與安全設定檢查。",
    intro: "可查詢位址範圍、整理 CIDR、解析訊息或檢查貼上的標頭。這些工具不會主動連線掃描目標。",
    useCase: "輔助網路設定、弱點管理、Web 安全檢查與風險溝通。",
  },
  {
    name: "密碼與驗證",
    label: "AUTH",
    slug: "auth",
    title: "密碼、JWT 與身分驗證工具",
    summary: "JWT 解碼與驗簽、密碼與一次性驗證碼。",
    intro: "解碼、驗簽與授權是不同步驟。選擇對應工具，並先確認金鑰、演算法與時間設定。",
    useCase: "檢查身分驗證、Token、密碼與多因素驗證流程。",
  },
  {
    name: "鑑識與分析",
    label: "FORENSICS",
    slug: "forensics",
    title: "數位鑑識與檔案分析工具",
    summary: "查看檔案結構、圖片資料、封包與時間戳。",
    intro: "先辨識格式，再選擇檢視方式。需要修改或擷取資料時，請保留原檔；本站的摘要不等同完整鑑識結果。",
    useCase: "快速初篩檔案、時間戳與二進位證據，再交由正式鑑識流程確認。",
  },
  {
    name: "CTF 工具",
    label: "CTF",
    slug: "ctf",
    title: "CTF 解題工具",
    summary: "古典密碼、RSA、XOR、序列化與多層編碼。",
    intro: "依題目線索選工具，並記錄每一步結果。第一次練習可先從學習區的四個入門題目開始。",
    useCase: "解答密碼學、Pwn、Web 與資料編碼類 CTF 題目。",
  },
  {
    name: "開發者工具",
    label: "DEV",
    slug: "developer",
    title: "開發者工具：JSON、Regex 與 UUID",
    summary: "JSON 格式化、正規表達式測試與 UUID 產生。",
    intro: "寫程式、看日誌或寫偵測規則時常用的小工具。全部在瀏覽器裡處理，貼上 API 回應或設定檔也不會上傳。",
    useCase: "閱讀 API 回應、撰寫比對規則、產生測試資料。",
  },
];

export function findCategory(slug: string) {
  return categories.find((category) => category.slug === slug);
}

export function categoryOf(tool: ToolDefinition) {
  return categories.find((category) => category.name === tool.category)!;
}

export const toolCatalog: ToolDefinition[] = [
  {
    slug: "flag-checker", name: "CTF Flag 格式檢查", englishName: "CTF Flag Format Checker",
    description: "送出前檢查前綴、括號、零寬字元和多餘換行，標出 UTF-8 位元組位置。",
    category: "CTF 工具", icon: "{✓}", tags: ["flag", "format", "ctf", "unicode", "zero width", "零寬", "隱藏字元", "ai"], status: "new",
    guide: {
      intro: "題目要求 flag{…}，複製後卻一直被退回？先比對大小寫、空白與看不見的字元。工具只檢查格式，不會向比賽平台送出答案。",
      steps: ["填入主辦方指定的前綴，省略大括號。", "貼上完整候選字串，檢查標記的字元和位置。", "核對賽規後再決定是否修正。若允許 AI 協助，可複製不含答案的摘要。"],
      useCases: ["找出從終端機多複製的換行。", "辨識文件或聊天軟體插入的零寬空白。", "核對自訂前綴和大小寫。"],
    },
  },
  {
    slug: "file-diff", name: "二進位檔案比對", englishName: "Binary File Diff",
    description: "逐位元組比較兩個檔案，列出不同區段、起始偏移與十六進位內容。",
    category: "CTF 工具", icon: "A/B", tags: ["file", "diff", "hex", "offset", "compare", "ctf", "鑑識", "差異", "比對", "ai"], status: "new",
    guide: {
      intro: "想確認一個轉檔步驟到底改了哪些資料？把兩份檔案放進瀏覽器，在同一個偏移位置比對內容。每個檔案上限 10 MB。",
      steps: ["選擇原始檔 A 和要比較的檔案 B。", "從第一個差異位移開始閱讀十六進位預覽。", "展開摘要確認範圍。複製的 JSON 只包含大小、統計與位置。"],
      useCases: ["核對檔頭是否改動。", "找出附加在檔尾的資料從哪裡開始。", "確認匯出與重新匯入的內容完全相同。"],
    },
  },
  {
    slug: "hash-generator",
    name: "雜湊產生器",
    englishName: "Hash Generator",
    description: "計算文字的 SHA-1、SHA-256、SHA-384 與 SHA-512 雜湊。",
    category: "編碼與雜湊",
    icon: "#",
    tags: ["hash", "sha256", "checksum", "雜湊"],
    featured: true,
    status: "popular",

    guide: {
      intro: "輸入會先轉成 UTF-8 位元組，再計算雜湊。空白與換行也會影響結果；比對前請確認兩份輸入完全相同。",
      steps: [
        "貼上要計算的文字，保留原本的空白與換行。",
        "按下計算雜湊，查看各演算法的結果。",
        "複製需要的雜湊，和同一演算法的參考值比對。",
      ],
      useCases: [
        "比對兩份文字內容。",
        "核對 API 文件中的雜湊範例。",
        "觀察換行或字元編碼對雜湊的影響。",
      ],
    },
  },
  {
    slug: "base64-codec",
    name: "Base64 編解碼",
    englishName: "Base64 Codec",
    description: "將文字轉成 Base64，或把 Base64 還原成 UTF-8 文字。",
    category: "編碼與雜湊",
    icon: "64",
    tags: ["base64", "encode", "decode", "編碼"],
    featured: true,

    guide: {
      intro: "Base64 用來表示資料，不會隱藏內容。這裡適合處理文字；若解碼結果是圖片或其他二進位資料，請改用配方工作區下載原始 bytes。",
      steps: [
        "貼上文字或 Base64 字串。",
        "依轉換方向按編碼或解碼。",
        "查看輸出；若是二進位內容，改用配方工作區。",
      ],
      useCases: [
        "檢查 API 欄位中的 Base64。",
        "還原 CTF 的文字編碼。",
        "測試中文文字的 UTF-8 轉換。",
      ],
    },
  },
  {
    slug: "url-codec",
    name: "URL 編解碼",
    englishName: "URL Codec",
    description: "編碼或還原網址中的百分比編碼與特殊字元。",
    category: "編碼與雜湊",
    icon: "%",
    tags: ["url", "percent encoding", "decode"],

    guide: {
      intro: "貼上要轉換的部分，例如查詢參數值。完整網址與單一參數的用途不同，轉換後請檢查斜線、問號與等號是否仍符合需求。",
      steps: [
        "貼上要處理的網址片段或參數值。",
        "選擇編碼或解碼。",
        "比對特殊字元，再將結果放回原本的參數位置。",
      ],
      useCases: [
        "閱讀百分比編碼的參數。",
        "準備帶有空白或中文的參數值。",
        "檢查重複 URL 編碼。",
      ],
    },
  },
  {
    slug: "hmac-generator",
    name: "HMAC 產生器",
    englishName: "HMAC Generator",
    description: "用指定金鑰計算 HMAC-SHA256、SHA384 或 SHA512。",
    category: "編碼與雜湊",
    icon: "H",
    tags: ["hmac", "signature", "sha256", "api"],

    guide: {
      intro: "HMAC 同時使用訊息與金鑰。比對 API 簽章時，兩端的字元編碼、欄位順序與換行必須一致。",
      steps: [
        "輸入訊息與共享金鑰。",
        "選擇演算法並計算 HMAC。",
        "使用相同的格式比對接收端或文件中的簽章。",
      ],
      useCases: [
        "核對 API 簽章。",
        "測試 Webhook 的訊息驗證。",
        "比對訊息與金鑰變動後的結果。",
      ],
    },
  },
  {
    slug: "sri-generator",
    name: "SRI 完整性雜湊",
    englishName: "SRI Hash Generator",
    description: "將資源內容轉成可用於 integrity 屬性的 SHA-384 值。",
    category: "編碼與雜湊",
    icon: "S",
    tags: ["sri", "integrity", "frontend", "supply chain"],
    status: "new",

    guide: {
      intro: "貼上腳本或樣式表的完整內容，不是資源網址。內容改動後，原本的 SRI 值也必須重新計算。",
      steps: [
        "貼上資源檔案的完整文字內容。",
        "計算 SHA-384 integrity 值。",
        "把結果填入對應 script 或 link 標籤的 integrity 屬性。",
      ],
      useCases: [
        "建立前端資源的 integrity 值。",
        "核對資源更新前後的差異。",
        "檢查手動複製的 SRI 設定。",
      ],
    },
  },
  {
    slug: "jwt-decoder",
    name: "JWT 解碼器",
    englishName: "JWT Decoder",
    description: "查看 JWT 的 Header、Payload 與到期時間。",
    category: "密碼與驗證",
    icon: "J",
    tags: ["jwt", "token", "oauth", "authentication"],
    featured: true,
    status: "popular",

    guide: {
      intro: "解碼能看出 Token 裡寫了什麼，不能證明它由誰簽發。需要驗證來源時，請使用 JWT 簽章驗證器。",
      steps: [
        "貼上完整 JWT，包含三段內容與分隔點。",
        "解碼後查看 Header、Payload 與時間欄位。",
        "需要確認簽章時，將 Token 帶到簽章驗證器。",
      ],
      useCases: [
        "檢查 Token 是否過期。",
        "比對 issuer 與 audience。",
        "查看登入流程實際傳遞的 claims。",
      ],
    },
  },
  {
    slug: "jwt-signature-verifier",
    name: "JWT／JWK 簽章驗證器",
    englishName: "JWT Signature Verifier",
    description: "用 Secret 或 JWK 驗證 HS、RS、PS、ES 系列 JWT 簽章。",
    category: "密碼與驗證",
    icon: "✓J",
    tags: ["jwt verify", "jwk", "jwks", "oauth", "openid connect"],
    featured: true,
    status: "new",
    guide: {
      intro: "選擇預期的演算法，再提供對應金鑰。簽章正確後，仍須由應用程式檢查有效期限、issuer、audience 與授權條件。",
      steps: ["貼上完整三段式 JWT，再輸入 HS Secret 或可信來源提供的公開 JWK JSON。", "驗證後核對 alg、金鑰類型、簽章結果，以及 exp、nbf、iat 時間警告。", "簽章有效只代表內容未被該金鑰竄改；仍需由應用程式驗證 issuer、audience、nonce 與授權規則。"],
      useCases: ["排查 OAuth、OpenID Connect 與 API Gateway 的 JWT 驗章問題。", "在不把 Token 或金鑰傳到第三方網站的前提下核對簽章。", "分析 CTF、事件調查或測試環境中的 HS／RSA／ECDSA JWT。"],
    },
  },
  {
    slug: "password-generator",
    name: "安全密碼產生器",
    englishName: "Password Generator",
    description: "依長度與字元規則產生隨機密碼。",
    category: "密碼與驗證",
    icon: "✦",
    tags: ["password", "random", "credential", "密碼"],
    featured: true,

    guide: {
      intro: "可調整長度與包含的字元種類。每個帳號請使用不同密碼，產生後存進密碼管理器。",
      steps: [
        "設定長度及允許的字元種類。",
        "產生密碼；若不符合服務規則，調整後重新產生。",
        "複製結果並存入密碼管理器。",
      ],
      useCases: [
        "建立新帳號密碼。",
        "更換重複使用的密碼。",
        "產生符合指定字元規則的測試資料。",
      ],
    },
  },
  {
    slug: "password-strength",
    name: "密碼強度檢查",
    englishName: "Password Strength Checker",
    description: "檢查密碼長度、重複字元與常見模式。",
    category: "密碼與驗證",
    icon: "▰",
    tags: ["password", "entropy", "strength", "密碼強度"],

    guide: {
      intro: "分數是依字串特徵作的估算，沒有查詢外洩密碼資料庫，也不能保證某個密碼不會被猜中。",
      steps: [
        "輸入要評估的字串。",
        "查看長度、熵值估算與模式提示。",
        "依提示增加長度或改用隨機產生的密碼。",
      ],
      useCases: [
        "比較不同密碼組成。",
        "辨識重複字元與常見片語。",
        "示範密碼長度與複雜度的差異。",
      ],
    },
  },
  {
    slug: "otp-generator",
    name: "TOTP／HOTP 驗證碼",
    englishName: "TOTP & HOTP Generator",
    description: "以共享金鑰計算 TOTP 或 HOTP 一次性驗證碼。",
    category: "密碼與驗證",
    icon: "OTP",
    tags: ["totp", "hotp", "mfa", "2fa", "rfc 6238"],
    featured: true,
    status: "new",
    guide: {
      intro: "TOTP 使用目前時間，HOTP 使用計數器。若驗證碼不符，先比對金鑰、演算法、位數，以及時間或計數器設定。",
      steps: ["貼上服務提供的 Base32 Secret，選擇時間型 TOTP 或 Counter 型 HOTP。", "依服務端設定選擇驗證碼位數、HMAC 演算法與週期或 Counter。", "產生驗證碼後立即核對；TOTP 會隨時間週期失效，HOTP 使用後應遞增 Counter。"],
      useCases: ["測試 RFC 4226 HOTP 與 RFC 6238 TOTP 實作是否一致。", "排查 MFA、2FA 或 Authenticator 因時間偏差造成的驗證失敗。", "解答需要一次性密碼、Base32 或 HMAC 的資安與 CTF 題目。"],
    },
  },
  {
    slug: "ioc-extractor",
    name: "IOC 指標擷取器",
    englishName: "IOC Extractor",
    description: "從文字擷取 IP、網域、網址、Email 與雜湊。",
    category: "威脅分析",
    icon: "◎",
    tags: ["ioc", "ip", "domain", "hash", "threat intelligence"],
    featured: true,
    status: "popular",

    guide: {
      intro: "可貼入日誌或事件記錄，再複製分類後的清單。擷取只比對格式，列出的項目不一定是惡意指標。",
      steps: [
        "貼上日誌、報告或其他文字。",
        "執行擷取，分別查看各類指標。",
        "移除與事件無關的項目，再複製清單。",
      ],
      useCases: [
        "整理事件中的位址與網域。",
        "從報告擷取雜湊清單。",
        "彙整文字中的 URL 與 Email。",
      ],
    },
  },
  {
    slug: "url-defanger",
    name: "URL Defang / Refang",
    englishName: "URL Defanger",
    description: "將網址改成 hxxps、[.] 等格式，或還原原始寫法。",
    category: "威脅分析",
    icon: "[.]",
    tags: ["defang", "refang", "url", "malware"],
    featured: true,

    guide: {
      intro: "去活化適合用於報告與聊天記錄，減少誤點連結的機會。它不會讓目的網站變安全，也不會檢查網站內容。",
      steps: [
        "貼上網址或指標清單。",
        "選擇去活化或還原。",
        "檢查結果，再貼入報告或後續分析工具。",
      ],
      useCases: [
        "在事件報告中引用可疑連結。",
        "整理適合聊天分享的指標。",
        "還原報告中的 hxxps 與 [.] 寫法。",
      ],
    },
  },
  {
    slug: "entropy-calculator",
    name: "資料熵值計算器",
    englishName: "Entropy Calculator",
    description: "計算輸入資料的 Shannon entropy 與字元分布。",
    category: "威脅分析",
    icon: "Σ",
    tags: ["entropy", "forensics", "malware", "shannon"],

    guide: {
      intro: "較高的熵值可能出現在壓縮資料、密文或隨機資料中。請搭配檔案格式與其他線索判讀，不能只用熵值判定加密。",
      steps: [
        "貼上要分析的內容。",
        "計算熵值並查看字元分布。",
        "搭配資料長度與來源格式比較結果。",
      ],
      useCases: [
        "比較文字與編碼後的分布。",
        "檢查混淆字串的特徵。",
        "示範 Shannon entropy 的變化。",
      ],
    },
  },
  {
    slug: "cidr-calculator",
    name: "IPv4 CIDR 計算器",
    englishName: "CIDR Calculator",
    description: "查詢 IPv4 網段的範圍、遮罩與可用主機數。",
    category: "網路與風險",
    icon: "/",
    tags: ["cidr", "subnet", "ipv4", "network"],
    featured: true,

    guide: {
      intro: "輸入 IPv4 位址與 prefix，例如 192.168.1.10/24。結果會區分網路位址、廣播位址與主機範圍。",
      steps: [
        "輸入 IPv4 位址與 prefix。",
        "計算網段資訊。",
        "核對範圍、遮罩與主機數，再用於網路設定。",
      ],
      useCases: [
        "規劃子網路大小。",
        "核對防火牆規則涵蓋範圍。",
        "比對 IP 是否屬於指定網段。",
      ],
    },
  },
  {
    slug: "ip-address-converter",
    name: "IP 位址轉換器",
    englishName: "IPv4 & IPv6 Address Converter",
    description: "在 IPv4／IPv6、整數、Hex、Binary 與反向 DNS 格式間轉換。",
    category: "網路與風險",
    icon: "IP",
    tags: ["ipv4", "ipv6", "hex", "reverse dns", "network"],
    featured: true,
    status: "new",
    guide: {
      intro: "這裡處理位址表示法，不會查詢 DNS 或連線到該 IP。IPv6 結果同時提供壓縮與展開形式，方便比對。",
      steps: ["輸入一個 IPv4 或 IPv6 位址；IPv6 可使用 :: 壓縮，也可保留成對方括號。", "按下解析與轉換，檢查正規化、完整展開、Decimal、Hex 與 Binary 結果。", "需要 PTR 查詢名稱時，複製產生的 in-addr.arpa 或 ip6.arpa Reverse DNS 名稱。"],
      useCases: ["正規化 SOC、Firewall、Proxy 與 Web Log 裡的 IPv6 位址。", "在惡意程式分析或 CTF 中轉換 IPv4 整數、Hex 與 Binary。", "產生 IPv4／IPv6 的 Reverse DNS PTR 查詢名稱。"],
    },
  },
  {
    slug: "ipv6-cidr-calculator",
    name: "IPv6 CIDR 計算器",
    englishName: "IPv6 CIDR Calculator",
    description: "計算 IPv6 網段範圍、位址數與反向 DNS zone。",
    category: "網路與風險",
    icon: "/6",
    tags: ["ipv6", "cidr", "prefix", "subnet", "reverse dns"],
    featured: true,
    status: "new",
    guide: {
      intro: "輸入 IPv6 位址與 prefix。IPv6 沒有 IPv4 的廣播位址概念，請依實際網路配置判讀可分配範圍。",
      steps: ["輸入 IPv6 位址與 prefix，例如 2001:db8:1234:5678::1/64。", "計算後核對 RFC 5952 壓縮格式、完整展開格式與首末位址。", "若 prefix 為 4 的倍數，可複製產生的 ip6.arpa Reverse DNS zone。"],
      useCases: ["規劃 IPv6 subnet、ACL、Firewall 與 SIEM 網段條件。", "確認某個壓縮 IPv6 位址所屬的 prefix 範圍。", "產生 IPv6 PTR delegation 使用的 ip6.arpa zone。"],
    },
  },
  {
    slug: "ipv4-cidr-aggregator",
    name: "IPv4 CIDR 合併器",
    englishName: "IPv4 CIDR Aggregator",
    description: "合併 IPv4 位址與網段，產生涵蓋相同範圍的 CIDR 清單。",
    category: "網路與風險",
    icon: "Σ/",
    tags: ["ipv4", "cidr aggregation", "subnet", "firewall", "acl"],
    featured: true,
    status: "new",
    guide: {
      intro: "一行放一個 IP 或 CIDR。工具會合併重疊與可相鄰整併的範圍，不額外納入原清單以外的位址。",
      steps: ["每行貼上一個 IPv4 或 CIDR；單一 IP 會視為 /32，也支援逗號與 # 註解。", "執行後核對輸入筆數、實際涵蓋位址數與壓縮後的 CIDR 數量。", "複製結果到 Firewall、ACL 或 SIEM 前，仍應依設備語法與變更流程驗證。"],
      useCases: ["整理防火牆 allowlist、blocklist 與雲端 Security Group 網段。", "將 Threat Intel IP 清單去重並壓縮，減少規則數量。", "確認相鄰的 /25、/26 等網段能否安全合併成較短 prefix。"],
    },
  },
  {
    slug: "cvss-calculator",
    name: "CVSS v3.1 計算器",
    englishName: "CVSS v3.1 Calculator",
    description: "依 CVSS v3.1 基礎指標計算分數與 Vector。",
    category: "網路與風險",
    icon: "V",
    tags: ["cvss", "vulnerability", "risk", "cve"],
    featured: true,
    status: "new",

    guide: {
      intro: "依弱點實際條件選擇各項指標。這裡計算的是基礎分數，沒有納入你的資產重要性或其他環境因素。",
      steps: [
        "依弱點條件選擇每個基礎指標。",
        "查看更新後的分數與嚴重度。",
        "複製 Vector，連同評分理由記錄。",
      ],
      useCases: [
        "記錄弱點基礎分數。",
        "比較不同攻擊條件的影響。",
        "核對報告中的 CVSS Vector。",
      ],
    },
  },
  {
    slug: "security-headers-analyzer",
    name: "安全標頭分析器",
    englishName: "Security Headers Analyzer",
    description: "檢查貼上的 HTTP 回應標頭與常見安全設定。",
    category: "網路與風險",
    icon: "H:",
    tags: ["security headers", "csp", "hsts", "http", "web security"],
    featured: true,
    status: "new",

    guide: {
      intro: "先從瀏覽器開發者工具或 curl 取得回應標頭，再貼入分析。本站不會主動掃描網址，也看不到未貼入的回應。",
      steps: [
        "取得目標回應的完整 HTTP 標頭。",
        "貼上並執行分析。",
        "逐項核對警示，修改後再用實際回應重查。",
      ],
      useCases: [
        "檢查網站安全標頭。",
        "比較不同環境的回應設定。",
        "核對代理伺服器是否加入預期標頭。",
      ],
    },
  },
  {
    slug: "csp-policy-analyzer",
    name: "CSP 政策深度分析器",
    englishName: "Content Security Policy Analyzer",
    description: "檢查 CSP 指令、來源限制與過於寬鬆的設定。",
    category: "網路與風險",
    icon: "CSP",
    tags: ["content security policy", "csp", "xss", "security headers", "frontend security"],
    featured: true,
    status: "new",
    guide: {
      intro: "貼上 Content-Security-Policy 的值。分析結果指出值得檢查的設定，仍需在實際網站上測試腳本、樣式與嵌入內容是否正常。",
      steps: ["貼上完整 CSP Header 或只有 policy value；Report-Only Header 也可辨識。", "依分數、等級與逐項 findings 檢查腳本來源、plugin、base tag、表單與 iframe 限制。", "修改政策後重新分析，並在測試環境觀察瀏覽器 violation report，避免直接破壞正式功能。"],
      useCases: ["檢查網站、CDN 或 Cloudflare Response Header 的 CSP 強度。", "找出 unsafe-inline、unsafe-eval、data:、blob: 與 wildcard 等 XSS 風險。", "協助前端團隊逐步導入 nonce、hash、Trusted Types 與 deny-by-default CSP。"],
    },
  },
  {
    slug: "http-message-parser",
    name: "HTTP 訊息解析器",
    englishName: "HTTP Request & Response Parser",
    description: "拆解原始 HTTP 訊息的標頭、參數、Cookie 與表單內容。",
    category: "網路與風險",
    icon: "HTTP",
    tags: ["http request", "http response", "burp suite", "headers", "web ctf"],
    featured: true,
    status: "new",
    guide: {
      intro: "輸入完整 Request 或 Response 文字，保留標頭與 Body 之間的空行。結果方便閱讀與比對，不會送出這份請求。",
      steps: ["貼上完整 Request 或 Response，保留起始行與 Headers。", "按下解析後檢查 Method／Status、Query、Cookies、Body parameters 與重複 Headers。", "依警告確認 Content-Length、Transfer-Encoding 或敏感 Authorization 欄位是否需要進一步調查。"],
      useCases: ["整理 Burp Suite、mitmproxy 或封包擷取中的 HTTP 訊息。", "分析 Web CTF 的 Query、Cookie、Form Body 與 Request Smuggling 線索。", "在不對目標主機發送任何請求的前提下檢查可疑流量。"],
    },
  },
  {
    slug: "dns-message-decoder",
    name: "DNS 封包解碼器",
    englishName: "DNS Wire Message Decoder",
    description: "將 Hex 或 Base64 DNS 訊息拆成 Header、Question 與 Record。",
    category: "網路與風險",
    icon: "DNS",
    tags: ["dns packet", "dns decoder", "pcap", "wireshark", "malware"],
    featured: true,
    status: "new",
    guide: {
      intro: "這裡解析的是 DNS wire message，不是網域查詢服務。請貼入訊息位元組，並依記錄類型查看欄位。",
      steps: ["選擇 Hex 或 Base64，貼入從封包或紀錄擷取的完整 DNS message。", "解碼後檢查 Transaction ID、Flags、RCODE、Question 與各 Section 的 Resource Records。", "對照 TTL、A／AAAA／CNAME／MX／TXT 等資料；未知 Record 會保留為 Hex。"],
      useCases: ["分析 Wireshark、Zeek、Suricata 或惡意程式擷取出的 DNS payload。", "辨識 DNS tunneling、可疑 TXT record 與 CNAME 跳轉線索。", "解答需要手動閱讀 DNS name compression 或 wire format 的 CTF 題目。"],
    },
  },
  {
    slug: "email-header-analyzer",
    name: "Email Header 分析器",
    englishName: "Email Header Analyzer",
    description: "查看郵件傳遞節點與 SPF、DKIM、DMARC 結果。",
    category: "威脅分析",
    icon: "@",
    tags: ["email", "header", "spf", "dkim", "dmarc", "phishing"],
    featured: true,
    status: "new",

    guide: {
      intro: "請使用郵件程式提供的完整原始標頭。Authentication-Results 也可能由寄件方偽造，應優先採信自己郵件閘道加入的記錄。",
      steps: [
        "從郵件程式開啟原始郵件或完整標頭。",
        "貼上標頭並分析。",
        "比對寄件位址、傳遞節點與可信閘道的驗證記錄。",
      ],
      useCases: [
        "調查可疑寄件來源。",
        "檢查 Reply-To 與 From 的差異。",
        "整理郵件傳遞路徑。",
      ],
    },
  },
  {
    slug: "file-signature-checker",
    name: "檔案簽章辨識器",
    englishName: "File Signature Checker",
    description: "比對檔案開頭的 Magic Bytes 與副檔名。",
    category: "鑑識與分析",
    icon: "0x",
    tags: ["magic bytes", "file signature", "forensics", "malware", "檔案鑑識"],
    featured: true,
    status: "new",

    guide: {
      intro: "副檔名可以任意更改，檔案開頭的位元組則能提供格式線索。簽章符合不代表整個檔案完整或安全。",
      steps: [
        "選擇要檢查的檔案。",
        "查看開頭位元組與候選格式。",
        "比對副檔名，必要時再用對應格式工具分析。",
      ],
      useCases: [
        "辨識被改名的檔案。",
        "初步分類未知附件。",
        "核對下載檔案的格式。",
      ],
    },
  },
  {
    slug: "pcap-summary-analyzer",
    name: "PCAP 封包摘要分析器",
    englishName: "PCAP Packet Summary Analyzer",
    description: "讀取 classic PCAP，列出協定、端點與前 200 筆封包。",
    category: "鑑識與分析",
    icon: "PCAP",
    tags: ["pcap analyzer", "packet capture", "wireshark", "network forensics", "dns"],
    featured: true,
    status: "new",
    guide: {
      intro: "適合先查看擷取檔有哪些主機與流量。這不是完整封包分析器；要重組連線或深入檢查協定，請使用 Wireshark 等工具。",
      steps: ["選擇小於 10 MB 的 classic .pcap，或先使用內建 DNS 範例確認解析格式。", "檢查 Link Type、封包數、協定分布、熱門端點與前 200 筆 packet summary。", "需要 TCP stream 重組、PCAPNG 或深度 payload 分析時，再交由 Wireshark、Zeek 等專業工具。"],
      useCases: ["快速初篩 EDR、IDS、蜜罐或 CTF 提供的小型 PCAP。", "辨識 DNS、TCP、UDP、ICMP 與 IPv4／IPv6 通訊比例。", "在離線且不外傳封包內容的情境下找出主要來源與目的端點。"],
    },
  },
  {
    slug: "string-extractor",
    name: "檔案字串擷取器",
    englishName: "String Extractor",
    description: "從二進位檔擷取可列印的 ASCII 字串。",
    category: "鑑識與分析",
    icon: "Aa",
    tags: ["strings", "binary", "forensics", "malware analysis", "ascii"],
    featured: true,

    guide: {
      intro: "調整最短長度後，可尋找網址、檔案路徑或其他文字。未列出的內容可能使用其他編碼、經過壓縮，或根本不是文字。",
      steps: [
        "選擇二進位檔案。",
        "設定最短字串長度後擷取。",
        "搜尋或複製結果中的網址、路徑與其他線索。",
      ],
      useCases: [
        "查看程式內的文字常數。",
        "尋找檔案中的網址與路徑。",
        "整理 CTF 檔案的文字線索。",
      ],
    },
  },
  {
    slug: "timestamp-decoder",
    name: "鑑識時間戳解碼器",
    englishName: "Forensic Timestamp Decoder",
    description: "轉換 Unix、FILETIME 與 WebKit 時間戳。",
    category: "鑑識與分析",
    icon: "T",
    tags: ["timestamp", "unix", "filetime", "webkit", "forensics"],
    featured: true,
    status: "new",

    guide: {
      intro: "先確認時間戳的單位與起算點。秒和毫秒混用會得到錯誤日期；跨系統比對時，也要留意顯示時區。",
      steps: [
        "貼上時間戳。",
        "指定來源格式，或查看可識別的格式候選。",
        "核對日期、時間與顯示時區。",
      ],
      useCases: [
        "比對跨系統日誌。",
        "閱讀瀏覽器儲存的時間。",
        "整理 Windows 時間戳記錄。",
      ],
    },
  },
  {
    slug: "secret-scanner",
    name: "敏感資訊掃描器",
    englishName: "Secret Scanner",
    description: "從文字找出疑似私鑰、Token 與雲端憑證。",
    category: "威脅分析",
    icon: "!",
    tags: ["secret", "token", "api key", "credential", "leak"],
    featured: true,
    status: "new",

    guide: {
      intro: "掃描依格式與規則尋找候選值，不會向服務商驗證金鑰。沒有找到項目不代表沒有秘密；若確認已外洩，請撤銷或更換。",
      steps: [
        "貼上要檢查的程式碼、設定或日誌。",
        "執行掃描，查看候選值與格式。",
        "逐項確認誤報；若憑證已外洩，請撤銷或更換。",
      ],
      useCases: [
        "提交設定檔前檢查憑證。",
        "分享日誌前檢查 Token。",
        "整理疑似外洩的金鑰位置。",
      ],
    },
  },
  {
    slug: "hash-identifier",
    name: "Hash 類型辨識器",
    englishName: "Hash Identifier",
    description: "依長度與字元格式列出可能的雜湊類型。",
    category: "編碼與雜湊",
    icon: "?",
    tags: ["hash identifier", "md5", "sha", "bcrypt", "argon2"],
    featured: true,
    status: "new",

    guide: {
      intro: "相同長度可能對應多種演算法，也可能只是識別碼。候選清單用來縮小範圍，不是確定答案，更不是還原原文。",
      steps: [
        "貼上完整雜湊字串。",
        "查看字元、長度與格式符合的候選。",
        "依資料來源與已知前綴縮小範圍。",
      ],
      useCases: [
        "辨識資料庫中的雜湊欄位。",
        "初步判讀 CTF 雜湊題目。",
        "核對演算法與輸出格式。",
      ],
    },
  },
  {
    slug: "hex-viewer",
    name: "本機 Hex Viewer",
    englishName: "Hex Viewer",
    description: "以位移、Hex 與 ASCII 檢視檔案前 64 KB。",
    category: "鑑識與分析",
    icon: "Hx",
    tags: ["hex", "binary", "forensics", "file analysis"],
    featured: true,

    guide: {
      intro: "Offset 表示位元組在檔案中的位置。ASCII 欄只顯示可列印字元，其餘位置不代表資料遺失。",
      steps: [
        "選擇檔案。",
        "對照 Offset、Hex 與 ASCII 三欄。",
        "記下需要追查的位移，再用格式工具分析。",
      ],
      useCases: [
        "查看檔案標頭。",
        "比對固定位置的位元組。",
        "閱讀二進位資料中的文字片段。",
      ],
    },
  },
  {
    slug: "url-risk-analyzer",
    name: "可疑 URL 分析器",
    englishName: "Suspicious URL Analyzer",
    description: "拆解網址主機、連接埠、帳密欄位與編碼。",
    category: "威脅分析",
    icon: "U",
    tags: ["url", "phishing", "punycode", "domain", "triage"],
    featured: true,
    status: "new",

    guide: {
      intro: "貼上連結即可查看結構，不會開啟目標網站。分析不含重新導向後的目的地、即時黑名單或網頁內容。",
      steps: [
        "貼上完整網址，不需開啟連結。",
        "分析主機、連接埠、帳密欄位與編碼。",
        "依來源訊息核對警示，必要時交由隔離環境進一步檢查。",
      ],
      useCases: [
        "辨識誤導性的主機名稱。",
        "檢查 Punycode 與 IP 網址。",
        "拆解郵件中的可疑連結。",
      ],
    },
  },
  {
    slug: "chmod-calculator",
    name: "chmod 權限計算器",
    englishName: "chmod Calculator",
    description: "在 rwx 權限與八進位 chmod 模式間換算。",
    category: "網路與風險",
    icon: "rwx",
    tags: ["chmod", "linux", "permissions", "suid", "unix"],
    featured: true,

    guide: {
      intro: "分別設定擁有者、群組與其他人的權限，再檢查特殊位元。算出的模式不會自動套用到任何檔案。",
      steps: [
        "勾選各類使用者的讀、寫、執行權限，或輸入模式值。",
        "查看 rwx 與八進位結果。",
        "檢查特殊位元與提示，再決定是否套用。",
      ],
      useCases: [
        "核對 Linux 檔案權限。",
        "閱讀 chmod 八進位模式。",
        "檢查 SUID、SGID 與可寫入權限。",
      ],
    },
  },
  { slug: "xor-tool", name: "XOR 編解碼與破解", englishName: "XOR Cipher Tool", description: "以文字或 Hex 金鑰做 XOR，或列出單位元組 XOR 候選。", category: "CTF 工具", icon: "⊕", tags: ["xor", "crypto", "single byte", "ctf"], featured: true, status: "new" ,
    guide: {
      intro: "重複 XOR 會循環使用金鑰位元組。暴力枚舉的排序只根據可讀性，請依題目格式或已知內容確認結果。",
      steps: [
        "選擇輸入格式並貼上資料。",
        "輸入金鑰，或選擇單位元組枚舉。",
        "以文字或 Hex 查看結果，再依已知格式比對。",
      ],
      useCases: [
        "還原重複金鑰 XOR。",
        "分析單位元組 XOR 題目。",
        "比較金鑰格式造成的差異。",
      ],
    },
  },
  { slug: "caesar-bruteforce", name: "Caesar／ROT 暴力枚舉", englishName: "Caesar Cipher Brute Force", description: "列出 Caesar 密碼的 26 種位移結果。", category: "CTF 工具", icon: "R", tags: ["caesar", "rot13", "cipher", "ctf"], featured: true, status: "new" ,
    guide: {
      intro: "輸入英文密文後，逐列查看可能的明文。ROT13 是位移 13 的特例；數字與標點不參與字母位移。",
      steps: [
        "貼上英文密文。",
        "列出全部位移。",
        "找出合理明文，記錄使用的位移量。",
      ],
      useCases: [
        "辨識 ROT13 字串。",
        "練習 Caesar 代換。",
        "比較位移與字母分布。",
      ],
    },
  },
  { slug: "base-ascii-converter", name: "進位與 ASCII 轉換器", englishName: "Number Base & ASCII Converter", description: "在二、八、十、十六進位與 ASCII bytes 間轉換。", category: "CTF 工具", icon: "0b", tags: ["binary", "hex", "ascii", "base", "ctf"], featured: true, status: "new" ,
    guide: {
      intro: "先選擇輸入的進位，再貼上位元組數值。這裡的 ASCII 轉換以 bytes 為單位，不等同於任意 Unicode 字元編碼。",
      steps: [
        "選擇輸入的進位或文字格式。",
        "貼上資料並執行轉換。",
        "對照其他進位與 ASCII 欄位。",
      ],
      useCases: [
        "閱讀十六進位位元組。",
        "轉換以數值表示的字串。",
        "核對二進位與十進位對照。",
      ],
    },
  },
  { slug: "integer-packer", name: "整數 Pack／Unpack", englishName: "Integer Packing Tool", description: "將 16、32、64 位元整數打包成 bytes，或反向解包。", category: "CTF 工具", icon: "p64", tags: ["pwn", "pack", "unpack", "endian", "ctf"], featured: true, status: "new" ,
    guide: {
      intro: "位元寬度與大小端序都會影響輸出。處理位址時，請先確認目標程式的架構，再選 Little 或 Big Endian。",
      steps: [
        "選擇打包或解包，輸入整數或 Hex。",
        "設定 16、32 或 64 位元，以及大小端序。",
        "複製結果，檢查位元組長度是否符合目標。",
      ],
      useCases: [
        "準備 CTF 測試中的位址 bytes。",
        "讀取二進位檔中的整數。",
        "比較大小端序表示法。",
      ],
    },
  },
  { slug: "rsa-math-helper", name: "RSA 數學助手", englishName: "RSA Math Helper", description: "計算最大公因數、模反元素與模冪。", category: "CTF 工具", icon: "RSA", tags: ["rsa", "gcd", "modular inverse", "powmod", "crypto"], featured: true, status: "new" ,
    guide: {
      intro: "輸入整數後選擇運算。模反元素只有在數值與模數互質時才存在；這些計算可用於核對 RSA 解題過程。",
      steps: [
        "選擇 GCD、模反元素或模冪運算。",
        "填入整數與所需模數。",
        "計算並核對結果；不存在模反元素時，重新檢查參數。",
      ],
      useCases: [
        "核對 RSA 的基礎數論計算。",
        "確認兩個數是否互質。",
        "練習模運算。",
      ],
    },
  },
  { slug: "unicode-escape-codec", name: "Unicode／跳脫序列工具", englishName: "Unicode Escape Codec", description: "轉換 JavaScript 跳脫序列、Unicode code point 與 HTML 數字實體。", category: "CTF 工具", icon: "U+", tags: ["unicode", "escape", "javascript", "html entity", "ctf"], featured: true, status: "new", guide: {
    intro: "選擇與輸入相符的格式，再編碼或解碼。工具只轉換字元，不執行 JavaScript，也不渲染輸入中的 HTML。",
    steps: ["選擇 JavaScript escape、Unicode code point 或 HTML numeric entity 格式。", "貼上要分析的跳脫序列並按解碼；也可貼入一般文字反向編碼。", "以純文字檢查結果，必要時搭配 URL Codec 或 Base64 工具繼續分層解碼。"],
    useCases: ["還原 \\u、\\x 與 \\u{...} 混淆的 JavaScript 字串。", "轉換 U+XXXX Unicode code point，辨識同形字與特殊字元。", "分析 HTML numeric entity 編碼的 XSS payload 或釣魚內容。"],
  } },
  { slug: "layered-decoder", name: "多層編碼解碼器", englishName: "Layered Encoding Decoder", description: "逐層嘗試常見編碼，保留每一步的解碼結果。", category: "CTF 工具", icon: "≋", tags: ["base64", "url decode", "hex", "unicode", "obfuscation", "ctf"], featured: true, status: "new", guide: {
    intro: "自動偵測會提出可能的轉換，不保證猜中格式。找到合理順序後，可用配方工作區記錄步驟並重做。",
    steps: ["貼上疑似多層編碼的字串，選擇最多解碼層數。", "執行後逐步檢查格式判斷與長度變化，避免把正常文字誤判為編碼。", "複製最終純文字；若仍有其他格式，可改用對應的單一編解碼工具深入分析。"],
    useCases: ["拆解 URL encoding 包住 Base64 或 Hex 的 CTF payload。", "追蹤惡意 JavaScript、PowerShell 或釣魚內容的混淆層。", "以限深度、限輸出的方式分析未知字串，避免無限解碼。"],
  } },
  { slug: "path-traversal-analyzer", name: "Path Traversal 分析器", englishName: "Path Traversal Analyzer", description: "還原路徑編碼，標示上層目錄、空位元組與分隔符差異。", category: "CTF 工具", icon: "../", tags: ["path traversal", "directory traversal", "lfi", "url decode", "web ctf"], featured: true, status: "new", guide: {
    intro: "輸入要分析的路徑或參數值。結果顯示文字層面的線索，實際可否穿越目錄仍取決於伺服器的解碼與路徑處理方式。",
    steps: ["貼上 URL path、Windows 路徑或可疑參數值，選擇最多 percent decoding 層數。", "檢查每層解碼結果、正規化路徑與上層目錄片段，辨識不同解析器可能看到的內容。", "依風險提示回到應用程式驗證 canonicalization、base directory 與 allowlist 邏輯。"],
    useCases: ["分析 Web Log、WAF 告警與 CTF 中的 ../、%2e%2e 或 double-encoded payload。", "比較 Windows 反斜線與 POSIX 正斜線混用造成的路徑解析差異。", "檢查 null byte、絕對路徑與越過起始目錄等 LFI 線索。"],
  } },
  { slug: "vigenere-cipher", name: "Vigenère 密碼破解", englishName: "Vigenère Cipher Solver", description: "以金鑰加解密 Vigenère，或用字頻分析猜測金鑰。", category: "CTF 工具", icon: "Vg", tags: ["vigenere", "維吉尼亞密碼", "polyalphabetic", "kasiski", "crypto", "ctf"], featured: true, status: "new", guide: {
    intro: "已知金鑰時可直接轉換。未知金鑰的分析較適合較長的英文密文，短句或其他語言可能無法得到可靠候選。",
    steps: ["貼上密文；保留原本的空白與標點，可提高評分準確度。", "按「自動破解 Key」，檢視排名最前面的幾組金鑰與明文。", "若結果只差幾個字母，把 Key 手動修正後按「用 Key 解密」確認。"],
    useCases: ["解出 CTF 中只給密文的 Vigenère／維吉尼亞密碼題。", "已知 Key 時快速加密或解密英文訊息。", "教學示範 Kasiski／Friedman 分析如何破解多表替換。"],
  } },
  { slug: "classic-ciphers", name: "古典密碼工具組", englishName: "Classical Cipher Toolkit", description: "處理 Atbash、ROT47、Affine、Rail Fence 與 Bacon 密碼。", category: "CTF 工具", icon: "Ab", tags: ["atbash", "rot47", "affine", "rail fence", "柵欄密碼", "bacon", "培根密碼", "ctf"], featured: true, status: "new", guide: {
    intro: "選擇密碼類型，再設定金鑰或欄數。Affine 與 Rail Fence 可列出多組候選，供你逐項比對明文。",
    steps: ["在上方選擇密碼類型，或按「載入範例」看看密文長什麼樣子。", "已知參數就直接解密；不知道參數時按「暴力枚舉」。", "從排名第一的候選開始檢查，確認可讀後複製結果。"],
    useCases: ["辨識並解開 Atbash 鏡像字母或 ROT47 混淆字串。", "枚舉 Affine 的 312 組金鑰與柵欄密碼的層數。", "把 AABAB 形式的培根密碼轉回英文字母。"],
  } },
  { slug: "morse-code", name: "摩斯密碼轉換器", englishName: "Morse Code Translator", description: "在摩斯碼與英文字母、數字、標點之間轉換。", category: "CTF 工具", icon: "·−", tags: ["morse", "摩斯密碼", "摩斯電碼", "encoding", "ctf"], featured: true, status: "new" ,
    guide: {
      intro: "點和劃組成字元，分隔方式則決定字母與單字的邊界。若結果不符預期，請先檢查空白、斜線或換行的使用方式。",
      steps: [
        "貼上文字或摩斯碼。",
        "選擇轉換方向。",
        "檢查單字分隔，複製輸出。",
      ],
      useCases: [
        "閱讀點劃編碼訊息。",
        "將文字轉成摩斯碼。",
        "檢查題目中的分隔規則。",
      ],
    },
  },
  { slug: "base-family-codec", name: "Base32／58／85／91 編解碼", englishName: "Base32 / Base58 / Base85 / Base91 Codec", description: "編解碼 Base32、Base58、Base62、Ascii85 與 Base91。", category: "編碼與雜湊", icon: "B58", tags: ["base32", "base58", "base62", "base85", "ascii85", "base91", "ctf", "encoding"], featured: true, status: "new", guide: {
    intro: "同一份資料可以用不同字元表表示。自動辨識僅提供候選；請依來源格式選擇對應版本，例如 Bitcoin Base58。",
    steps: ["貼上可疑字串，先按「自動辨識」看看哪種 Base 能解出可讀文字。", "確認格式後選擇對應的 Base 並按「解碼」，同時查看原始 bytes。", "若解出的仍是編碼字串，可交給多層編碼解碼器繼續處理。"],
    useCases: ["解開 CTF Misc／Crypto 題中的 Base58、Base91 字串。", "辨識只含大寫字母與 2–7 的 Base32（常見於 TOTP Secret）。", "處理 PDF 與 PostScript 中的 Ascii85 資料。"],
  } },
  { slug: "frequency-analysis", name: "字母頻率分析", englishName: "Letter Frequency Analysis", description: "統計字母頻率、重合指數與常見雙字母。", category: "CTF 工具", icon: "f%", tags: ["frequency analysis", "字頻分析", "index of coincidence", "cryptanalysis", "ctf"], status: "new" ,
    guide: {
      intro: "將密文分布與英文參考值比對，可協助選擇後續分析方法。樣本太短或內容不是英文時，數值容易產生誤導。",
      steps: [
        "貼上需要分析的字母字串。",
        "查看字頻、重合指數與雙字母統計。",
        "對照英文參考值，選擇後續代換或 Vigenère 分析。",
      ],
      useCases: [
        "比較密文與英文的分布。",
        "尋找單表代換的線索。",
        "觀察 Vigenère 金鑰長度的影響。",
      ],
    },
  },
  { slug: "rsa-solver", name: "RSA 自動求解器", englishName: "RSA CTF Solver", description: "對 RSA 題目嘗試小 e、Fermat、Wiener 與 Pollard rho 等方法。", category: "CTF 工具", icon: "n,e", tags: ["rsa", "rsa ctf", "factor", "wiener attack", "fermat", "long_to_bytes", "crypto"], featured: true, status: "new", guide: {
    intro: "提供題目中的 n、e、c。這些方法針對特定弱參數，不適用於任意 RSA 密文；運算沒有找到結果時，請回頭檢查題目線索。",
    steps: ["填入 n、e、c；支援十進位或 0x 開頭的十六進位。", "若已知 p、q 或 d 可一併填入，按「自動求解」。", "檢查求解步驟與明文；若無法分解，可到 factordb 查詢後把 p、q 填回。"],
    useCases: ["解出模數過小或 p、q 太接近的 RSA 題目。", "處理 e = 3 且明文未被模數截斷的小指數題。", "已知因數時快速計算 φ(n)、d 與明文。"],
  } },
  { slug: "brainfuck-interpreter", name: "Brainfuck／Ook! 直譯器", englishName: "Brainfuck & Ook! Interpreter", description: "執行 Brainfuck 或 Ook!，查看輸出與執行狀態。", category: "CTF 工具", icon: "+[]", tags: ["brainfuck", "ook", "esolang", "esoteric", "ctf"], status: "new" ,
    guide: {
      intro: "貼上程式，必要時補上標準輸入。執行上限為 500 萬步；達到上限只代表已停止，並不證明程式一定是無窮迴圈。",
      steps: [
        "貼上 Brainfuck 或 Ook! 程式。",
        "填入程式需要的標準輸入，再執行。",
        "查看輸出與狀態；若達步數上限，縮小程式再檢查。",
      ],
      useCases: [
        "執行 CTF 中的 esolang 程式。",
        "檢查程式的輸入與輸出。",
        "練習 Brainfuck 指令。",
      ],
    },
  },
  { slug: "jwt-forger", name: "JWT 偽造工具", englishName: "JWT Forger (alg none / HS256)", description: "修改測試用 JWT，輸出 alg=none 或 HMAC 簽章版本。", category: "CTF 工具", icon: "J*", tags: ["jwt", "alg none", "jwt attack", "hs256", "web ctf", "token forgery"], featured: true, status: "new", guide: {
    intro: "用於 CTF 或已授權環境中測試驗章行為。產生 Token 不會取得伺服器權限；是否接受仍由伺服器決定。",
    steps: ["貼上取得的 JWT 並按「載入 Header／Payload」。", "修改 payload 欄位，選擇 none 或 HS256 並填入 Secret。", "產生新的 JWT，帶回題目或測試環境驗證伺服器行為。"],
    useCases: ["測試伺服器是否錯誤接受 alg=none 的未簽章 Token。", "以破解出的弱金鑰重新簽發提升權限的 Token。", "在滲透測試報告中重現 JWT 驗章缺陷。"],
  } },
  { slug: "lsb-steganography", name: "LSB 隱寫分析", englishName: "LSB Steganography & Bit Plane Viewer", description: "查看圖片位元平面，並從像素低位元擷取資料。", category: "鑑識與分析", icon: "▦", tags: ["steganography", "隱寫術", "lsb", "stegsolve", "bit plane", "image", "ctf"], featured: true, status: "new", guide: {
    intro: "選擇色彩通道、位元與讀取順序。不同設定會得到不同 bytes，請以檔頭或已知格式確認結果，不要只憑畫面猜測。",
    steps: ["拖放 PNG／BMP 圖片，或直接按 Ctrl + V 貼上截圖。", "切換 R/G/B/A 與位元 0–7，觀察位元平面是否出現文字或圖案。", "在右側選擇通道組合與位元順序擷取資料，可複製文字或下載 bytes。"],
    useCases: ["找出藏在 PNG 最低位元的 flag 字串。", "檢視位元平面中隱藏的 QR Code 或文字圖案。", "擷取 LSB 中嵌入的檔案，再交給隱藏資料掃描器分析。"],
  } },
  { slug: "qr-code-decoder", name: "QR Code 解碼器", englishName: "QR Code Decoder", description: "從圖片或截圖讀取 QR Code 的內容。", category: "CTF 工具", icon: "QR", tags: ["qr code", "qr 解碼", "qrcode reader", "barcode", "ctf", "misc"], featured: true, status: "new" ,
    guide: {
      intro: "選擇或貼上含 QR Code 的圖片。結果中的網址不會自動開啟；請先查看目的地，再決定是否造訪。",
      steps: [
        "選擇圖片，或直接貼上截圖。",
        "查看辨識出的文字。",
        "若結果是網址，先檢查目的地再開啟。",
      ],
      useCases: [
        "讀取截圖中的 QR Code。",
        "檢查 QR Code 的實際內容。",
        "分析反色 QR Code。",
      ],
    },
  },
  { slug: "hidden-data-scanner", name: "檔案隱藏資料掃描器", englishName: "Embedded File Scanner (binwalk-lite)", description: "搜尋內嵌檔案簽章、圖片註解與檔尾附加資料。", category: "鑑識與分析", icon: "⌖", tags: ["binwalk", "steganography", "隱寫", "embedded file", "隱藏檔案", "forensics", "ctf"], featured: true, status: "new", guide: {
    intro: "掃描結果列出可能的格式與位移。簽章也可能偶然出現，擷取後應再確認檔案結構是否完整。",
    steps: ["選擇或拖放要分析的檔案（上限 10 MB），檔案不會上傳。", "查看找到的檔案簽章與位移，以及 PNG／JPEG 結構線索。", "按「擷取下載」取出內嵌檔案，再用對應工具繼續分析。"],
    useCases: ["找出接在 JPEG 或 PNG 結尾後的 ZIP／RAR 壓縮檔。", "讀取 PNG tEXt 區塊與 JPEG COM 註解中的提示。", "快速搜尋檔案中 flag{...} 形式的字串。"],
  } },
  { slug: "symmetric-cipher", name: "AES／DES／RC4 加解密", englishName: "AES, DES & RC4 Encrypt / Decrypt", description: "以 AES、DES、3DES 或 RC4 加解密文字與 bytes。", category: "CTF 工具", icon: "AES", tags: ["aes", "aes decrypt", "des", "3des", "rc4", "ecb", "cbc", "ctr", "對稱加密", "crypto", "ctf"], featured: true, status: "new", guide: {
    intro: "演算法、模式、金鑰、IV 與 padding 必須和資料來源一致。DES、3DES 與 RC4 在這裡供舊資料分析與練習，不建議用於新系統。",
    steps: ["選擇演算法與模式（ECB／CBC／CTR），填入 Key 與 IV，並設定各自的格式。", "貼上密文並選擇輸入格式，按「解密」；加密時則貼明文按「加密」。", "切換輸出格式檢視結果；若出現 padding 錯誤，檢查 Key／IV 或取消 PKCS#7 padding。"],
    useCases: ["解出逆向分析中找到 Key 的 AES-CBC／ECB 加密字串。", "驗證惡意程式設定檔使用的 RC4 或 DES 金鑰。", "比對自己寫的加密程式與標準實作的輸出是否一致。"],
  } },
  { slug: "cyclic-pattern", name: "Cyclic Pattern 偏移計算", englishName: "Cyclic Pattern Generator & Offset Finder", description: "產生 cyclic pattern，或用崩潰值查出偏移量。", category: "CTF 工具", icon: "aab", tags: ["cyclic", "pattern create", "pattern offset", "de bruijn", "buffer overflow", "pwn", "pwntools", "ctf"], featured: true, status: "new", guide: {
    intro: "產生樣式與查找偏移時，必須使用相同字元表與子序列長度。貼入暫存器值時，也要確認大小端序。",
    steps: ["選擇 32 或 64 位元，輸入長度並產生 Pattern，作為程式輸入讓它崩潰。", "在 gdb 中查看 EIP／RIP，或 RSP 指向的 8 bytes，複製該值。", "貼到右側並按「計算 Offset」，得到 padding 長度後撰寫 exploit。"],
    useCases: ["計算 stack buffer overflow 覆寫返回位址的偏移量。", "沒有 pwntools 或 Metasploit 的環境下替代 pattern_create／pattern_offset。", "確認 64 位元程式 RSP 上的資料位於輸入的哪個位置。"],
  } },
  { slug: "compression-codec", name: "gzip／zlib 壓縮解壓縮", englishName: "gzip / zlib / Deflate Decompressor", description: "壓縮或解開 gzip、zlib 與 raw deflate 資料。", category: "編碼與雜湊", icon: "gz", tags: ["gzip", "zlib", "deflate", "inflate", "decompress", "解壓縮", "base64", "ctf"], status: "new", guide: {
    intro: "可使用檔案、Hex 或 Base64 輸入。自動辨識失敗時，依來源指定格式；解壓縮結果不一定是文字。",
    steps: ["貼上 Base64 或 Hex 壓縮資料並選擇輸入格式，或直接拖放 .gz 檔案。", "保留「自動偵測」並按「解壓縮」，工具會判斷 gzip、zlib 或 raw deflate。", "切換輸出格式檢視結果，或下載解壓後的 bytes 交給其他工具分析。"],
    useCases: ["還原 eJ 或 H4sI 開頭的 Base64 字串（zlib／gzip）。", "解開 PowerShell 中 DeflateStream／GzipStream 壓縮的惡意載荷。", "把文字壓縮成 zlib 或 gzip，用於 payload 測試與比對。"],
  } },
  { slug: "zip-inspector", name: "ZIP 分析與密碼破解", englishName: "ZIP Inspector & Password Cracker", description: "查看 ZIP 項目與 CRC，檢查偽加密或測試 ZipCrypto 字典。", category: "鑑識與分析", icon: "zip", tags: ["zip", "zip password", "zip 密碼", "偽加密", "pseudo encryption", "zipcrypto", "crc32", "forensics", "ctf"], featured: true, status: "new", guide: {
    intro: "先檢查項目清單與加密旗標，再選擇修復或字典測試。修復偽加密不等於解除真正加密；字典也只能測試清單中的候選密碼。",
    steps: ["拖放 ZIP 檔（也可以是接了 ZIP 的圖片），查看檔案列表、註解與 CRC32。", "若狀態顯示「偽加密」，直接預覽內容或下載修復後的 ZIP。", "真正加密的檔案可輸入密碼，或貼上自訂字典後按「字典攻擊」。"],
    useCases: ["破解 CTF 中把加密旗標改成 1 的 ZIP 偽加密。", "以常見弱密碼與自訂字典找回 ZipCrypto 密碼。", "讀取 ZIP 註解，並檢查壓縮檔前後是否夾帶其他資料。"],
  } },
  { slug: "png-crc-fixer", name: "PNG 寬高與 CRC 修復", englishName: "PNG CRC & Dimension Fixer", description: "檢查 PNG chunk CRC，嘗試找回被改動的寬高。", category: "鑑識與分析", icon: "PNG", tags: ["png", "crc", "ihdr", "png height", "png 修復", "image forensics", "misc", "ctf"], featured: true, status: "new", guide: {
    intro: "保留原檔，先看哪些 chunk 的 CRC 不符。寬高搜尋只適用於特定損壞情況，無法補回已遺失的像素資料。",
    steps: ["拖放 PNG 檔，查看 IHDR 尺寸與每個 chunk 的 CRC 是否正確。", "若 IHDR CRC 錯誤，工具會自動填入暴力找到的正確寬高；也可以手動調整。", "按「修復並預覽」確認畫面完整，再下載修復後的 PNG。"],
    useCases: ["找回被改小高度、藏在畫面下方的 flag。", "修復 chunk CRC 錯誤導致看圖軟體無法開啟的 PNG。", "比對 IDAT 資料量，發現 CRC 也被重算過的竄改。"],
  } },
  { slug: "exif-viewer", name: "EXIF 與 GPS 中繼資料檢視", englishName: "EXIF, GPS & Metadata Viewer", description: "查看圖片的 EXIF、GPS 與註解，或移除 JPEG 中繼資料。", category: "鑑識與分析", icon: "GPS", tags: ["exif", "exif viewer", "gps", "metadata", "中繼資料", "osint", "xmp", "照片位置", "forensics", "ctf"], featured: true, status: "new", guide: {
    intro: "中繼資料可能記錄拍攝位置、時間或裝置，也可能已被刪除或修改。分享清除後的 JPEG 前，請重新檢查輸出檔案。",
    steps: ["拖放照片或圖片檔，檔案不會上傳。", "查看 GPS 座標、相機型號、拍攝時間與 UserComment、XMP 等欄位。", "需要分享照片時，下載移除中繼資料的 JPEG 版本。"],
    useCases: ["OSINT 題從照片的 GPS 找出拍攝地點。", "找出藏在 ImageDescription、UserComment 或 XMP 裡的 flag。", "分享照片前確認並移除會洩漏位置的中繼資料。"],
  } },
  { slug: "audio-spectrogram", name: "音訊頻譜圖與 DTMF 解碼", englishName: "Audio Spectrogram & DTMF Decoder", description: "顯示音訊頻譜圖，並嘗試辨識 DTMF 撥號音。", category: "鑑識與分析", icon: "♫", tags: ["spectrogram", "頻譜圖", "audio steganography", "音訊隱寫", "dtmf", "sonic visualiser", "wav", "ctf"], featured: true, status: "new", guide: {
    intro: "頻譜圖以時間和頻率呈現音訊能量。文字圖樣或撥號音只是部分題型；辨識結果仍需對照原始音訊。",
    steps: ["拖放 WAV、MP3、OGG 或 FLAC 音檔（上限 10 MB、10 分鐘）。", "觀察頻譜圖是否出現文字或圖案，可調整 FFT 大小與顯示頻率上限。", "若有撥號音，DTMF 解碼結果會直接顯示，可一鍵複製。"],
    useCases: ["找出 CTF 音檔頻譜圖中畫出的 flag 文字。", "把電話撥號音還原成按鍵數字。", "快速檢查音檔的主要頻率與取樣率。"],
  } },
  { slug: "recipe-chain", name: "配方工作區", englishName: "Recipe Workspace", description: "把解碼、雜湊與文字處理排成步驟，儲存後重複使用。", category: "CTF 工具", icon: "⛓", tags: ["cyberchef", "recipe", "decoder", "base64", "xor", "chain", "ctf", "encoding"], featured: true, status: "new", guide: {
    intro: "每個步驟接收前一步的 bytes。可查看中間結果、設斷點或停用步驟；分享連結包含參數，不包含輸入資料。",
    steps: ["貼上輸入資料，從選單或常用按鈕加入第一個操作。", "依序加入更多操作並調整參數，觀察每一步的預覽與錯誤訊息。", "取得最終輸出後複製或下載，也可以複製分享連結（只含步驟，不含輸入）。"],
    useCases: ["一步步拆解 Hex → Base64 → zlib → XOR 之類的多層編碼。", "把解題流程存成連結分享給隊友。", "在惡意程式分析中重現設定檔的解碼步驟。"],
  } },
  { slug: "php-unserialize", name: "PHP 反序列化檢視與編輯", englishName: "PHP Unserialize Viewer & Editor", description: "檢視與修改 PHP 序列化資料，重新計算字串長度。", category: "CTF 工具", icon: "php", tags: ["php", "unserialize", "serialize", "反序列化", "php object injection", "cookie", "web ctf"], featured: true, status: "new", guide: {
    intro: "資料會先轉成保留型別的 JSON 結構，修改後再序列化。工具不會執行 PHP 或載入物件類別。",
    steps: ["貼上 serialize() 字串，或 URL／Base64 編碼後的 Cookie 值，按「解析」。", "在右側 JSON 修改欄位值，例如把 isAdmin 改成 true。", "按「重新序列化」，複製原始、URL 編碼或 Base64 版本帶回測試環境。"],
    useCases: ["修改 Cookie 中序列化的使用者物件，測試授權邏輯。", "檢視 PHP 物件包含哪些類別，評估 POP gadget 風險。", "修正手動編輯後長度錯誤、無法 unserialize 的資料。"],
  } },
  { slug: "pickle-analyzer", name: "Python Pickle 安全分析", englishName: "Python Pickle Analyzer", description: "反組譯 Python Pickle，列出匯入與呼叫線索。", category: "鑑識與分析", icon: "pkl", tags: ["pickle", "pickletools", "python deserialization", "反序列化", "pytorch", "model security", "malware", "ctf"], status: "new", guide: {
    intro: "分析只讀取 opcode，不呼叫 pickle.load。標示高風險引用有助於檢查，但沒有警示也不能證明檔案可安全載入。",
    steps: ["拖放 .pkl、.pt 等檔案，或貼上 Base64／Hex 資料。", "查看摘要與匯入清單，將高風險引用列為待確認的線索。", "需要細節時展開反組譯清單，對照 offset 追查 REDUCE 呼叫。"],
    useCases: ["檢查來源不明的 Pickle 檔案中的 opcode 與引用。", "分析 CTF 中的 pickle 反序列化題目。", "記錄可疑引用，供隔離環境中的進一步分析。"],
  } },
{
  "slug": "countdown-timer",
  "name": "全螢幕倒計時",
  "englishName": "Fullscreen Countdown Timer",
  "description": "設定考試或活動的剩餘時間，以全螢幕大字顯示。",
  "category": "日常工具",
  "icon": "T",
  "tags": [
    "倒計時",
    "倒數",
    "考試",
    "計時器",
    "timer",
    "countdown",
    "exam",
    "fullscreen",
    "pomodoro",
    "番茄鐘"
  ],
  "guide": {
    "intro": "可設定時長或今天的結束時間。預設靜音，提示音需另行開啟；使用時請保持裝置與螢幕開啟。",
    "steps": [
      "輸入考試標題，選擇分鐘、秒數或今天的結束時間。",
      "按開始，再切換全螢幕；暫停後可繼續，重設後可更改時長。",
      "時間到會顯示停筆提示。保持裝置與螢幕開啟，避免休眠延遲聲音提醒。"
    ],
    "useCases": [
      "教室考試與模擬測驗的投影倒計時。",
      "讀書、番茄鐘、休息與工作時段計時。",
      "演講、簡報與會議發言時間控制。"
    ]
  }
},

{
  "slug": "stopwatch",
  "name": "線上碼錶",
  "englishName": "Online Stopwatch",
  "description": "記錄累計時間與分段成績，支援全螢幕顯示。",
  "category": "日常工具",
  "icon": "SW",
  "tags": [
    "碼錶",
    "計時",
    "記圈",
    "stopwatch",
    "lap",
    "split",
    "timer"
  ],
  "guide": {
    "intro": "開始後可暫停、繼續或記圈，最多保留 100 筆。需要保留紀錄時，請在重新整理前複製結果。",
    "steps": [
      "按開始啟動碼錶，可隨時暫停並繼續累計。",
      "每完成一段按記圈，右側會列出累計與單段時間。",
      "需要投影時切換全螢幕，結束後可複製記圈資料，或重設重新開始。"
    ],
    "useCases": [
      "記錄簡報排練與口說測驗各段時間。",
      "比較解題、練習與工作步驟所需時間。",
      "為課堂競賽與活動計時。"
    ]
  }
},

{
  "slug": "random-picker",
  "name": "隨機抽籤與分組",
  "englishName": "Random Picker & Team Generator",
  "description": "從名單抽籤，或隨機分成指定組數。",
  "category": "日常工具",
  "icon": "?",
  "tags": [
    "抽籤",
    "分組",
    "抽人",
    "點名",
    "random",
    "picker",
    "teams",
    "classroom"
  ],
  "guide": {
    "intro": "一行輸入一個名稱。同名項目會視為同一筆，請用座號或其他標記區分；分組後各組人數最多差一人。",
    "steps": [
      "每行貼上一個名稱；同名者加上座號或其他可辨識文字。",
      "選擇抽籤數量，或切換分組模式設定組數。",
      "按下操作按鈕，查看並複製結果；重設抽籤可讓所有人重新參加。"
    ],
    "useCases": [
      "課堂點名、上台順序與活動抽籤。",
      "將班級或工作坊成員隨機平均分組。",
      "從午餐、聚會地點或練習題中隨機選擇。"
    ]
  }
},

{
  "slug": "dice-roller",
  "name": "骰子與擲硬幣",
  "englishName": "Dice Roller & Coin Flip",
  "description": "擲骰子或硬幣，查看總和與最近十次結果。",
  "category": "日常工具",
  "icon": "D6",
  "tags": [
    "骰子",
    "擲硬幣",
    "dice",
    "coin",
    "d20",
    "random",
    "game"
  ],
  "guide": {
    "intro": "選擇骰子種類與數量，也可改成擲硬幣。每次結果獨立產生，之前的結果不會影響下一次。",
    "steps": [
      "選擇骰子面數或硬幣，並設定數量 1–20。",
      "按擲骰子或擲硬幣，查看每顆結果及合計。",
      "最近十次結果會保留在側欄，重新整理頁面後清除。"
    ],
    "useCases": [
      "桌遊、TRPG 與課堂機率活動。",
      "用擲硬幣決定輪流順序。",
      "觀察多次隨機試驗的結果。"
    ]
  }
},
  {"slug": "md5-generator", "name": "MD5 產生器", "englishName": "MD5 Hash Generator", "description": "計算文字或檔案的 MD5，邊打字邊更新結果。", "category": "編碼與雜湊", "icon": "M5", "tags": ["md5", "hash", "checksum", "雜湊"], "status": "new", "guide": {"intro": "MD5 已經不安全，不能拿來存密碼或做數位簽章；但核對檔案下載、比對舊系統資料或解 CTF 時還是很常見。這裡同時支援文字與檔案。", "steps": ["在輸入框輸入文字，MD5 會即時算出來。", "要算檔案的 MD5，把檔案拖進下方區塊。", "複製結果，和官方公布的值或題目給的雜湊比對。"], "useCases": ["核對下載檔案和官方公布的 MD5 是否一致。", "比對舊系統或資料庫裡的 MD5 欄位。", "CTF 題目中計算或比對 MD5。"]}},
  {"slug": "sha256-generator", "name": "SHA-256 產生器", "englishName": "SHA-256 Hash Generator", "description": "計算文字或檔案的 SHA-256，用來核對下載檔案與資料完整性。", "category": "編碼與雜湊", "icon": "256", "tags": ["sha256", "sha-256", "hash", "checksum", "雜湊"], "status": "new", "guide": {"intro": "SHA-256 是目前最常用的雜湊演算法，軟體下載頁、Git、憑證與區塊鏈都看得到它。文字會先轉成 UTF-8 再計算，檔案則直接讀取原始位元組。", "steps": ["輸入文字，SHA-256 會即時更新。", "需要核對檔案時，把檔案拖進下方區塊。", "把結果和官方公布的值逐字比對，一個字元不同就代表檔案不一樣。"], "useCases": ["核對軟體安裝檔是否被竄改。", "比對兩份檔案或兩段文字是否完全相同。", "產生資料的指紋，記錄在報告或鑑識紀錄中。"]}},
  {"slug": "base32-codec", "name": "Base32 編解碼", "englishName": "Base32 Encoder & Decoder", "description": "把文字轉成 Base32，或把 Base32 還原成文字。", "category": "編碼與雜湊", "icon": "32", "tags": ["base32", "encode", "decode", "totp", "編碼"], "status": "new", "guide": {"intro": "Base32 只用 A–Z 和 2–7，結尾常補上 =。兩步驟驗證（TOTP）的金鑰、部分 DNS 外洩資料和 CTF 題目都很常見。解出來不是文字時，會改用 Hex 顯示原始位元組。", "steps": ["貼上文字或 Base32 字串。", "按編碼或解碼。", "檢查結果；如果還是一串編碼，可以交給多層編碼解碼器。"], "useCases": ["查看 TOTP 金鑰對應的原始位元組。", "解開 DNS 子網域裡的 Base32 外洩資料。", "CTF 題目中還原 Base32 字串。"]}},
  {"slug": "base58-codec", "name": "Base58 編解碼", "englishName": "Base58 Encoder & Decoder", "description": "使用 Bitcoin 字元表編碼或解碼 Base58。", "category": "編碼與雜湊", "icon": "58", "tags": ["base58", "bitcoin", "encode", "decode", "編碼"], "status": "new", "guide": {"intro": "Base58 去掉了容易看錯的 0、O、I、l，常用在比特幣位址、IPFS 與部分短網址。這裡使用 Bitcoin 字元表，不含 Base58Check 的校驗碼驗證。", "steps": ["貼上文字或 Base58 字串。", "按編碼或解碼。", "解出來若不是文字，工具會以 Hex 顯示，方便再交給其他工具。"], "useCases": ["查看 Base58 字串背後的原始資料。", "CTF 題目中還原 Base58 編碼。", "產生不含易混淆字元的識別碼。"]}},
  {"slug": "hex-codec", "name": "文字轉 Hex", "englishName": "Text to Hex Converter", "description": "把文字轉成十六進位，或把 Hex 還原成 UTF-8 文字。", "category": "編碼與雜湊", "icon": "0x", "tags": ["hex", "hexadecimal", "十六進位", "encode", "decode"], "status": "new", "guide": {"intro": "每個位元組會變成兩個 Hex 字元，中文在 UTF-8 中佔 3 個位元組。解碼時可以混用空白、冒號、逗號或 0x 前綴，工具會自動清掉。", "steps": ["貼上文字或 Hex，例如 66 6c 61 67。", "按編碼或解碼。", "複製結果；解碼失敗時，先確認 Hex 長度是偶數。"], "useCases": ["把封包或記憶體裡的 Hex 還原成文字。", "準備要寫進程式或 payload 的位元組。", "CTF 題目中還原 Hex 字串。"]}},
  {"slug": "binary-text-converter", "name": "文字轉二進位", "englishName": "Text to Binary Converter", "description": "把文字轉成 8 位元一組的二進位，或把 0 和 1 還原成文字。", "category": "編碼與雜湊", "icon": "01", "tags": ["binary", "二進位", "bits", "ascii", "decode"], "status": "new", "guide": {"intro": "每個位元組寫成 8 個 0 或 1。解碼時空白可有可無，但總長度必須是 8 的倍數，少了前導 0 就會整段錯位。", "steps": ["貼上文字，或貼上 01100110 這類二進位字串。", "按編碼或解碼。", "解碼失敗時，檢查是否少打了前導 0。"], "useCases": ["CTF 題目中把一長串 0 和 1 還原成 flag。", "教學示範字元在電腦裡如何儲存。", "檢查位元層級的資料內容。"]}},
  {"slug": "html-entity-codec", "name": "HTML 實體編解碼", "englishName": "HTML Entity Encoder & Decoder", "description": "把 < > & 等字元轉成 HTML 實體，或把實體還原成文字。", "category": "編碼與雜湊", "icon": "&;", "tags": ["html entity", "escape", "xss", "&lt;", "編碼"], "status": "new", "guide": {"intro": "編碼會轉換 <、>、&、\" 和 ' 五個特殊字元，也可以選擇把中文等非 ASCII 字元轉成 &#數字;。解碼支援 &lt;、&#36039;、&#x8CC7; 等寫法。結果只以純文字顯示，不會執行。", "steps": ["貼上要轉換的文字或 HTML 實體。", "按編碼或解碼；需要時勾選非 ASCII 也轉換。", "複製結果，貼回程式碼或報告中。"], "useCases": ["在網頁中安全顯示使用者輸入或程式碼範例。", "還原 XSS 酬載中被編碼的字元。", "閱讀被轉義的 HTML 原始碼。"]}},
  {"slug": "rot13", "name": "ROT13 轉換器", "englishName": "ROT13 Converter", "description": "把英文字母位移 13 位，同一個動作就能加密也能解密。", "category": "CTF 工具", "icon": "13", "tags": ["rot13", "caesar", "cipher", "ctf"], "status": "new", "guide": {"intro": "ROT13 是位移 13 的凱薩密碼。英文字母剛好 26 個，所以轉兩次就回到原文。數字、標點和中文都不會變；需要其他位移量時，請改用 Caesar 暴力枚舉。", "steps": ["貼上英文文字或密文。", "按轉換 ROT13。", "看結果是否通順；不通順就試試 Caesar 暴力枚舉。"], "useCases": ["CTF 題目裡把 synt{...} 還原成 flag{...}。", "論壇上隱藏劇透或謎題答案。", "教學示範最簡單的代換密碼。"]}},
  {"slug": "spf-record-analyzer", "name": "SPF 記錄分析器", "englishName": "SPF Record Analyzer", "description": "逐項解釋 SPF 記錄，計算 DNS 查詢次數並找出危險設定。", "category": "威脅分析", "icon": "SPF", "tags": ["spf", "email", "dns", "phishing", "郵件安全"], "status": "new", "guide": {"intro": "SPF 決定哪些伺服器可以用你的網域寄信。貼上 TXT 記錄後，工具會解釋每個機制、計算查詢次數（上限 10 次），並標出 +all、ptr 等問題。這裡不會查詢 DNS，include 裡面的記錄需要另外查。", "steps": ["用 dig TXT example.com 取得以 v=spf1 開頭的記錄。", "貼上記錄並按分析 SPF。", "依警示調整記錄，修改後再貼一次確認。"], "useCases": ["設定公司網域的寄信來源。", "調查釣魚郵件時判斷寄件網域的保護程度。", "排查 SPF PermError 或查詢次數過多的問題。"]}},
  {"slug": "dmarc-record-analyzer", "name": "DMARC 記錄分析器", "englishName": "DMARC Record Analyzer", "description": "解釋 DMARC 政策、報告與對齊設定，找出還沒擋住偽冒郵件的地方。", "category": "威脅分析", "icon": "DM", "tags": ["dmarc", "email", "dns", "phishing", "郵件安全"], "status": "new", "guide": {"intro": "DMARC 告訴收件端：SPF 和 DKIM 驗證失敗時要怎麼處理，報告要寄到哪裡。工具會逐項說明標籤，並提醒 p=none、pct 未滿 100、沒有 rua 等常見問題。", "steps": ["用 dig TXT _dmarc.example.com 取得記錄。", "貼上記錄並按分析 DMARC。", "依建議逐步把政策從 none 調整到 quarantine 或 reject。"], "useCases": ["導入 DMARC 時規劃政策與報告。", "檢查網域是否能有效阻擋偽冒寄件者。", "調查釣魚郵件時了解寄件網域的設定。"]}},
  {"slug": "json-formatter", "name": "JSON 格式化", "englishName": "JSON Formatter & Validator", "description": "排版、壓縮與驗證 JSON，格式錯誤時指出出錯的行與字元。", "category": "開發者工具", "icon": "{}", "tags": ["json", "formatter", "validator", "api", "minify"], "status": "new", "guide": {"intro": "把擠成一行的 API 回應或設定檔貼進來，就能排成好讀的格式；也可以反過來壓成一行，或依字母排序欄位方便比對。內容只在瀏覽器裡解析，不會執行，也不會上傳。", "steps": ["貼上 JSON。", "按格式化或壓縮成一行，需要時調整縮排與排序。", "有錯誤時依提示的行號修正，例如多餘的逗號或缺少的引號。"], "useCases": ["閱讀 API 回應、日誌或設定檔。", "找出 JSON 格式錯誤的位置。", "排序欄位後比對兩份 JSON 的差異。"]}},
  {"slug": "regex-tester", "name": "Regex 正規表達式測試", "englishName": "Regex Tester", "description": "即時測試 JavaScript 正規表達式，標示每筆符合內容與擷取群組。", "category": "開發者工具", "icon": ".*", "tags": ["regex", "regular expression", "正規表達式", "pattern", "javascript"], "status": "new", "guide": {"intro": "輸入 Pattern 和 Flags，測試文字中符合的部分會立刻標出來，下方列出每筆的位置與群組。比對在獨立的 Worker 執行，超過 1 秒會自動停止，避免災難性回溯（ReDoS）讓頁面當掉。", "steps": ["輸入 Pattern，例如 flag\\{([^}]+)\\}。", "設定 Flags（g 全部、i 不分大小寫、m 多行），貼上測試文字。", "查看標示與群組結果，調整到只符合你要的內容。"], "useCases": ["撰寫日誌搜尋、WAF 或偵測規則前先測試。", "從大量文字中擷取 flag、Email 或 IP。", "檢查 Pattern 是否有 ReDoS 風險。"]}},
  {"slug": "uuid-generator", "name": "UUID 產生器", "englishName": "UUID Generator", "description": "產生 UUID v4 或依時間排序的 v7，也能解析 UUID 的版本與時間。", "category": "開發者工具", "icon": "ID", "tags": ["uuid", "guid", "uuid v4", "uuid v7", "random"], "status": "new", "guide": {"intro": "v4 完全隨機，最通用；v7 開頭是建立時間，排序後就是時間順序，適合當資料庫主鍵。右側可以貼上任何 UUID，查看版本、variant，以及 v1、v7 內含的時間。", "steps": ["選擇版本與數量，按產生 UUID。", "視需要切換大寫或拿掉連字號，再複製結果。", "要分析現有的 UUID 時，貼到右側欄位。"], "useCases": ["產生測試資料或資料庫主鍵。", "從日誌中的 UUID v1、v7 推算建立時間。", "確認系統產生的 UUID 版本是否符合預期。"]}},
  {"slug": "bitcoin-address-validator", "name": "比特幣地址驗證", "englishName": "Bitcoin Address Validator", "description": "檢查比特幣地址的格式與校驗碼，分辨 1、3、bc1q、bc1p 等地址類型。", "category": "編碼與雜湊", "icon": "BTC", "tags": ["bitcoin", "比特幣", "address", "bech32", "base58"], "status": "new", "guide": {"intro": "轉帳前貼上地址，就能確認它是不是有效的比特幣地址、屬於哪一種類型、是主網還是測試網。比特幣地址內建校驗碼，打錯一個字通常會被抓出來。這裡只需要地址，不會、也絕對不該輸入助記詞或私鑰。", "steps": ["貼上一個或多個比特幣地址，一行一個。", "按驗證地址，查看類型、網路與校驗碼結果。", "轉帳前再和對方用其他管道核對地址的開頭與結尾。"], "useCases": ["轉帳前確認地址沒有打錯或被竄改。", "分辨 Legacy、SegWit 與 Taproot 地址。", "學習 Base58Check 與 Bech32 的編碼方式。"]}},
  {"slug": "bitcoin-hash-calculator", "name": "比特幣雜湊計算器", "englishName": "Bitcoin Hash Calculator", "description": "計算 SHA-256、雙重 SHA-256、RIPEMD-160 與 HASH160，看懂比特幣底層的雜湊。", "category": "編碼與雜湊", "icon": "H160", "tags": ["bitcoin", "比特幣", "sha256", "ripemd160", "hash160"], "status": "new", "guide": {"intro": "比特幣大量使用兩種雜湊組合：區塊與交易 ID 用雙重 SHA-256，地址則用 HASH160（先 SHA-256 再 RIPEMD-160）。可以輸入文字，或切換成 Hex 輸入公鑰、交易資料等位元組。", "steps": ["輸入文字，或勾選 Hex 後貼上位元組資料。", "四種雜湊會即時算出來。", "複製需要的結果，和區塊瀏覽器或教材上的數值比對。"], "useCases": ["學習公鑰如何變成比特幣地址。", "驗證交易或區塊資料的雜湊。", "CTF 或密碼學作業中計算 RIPEMD-160。"]}},
];

export function findTool(slug: string) {
  return toolCatalog.find((tool) => tool.slug === slug);
}

export function relatedTools(tool: ToolDefinition, limit = 6) {
  const sameCategory = toolCatalog.filter((item) => item.category === tool.category && item.slug !== tool.slug);
  const sharedTags = toolCatalog
    .filter((item) => item.category !== tool.category && item.tags.some((tag) => tool.tags.includes(tag)));
  return [...sameCategory, ...sharedTags].slice(0, limit);
}
