// Cryptography and Bitcoin guides. Algorithm status follows NIST SP 800-131A/800-57, RFC 8996 and
// the BIPs cited in each table; keep claims to what those sources state.
import type { Guide } from "./guides.ts";

const date = "2026-12-04";

export const cryptoCheatsheets: Guide[] = [
  {
    slug: "crypto-algorithms-cheatsheet",
    series: "cheatsheets",
    icon: "🔐",
    published: date,
    updated: date,
    tools: ["hash-generator", "symmetric-cipher", "hmac-generator", "password-generator", "hash-identifier"],
    zh: {
      title: "密碼學演算法安全等級速查表：哪些還能用、哪些該淘汰",
      description: "雜湊、密碼儲存、對稱加密、加密模式、公鑰演算法、後量子密碼與 TLS 版本的安全狀態速查，附選用建議。",
      lead: "寫程式、做資安稽核或解 CTF 時，常會看到一堆演算法名稱：MD5、SHA-1、3DES、RSA-1024……到底哪些還能用？這張表依用途整理常見演算法目前的安全狀態，判斷依據是 NIST 與 IETF 的公開建議。",
      sections: [
        {
          heading: "雜湊與密碼儲存",
          body: ["「雜湊」和「存密碼」是兩件事。存密碼要用刻意設計得很慢、還會加鹽的演算法，一般雜湊算得太快，容易被暴力破解。"],
          table: {
            head: ["演算法", "狀態", "說明"],
            rows: [
              ["MD5", "不要用", "2004 年起已能製造碰撞；只適合非安全用途的檔案校驗"],
              ["SHA-1", "不要用", "2017 年公開實際碰撞（SHAttered），簽章與憑證已停用"],
              ["SHA-256、SHA-384、SHA-512", "推薦", "SHA-2 家族，目前最普遍"],
              ["SHA-3、BLAKE2、BLAKE3", "推薦", "設計不同的現代雜湊"],
              ["直接用 SHA-256 存密碼", "不要用", "太快，GPU 每秒可試數十億次"],
              ["Argon2id", "推薦", "OWASP 首選的密碼雜湊"],
              ["scrypt、bcrypt", "可用", "bcrypt 只處理前 72 個位元組"],
              ["PBKDF2", "可用", "需要高迭代次數；FIPS 環境常用"],
            ],
          },
        },
        {
          heading: "對稱加密與加密模式",
          body: ["演算法本身安全還不夠，模式和 IV／nonce 的用法同樣重要。"],
          table: {
            head: ["演算法或模式", "狀態", "說明"],
            rows: [
              ["DES", "不要用", "金鑰只有 56 位元，可暴力破解"],
              ["3DES（TDEA）", "不要用", "NIST 自 2024 年起不允許用於加密"],
              ["RC4", "不要用", "輸出有統計偏差，TLS 已禁止"],
              ["AES-128、AES-256", "推薦", "目前標準"],
              ["ChaCha20-Poly1305", "推薦", "沒有 AES 硬體加速的裝置上很快"],
              ["ECB 模式", "不要用", "相同明文區塊產生相同密文，會洩漏圖案"],
              ["CBC 模式", "有條件可用", "需要隨機 IV 加上 MAC，否則可能有 padding oracle"],
              ["CTR 模式", "有條件可用", "nonce 不能重複，且本身沒有完整性保護"],
              ["GCM 模式", "推薦", "同時加密與驗證；nonce 重複會嚴重破壞安全性"],
            ],
          },
        },
        {
          heading: "公鑰密碼學與後量子密碼",
          body: ["量子電腦成熟後，RSA 與橢圓曲線都可能被破解，所以 NIST 在 2024 年發布了第一批後量子密碼標準。"],
          table: {
            head: ["演算法", "狀態", "說明"],
            rows: [
              ["RSA-1024", "不要用", "安全強度不足"],
              ["RSA-2048", "可用", "約 112 位元安全強度，NIST 允許使用到 2030 年"],
              ["RSA-3072 以上", "推薦", "需要長期保護時使用"],
              ["ECDSA P-256、Ed25519", "推薦", "金鑰短、速度快"],
              ["X25519、ECDH P-256", "推薦", "金鑰交換"],
              ["ML-KEM（FIPS 203）", "新標準", "後量子金鑰封裝，原名 CRYSTALS-Kyber"],
              ["ML-DSA（FIPS 204）", "新標準", "後量子數位簽章，原名 CRYSTALS-Dilithium"],
              ["SLH-DSA（FIPS 205）", "新標準", "以雜湊為基礎的後量子簽章，原名 SPHINCS+"],
            ],
          },
        },
        {
          heading: "TLS 協定版本",
          body: ["網站與 API 的 TLS 設定是稽核最常檢查的項目之一。"],
          table: {
            head: ["版本", "狀態", "說明"],
            rows: [
              ["SSL 2.0、SSL 3.0", "不要用", "已有多種實際攻擊"],
              ["TLS 1.0、TLS 1.1", "不要用", "RFC 8996 已正式淘汰"],
              ["TLS 1.2", "可用", "搭配 AEAD 加密套件（例如 AES-GCM）"],
              ["TLS 1.3", "推薦", "移除舊演算法，握手更快"],
            ],
          },
        },
        {
          heading: "選用的簡單原則",
          body: ["不確定時，照著下面的順序選，通常不會出錯。"],
          list: [
            "不要自己設計加密演算法或協定，使用成熟的函式庫（例如 libsodium、各語言的標準函式庫）",
            "加密優先選 AES-GCM 或 ChaCha20-Poly1305，不要只加密不驗證",
            "存密碼用 Argon2id，舊系統至少用 bcrypt",
            "金鑰與 nonce 一律用安全的亂數產生器產生",
          ],
          tools: ["symmetric-cipher", "hash-generator", "hmac-generator", "password-generator"],
        },
      ],
      faq: [
        { question: "MD5 完全不能用了嗎？", answer: "在需要防竄改的場合（簽章、憑證、密碼）不能用。單純檢查下載是否損壞仍可接受，但最好改用 SHA-256。" },
        { question: "RSA-2048 現在需要馬上換掉嗎？", answer: "目前仍可使用。需要保護超過 2030 年的資料，或要因應「先收集、日後解密」的量子威脅時，應開始規劃 RSA-3072 或後量子演算法。" },
      ],
    },
    en: {
      title: "Cryptographic Algorithm Status Cheat Sheet: What Is Still Safe",
      description: "The status of hashes, password storage, symmetric ciphers, modes, public-key algorithms, post-quantum standards and TLS versions, with guidance on choosing.",
      lead: "Code reviews, audits and CTFs are full of algorithm names: MD5, SHA-1, 3DES, RSA-1024. Which are still safe? This table groups common algorithms by purpose with their current status, based on public NIST and IETF guidance.",
      sections: [
        {
          heading: "Hashing and password storage",
          body: ["Hashing and storing passwords are different jobs. Passwords need deliberately slow, salted algorithms; general-purpose hashes are fast enough to brute-force."],
          table: {
            head: ["Algorithm", "Status", "Notes"],
            rows: [
              ["MD5", "Do not use", "Collisions since 2004; only for non-security checksums"],
              ["SHA-1", "Do not use", "Practical collision published in 2017 (SHAttered); retired from signatures and certificates"],
              ["SHA-256, SHA-384, SHA-512", "Recommended", "The SHA-2 family, the most common choice"],
              ["SHA-3, BLAKE2, BLAKE3", "Recommended", "Modern hashes with different designs"],
              ["Plain SHA-256 for passwords", "Do not use", "Too fast; GPUs try billions per second"],
              ["Argon2id", "Recommended", "OWASP's first choice for password hashing"],
              ["scrypt, bcrypt", "Acceptable", "bcrypt only uses the first 72 bytes"],
              ["PBKDF2", "Acceptable", "Needs a high iteration count; common in FIPS environments"],
            ],
          },
        },
        {
          heading: "Symmetric ciphers and modes",
          body: ["A secure cipher is not enough; the mode and the use of IVs or nonces matter just as much."],
          table: {
            head: ["Algorithm or mode", "Status", "Notes"],
            rows: [
              ["DES", "Do not use", "A 56-bit key can be brute-forced"],
              ["3DES (TDEA)", "Do not use", "NIST disallows it for encryption from 2024"],
              ["RC4", "Do not use", "Biased output; prohibited in TLS"],
              ["AES-128, AES-256", "Recommended", "The current standard"],
              ["ChaCha20-Poly1305", "Recommended", "Fast on devices without AES hardware"],
              ["ECB mode", "Do not use", "Identical plaintext blocks give identical ciphertext, leaking patterns"],
              ["CBC mode", "Conditional", "Needs a random IV plus a MAC, or padding oracles may follow"],
              ["CTR mode", "Conditional", "Nonces must never repeat, and it provides no integrity"],
              ["GCM mode", "Recommended", "Encrypts and authenticates; a repeated nonce is catastrophic"],
            ],
          },
        },
        {
          heading: "Public-key and post-quantum cryptography",
          body: ["A mature quantum computer could break RSA and elliptic curves, so NIST published its first post-quantum standards in 2024."],
          table: {
            head: ["Algorithm", "Status", "Notes"],
            rows: [
              ["RSA-1024", "Do not use", "Insufficient strength"],
              ["RSA-2048", "Acceptable", "About 112-bit strength; NIST allows it through 2030"],
              ["RSA-3072 and above", "Recommended", "For long-term protection"],
              ["ECDSA P-256, Ed25519", "Recommended", "Short keys and fast operations"],
              ["X25519, ECDH P-256", "Recommended", "Key exchange"],
              ["ML-KEM (FIPS 203)", "New standard", "Post-quantum key encapsulation, formerly CRYSTALS-Kyber"],
              ["ML-DSA (FIPS 204)", "New standard", "Post-quantum signatures, formerly CRYSTALS-Dilithium"],
              ["SLH-DSA (FIPS 205)", "New standard", "Hash-based post-quantum signatures, formerly SPHINCS+"],
            ],
          },
        },
        {
          heading: "TLS versions",
          body: ["TLS configuration for sites and APIs is one of the most common audit checks."],
          table: {
            head: ["Version", "Status", "Notes"],
            rows: [
              ["SSL 2.0, SSL 3.0", "Do not use", "Several practical attacks"],
              ["TLS 1.0, TLS 1.1", "Do not use", "Formally deprecated by RFC 8996"],
              ["TLS 1.2", "Acceptable", "With AEAD cipher suites such as AES-GCM"],
              ["TLS 1.3", "Recommended", "Removes legacy algorithms and has a faster handshake"],
            ],
          },
        },
        {
          heading: "Simple rules for choosing",
          body: ["When unsure, follow this order and you will rarely go wrong."],
          list: [
            "Never design your own cipher or protocol; use mature libraries such as libsodium or your language's standard library",
            "Prefer AES-GCM or ChaCha20-Poly1305 for encryption; never encrypt without authentication",
            "Store passwords with Argon2id, or at least bcrypt on legacy systems",
            "Generate keys and nonces with a cryptographically secure random number generator",
          ],
          tools: ["symmetric-cipher", "hash-generator", "hmac-generator", "password-generator"],
        },
      ],
      faq: [
        { question: "Is MD5 completely unusable?", answer: "Not where tampering matters: signatures, certificates or passwords. Detecting accidental download corruption is still acceptable, though SHA-256 is better." },
        { question: "Do I need to replace RSA-2048 right away?", answer: "It is still acceptable. Start planning RSA-3072 or post-quantum algorithms for data that must stay protected beyond 2030, or to counter “harvest now, decrypt later” quantum threats." },
      ],
    },
  },
  {
    slug: "bitcoin-address-formats",
    series: "cheatsheets",
    icon: "₿",
    published: date,
    updated: date,
    tools: ["bitcoin-address-validator", "bitcoin-hash-calculator", "base58-codec", "base32-codec"],
    zh: {
      title: "比特幣地址格式速查表：1、3、bc1q、bc1p 差在哪",
      description: "比特幣 P2PKH、P2SH、P2WPKH、P2WSH、Taproot 地址的開頭、編碼、長度與測試網格式，以及容易混淆的其他幣種地址。",
      lead: "同樣是比特幣地址，有的以 1 開頭、有的以 bc1 開頭，長度也不一樣。看懂開頭就能知道地址類型、是不是測試網，甚至能發現「這根本不是比特幣地址」。轉帳前花幾秒確認，可以避免把錢送到回不來的地方。",
      sections: [
        {
          heading: "主網地址",
          body: ["長度是常見的字元數；Legacy 地址的長度會因開頭的零位元組而略有變化。"],
          table: {
            head: ["開頭", "類型", "編碼", "長度", "說明"],
            rows: [
              ["`1`", "P2PKH（Legacy）", "Base58Check，版本 `0x00`", "26–34", "最早的格式，手續費最高"],
              ["`3`", "P2SH", "Base58Check，版本 `0x05`", "34", "多重簽章，或包裝過的 SegWit"],
              ["`bc1q`", "P2WPKH（原生 SegWit）", "Bech32（BIP 173）", "42", "目前最常見，手續費較低"],
              ["`bc1q`", "P2WSH", "Bech32（BIP 173）", "62", "SegWit 腳本，常用於多重簽章"],
              ["`bc1p`", "P2TR（Taproot）", "Bech32m（BIP 350）", "62", "2021 年啟用，使用 Schnorr 簽章"],
            ],
          },
        },
        {
          heading: "測試網與開發用地址",
          body: ["測試網的比特幣沒有價值；有人要你用真錢「買」測試幣，就是詐騙。"],
          table: {
            head: ["開頭", "網路", "類型"],
            rows: [
              ["`m` 或 `n`", "測試網", "P2PKH"],
              ["`2`", "測試網", "P2SH"],
              ["`tb1q`、`tb1p`", "測試網", "SegWit、Taproot"],
              ["`bcrt1`", "Regtest（本機測試鏈）", "SegWit、Taproot"],
            ],
          },
        },
        {
          heading: "容易混淆的其他幣種",
          body: ["跨鏈轉錯通常無法自動退回。看到下面這些開頭，就不是比特幣地址。"],
          table: {
            head: ["開頭", "幣種"],
            rows: [
              ["`0x` 加 40 個 Hex 字元", "以太坊與 EVM 相容鏈（BNB Chain、Polygon 等）"],
              ["`L`、`M`、`ltc1`", "萊特幣（Litecoin）"],
              ["`D`", "狗狗幣（Dogecoin）"],
              ["`bitcoincash:q`", "比特幣現金（Bitcoin Cash）的 CashAddr"],
              ["`T`", "波場（TRON），USDT 常見的轉帳鏈之一"],
            ],
          },
        },
        {
          heading: "地址裡藏的校驗碼",
          body: [
            "Base58Check 地址解碼後是 25 個位元組：1 個版本位元組、20 個位元組的 HASH160，加上 4 個位元組的校驗碼（前 21 個位元組做兩次 SHA-256 後的前 4 個位元組）。Bech32 地址則在最後 6 個字元放校驗碼，還能偵測大部分打錯的字元。",
            "所以單純打錯字通常會被錢包擋下。真正危險的是「完全換成另一個有效地址」，例如剪貼簿被惡意程式竄改，校驗碼對這種攻擊沒有幫助。",
          ],
          tools: ["bitcoin-address-validator", "bitcoin-hash-calculator"],
        },
      ],
      faq: [
        { question: "bc1q 和 bc1p 可以互相轉帳嗎？", answer: "可以。它們都是比特幣主網地址，只是腳本類型不同；只要錢包支援就能互轉。" },
        { question: "地址大小寫有差嗎？", answer: "Base58 地址區分大小寫，改一個字母大小寫就是不同的地址。Bech32 地址不分大小寫，但不能大小寫混用。" },
      ],
    },
    en: {
      title: "Bitcoin Address Format Cheat Sheet: 1, 3, bc1q and bc1p Explained",
      description: "Prefixes, encodings, lengths and testnet forms of P2PKH, P2SH, P2WPKH, P2WSH and Taproot addresses, plus look-alike addresses from other coins.",
      lead: "Some Bitcoin addresses start with 1, others with bc1, and their lengths differ. The prefix tells you the type, whether it is testnet, and sometimes that it is not a Bitcoin address at all. A few seconds of checking can save funds that would otherwise be unrecoverable.",
      sections: [
        {
          heading: "Mainnet addresses",
          body: ["Lengths are typical character counts; legacy addresses vary slightly with leading zero bytes."],
          table: {
            head: ["Prefix", "Type", "Encoding", "Length", "Notes"],
            rows: [
              ["`1`", "P2PKH (Legacy)", "Base58Check, version `0x00`", "26–34", "The original format, with the highest fees"],
              ["`3`", "P2SH", "Base58Check, version `0x05`", "34", "Multisig or wrapped SegWit"],
              ["`bc1q`", "P2WPKH (native SegWit)", "Bech32 (BIP 173)", "42", "The most common today, with lower fees"],
              ["`bc1q`", "P2WSH", "Bech32 (BIP 173)", "62", "SegWit scripts, often multisig"],
              ["`bc1p`", "P2TR (Taproot)", "Bech32m (BIP 350)", "62", "Activated in 2021, uses Schnorr signatures"],
            ],
          },
        },
        {
          heading: "Testnet and development addresses",
          body: ["Testnet coins have no value. Anyone asking you to pay real money for them is scamming you."],
          table: {
            head: ["Prefix", "Network", "Type"],
            rows: [
              ["`m` or `n`", "Testnet", "P2PKH"],
              ["`2`", "Testnet", "P2SH"],
              ["`tb1q`, `tb1p`", "Testnet", "SegWit, Taproot"],
              ["`bcrt1`", "Regtest (local test chain)", "SegWit, Taproot"],
            ],
          },
        },
        {
          heading: "Look-alike addresses from other coins",
          body: ["Cross-chain mistakes usually cannot be reversed automatically. These prefixes are not Bitcoin."],
          table: {
            head: ["Prefix", "Coin"],
            rows: [
              ["`0x` plus 40 hex characters", "Ethereum and EVM chains (BNB Chain, Polygon and others)"],
              ["`L`, `M`, `ltc1`", "Litecoin"],
              ["`D`", "Dogecoin"],
              ["`bitcoincash:q`", "Bitcoin Cash CashAddr"],
              ["`T`", "TRON, one of the common chains for USDT"],
            ],
          },
        },
        {
          heading: "The checksum inside an address",
          body: [
            "A Base58Check address decodes to 25 bytes: one version byte, a 20-byte HASH160 and a 4-byte checksum (the first four bytes of a double SHA-256 of the first 21 bytes). Bech32 addresses keep a checksum in their last six characters, which also detects most typos.",
            "So a simple typo is usually rejected by your wallet. The real danger is a complete swap for another valid address, such as clipboard malware replacing what you copied, and a checksum cannot help with that.",
          ],
          tools: ["bitcoin-address-validator", "bitcoin-hash-calculator"],
        },
      ],
      faq: [
        { question: "Can bc1q and bc1p addresses send to each other?", answer: "Yes. Both are Bitcoin mainnet addresses with different script types; any wallet that supports both can send between them." },
        { question: "Does letter case matter?", answer: "Base58 addresses are case-sensitive: changing one letter's case gives a different address. Bech32 addresses are case-insensitive but must not mix cases." },
      ],
    },
  },
];

export const cryptoTopicGuides: Guide[] = [
  {
    slug: "encoding-hashing-encryption-signatures",
    icon: "🧩",
    published: date,
    updated: date,
    tools: ["base64-codec", "hash-generator", "hmac-generator", "symmetric-cipher", "jwt-decoder", "jwt-signature-verifier"],
    zh: {
      title: "編碼、雜湊、加密、簽章差在哪？一次搞懂密碼學基本觀念",
      description: "用一張表比較編碼、雜湊、HMAC、對稱加密、公鑰加密與數位簽章，附常見誤用與實際例子。",
      lead: "「我把密碼 Base64 加密過了」「資料用 MD5 加密」……這些說法在工作中很常聽到，但其實都不對。編碼、雜湊、加密、簽章是四件不同的事，搞混了就可能做出看似安全、其實一攻就破的系統。",
      sections: [
        {
          heading: "一張表看懂差別",
          body: ["關鍵只有兩個問題：能不能還原？需不需要金鑰？"],
          table: {
            head: ["類型", "能還原嗎", "需要金鑰嗎", "用途", "例子"],
            rows: [
              ["編碼", "可以，任何人都行", "不需要", "讓資料能安全傳輸或顯示", "Base64、URL 編碼、Hex"],
              ["雜湊", "不行", "不需要", "比對內容是否相同、檔案校驗", "SHA-256、SHA-3"],
              ["HMAC", "不行", "需要（雙方共用）", "確認訊息沒被改、來自持有金鑰的人", "HMAC-SHA256、API 簽章"],
              ["對稱加密", "可以，有金鑰才行", "需要（同一把）", "保護資料內容", "AES-GCM、ChaCha20"],
              ["公鑰加密", "可以，有私鑰才行", "公鑰加密、私鑰解密", "交換金鑰、加密給特定的人", "RSA-OAEP、ECDH"],
              ["數位簽章", "不是用來隱藏內容", "私鑰簽、公鑰驗", "證明是誰發出、內容沒被改", "ECDSA、Ed25519、RSA-PSS"],
            ],
          },
        },
        {
          heading: "四個最常見的誤用",
          body: ["這些都在真實系統與 CTF 題目中一再出現。"],
          list: [
            "用 Base64「加密」密碼或 Token：Base64 只是編碼，任何人都能還原",
            "用 SHA-256 直接存密碼：雜湊太快，外洩後很容易被字典攻擊；應改用 Argon2id 或 bcrypt",
            "只加密、不驗證：攻擊者可能修改密文來影響解密結果，請使用 AES-GCM 這類同時驗證的模式",
            "以為 JWT 是加密的：常見的 JWT 只有簽章，Payload 任何人都能讀",
          ],
        },
        {
          heading: "實際例子：登入流程用到了哪些",
          body: [
            "一個常見的網站登入流程，其實同時用到好幾種：瀏覽器和伺服器用 TLS（公鑰交換加上對稱加密）保護連線；伺服器用 Argon2id 雜湊比對密碼；登入成功後發一個簽章過的 JWT；網址參數則用 URL 編碼傳遞。每一種都在解決不同的問題。",
          ],
          tools: ["base64-codec", "hash-generator", "hmac-generator", "jwt-decoder"],
        },
        {
          heading: "自己動手試",
          body: ["分別用下面的工具處理同一段文字，就能直接感受到差別：Base64 一按就還原、雜湊無法還原、HMAC 換金鑰結果就變、AES 沒有金鑰解不開。"],
          tools: ["symmetric-cipher", "jwt-signature-verifier"],
        },
      ],
      faq: [
        { question: "雜湊真的完全不能還原嗎？", answer: "數學上無法直接反推，但短或常見的輸入可以用字典或彩虹表猜出來，這就是存密碼要用慢速雜湊與加鹽的原因。" },
        { question: "簽章和加密可以一起用嗎？", answer: "可以，而且很常見。例如先簽章證明來源，再加密保護內容；TLS 與 PGP 郵件都同時使用兩者。" },
      ],
    },
    en: {
      title: "Encoding, Hashing, Encryption and Signatures: Cryptography Basics Explained",
      description: "Compare encoding, hashing, HMAC, symmetric and public-key encryption and digital signatures in one table, with common misuses and real examples.",
      lead: "“I encrypted the password with Base64.” “The data is MD5-encrypted.” You hear this at work all the time, and it is always wrong. Encoding, hashing, encryption and signing are four different things, and mixing them up produces systems that look secure but fall to the first attack.",
      sections: [
        {
          heading: "The differences in one table",
          body: ["Only two questions matter: can it be reversed, and does it need a key?"],
          table: {
            head: ["Type", "Reversible?", "Needs a key?", "Purpose", "Examples"],
            rows: [
              ["Encoding", "Yes, by anyone", "No", "Transport or display data safely", "Base64, URL encoding, hex"],
              ["Hashing", "No", "No", "Compare contents, check files", "SHA-256, SHA-3"],
              ["HMAC", "No", "Yes (shared)", "Prove a message is unchanged and from a key holder", "HMAC-SHA256, API signatures"],
              ["Symmetric encryption", "Yes, with the key", "Yes (the same key)", "Protect data contents", "AES-GCM, ChaCha20"],
              ["Public-key encryption", "Yes, with the private key", "Encrypt with public, decrypt with private", "Key exchange, encrypting to a recipient", "RSA-OAEP, ECDH"],
              ["Digital signatures", "Not meant to hide content", "Sign with private, verify with public", "Prove who sent it and that it is unchanged", "ECDSA, Ed25519, RSA-PSS"],
            ],
          },
        },
        {
          heading: "The four most common misuses",
          body: ["These appear again and again in real systems and CTF challenges."],
          list: [
            "“Encrypting” passwords or tokens with Base64: it is only encoding, and anyone can reverse it",
            "Storing passwords with plain SHA-256: it is too fast, so leaked hashes fall to wordlists; use Argon2id or bcrypt",
            "Encrypting without authenticating: attackers can modify ciphertext to influence decryption; use an authenticated mode such as AES-GCM",
            "Assuming a JWT is encrypted: most JWTs are only signed, and anyone can read the payload",
          ],
        },
        {
          heading: "A real example: what a login uses",
          body: [
            "A typical web login uses several of these at once: TLS (public-key exchange plus symmetric encryption) protects the connection; the server checks the password against an Argon2id hash; a signed JWT is issued after login; and URL parameters travel URL-encoded. Each solves a different problem.",
          ],
          tools: ["base64-codec", "hash-generator", "hmac-generator", "jwt-decoder"],
        },
        {
          heading: "Try it yourself",
          body: ["Run the same text through these tools to feel the difference: Base64 reverses at a click, a hash cannot be reversed, HMAC changes with the key, and AES will not decrypt without it."],
          tools: ["symmetric-cipher", "jwt-signature-verifier"],
        },
      ],
      faq: [
        { question: "Can a hash really never be reversed?", answer: "There is no mathematical way back, but short or common inputs can be guessed with wordlists or rainbow tables. That is why passwords need slow, salted hashing." },
        { question: "Can signing and encryption be combined?", answer: "Yes, and they often are: sign to prove the source, then encrypt to protect the content. TLS and PGP email both use both." },
      ],
    },
  },
  {
    slug: "bitcoin-cryptography-and-scams",
    icon: "🪙",
    published: date,
    updated: date,
    tools: ["bitcoin-address-validator", "bitcoin-hash-calculator", "url-risk-analyzer", "otp-generator", "hash-generator"],
    zh: {
      title: "比特幣背後的密碼學，與最常見的加密貨幣詐騙",
      description: "從 SHA-256、橢圓曲線簽章到助記詞，看懂比特幣如何運作，並認識假客服、假投資、地址投毒等詐騙手法與防護方式。",
      lead: "比特幣靠密碼學保證「只有持有私鑰的人能動用資金」，這套數學到目前為止都相當可靠。但實際上大部分人損失加密貨幣，不是因為密碼學被破解，而是因為被騙交出了助記詞，或把錢轉到了錯的地址。這篇先講原理，再講怎麼保護自己。",
      sections: [
        {
          heading: "比特幣用到哪些密碼學",
          body: ["比特幣沒有發明新的密碼學，而是把成熟的演算法組合起來。"],
          table: {
            head: ["技術", "用在哪裡"],
            rows: [
              ["雙重 SHA-256", "區塊雜湊、交易 ID、工作量證明（挖礦）、Base58Check 校驗碼"],
              ["橢圓曲線 secp256k1", "私鑰產生公鑰；從公鑰無法反推私鑰"],
              ["ECDSA 簽章", "證明交易由私鑰持有者發出"],
              ["Schnorr 簽章（BIP 340）", "2021 年 Taproot 升級後加入，可把多重簽章壓成一個"],
              ["HASH160", "RIPEMD-160(SHA-256(公鑰))，產生地址的主體"],
              ["BIP 39 助記詞", "12 或 24 個英文單字，代表錢包的全部私鑰"],
            ],
          },
        },
        {
          heading: "挖礦在算什麼",
          body: [
            "礦工不斷調整區塊標頭裡的一個數字（nonce），計算雙重 SHA-256，直到結果小於網路設定的目標值。雜湊無法預測，只能一直試，所以要花大量算力；但驗證只要算一次。網路大約每 2016 個區塊調整一次難度，讓平均出塊時間維持在 10 分鐘左右。",
          ],
        },
        {
          heading: "助記詞就是你的錢",
          body: [
            "錢包 App 只是一個介面，真正的資產由私鑰控制，而助記詞可以還原出所有私鑰。任何人拿到你的助記詞，就能在自己的手機上還原錢包，把幣全部轉走，而且無法追回。",
          ],
          list: [
            "助記詞只寫在紙上或金屬板上離線保存，不要拍照、截圖或存在雲端",
            "正牌的錢包、交易所和客服，永遠不會要你提供助記詞",
            "錢包 App 只從官方網站或官方商店下載，留意名稱相似的假 App",
          ],
        },
        {
          heading: "台灣常見的加密貨幣詐騙",
          body: ["這些手法的共同點是：利用信任或貪心，讓你自己把錢或助記詞交出去。"],
          list: [
            "假投資群組與殺豬盤：在交友軟體或 LINE 群組建立感情，引導你到假交易平台「投資」，帳面獲利很高但永遠領不出來",
            "假客服：自稱交易所或錢包客服，以「帳戶異常」「解凍」為由要求助記詞或轉帳",
            "釣魚網站：仿冒交易所或錢包官網，讓你輸入帳密、2FA 驗證碼或助記詞",
            "地址投毒：用開頭結尾都很像你常用地址的錢包轉小額給你，等你從紀錄複製錯的地址",
            "剪貼簿劫持：惡意程式在你貼上地址時偷偷換成攻擊者的地址",
            "假空投與假活動：要求你「連接錢包並簽名」領獎，實際上是授權對方轉走資產",
          ],
        },
        {
          heading: "保護自己的檢查清單",
          body: ["多做一步檢查，就能擋下大部分詐騙。"],
          list: [
            "轉帳前用其他管道確認地址，並核對開頭與結尾至少各 6 個字元",
            "第一次轉給新地址時，先小額測試",
            "交易所帳號開啟 TOTP 兩步驟驗證，不要只依賴簡訊",
            "金額較大時使用硬體錢包",
            "不點簡訊、私訊裡的連結，直接手動輸入官方網址",
            "遇到可疑情況，撥打 165 反詐騙諮詢專線",
          ],
          tools: ["bitcoin-address-validator", "url-risk-analyzer", "otp-generator"],
        },
      ],
      faq: [
        { question: "量子電腦會破解比特幣嗎？", answer: "理論上成熟的量子電腦可能威脅橢圓曲線簽章，但目前還沒有能做到的量子電腦，社群也在討論後量子方案。短期內更實際的風險是詐騙與私鑰保管。" },
        { question: "被騙轉出的比特幣拿得回來嗎？", answer: "區塊鏈交易無法撤銷，通常很難追回。請盡快報警並撥打 165，同時保留轉帳紀錄、對話與網址等證據；也要小心自稱能「幫你追回」的二次詐騙。" },
        { question: "這篇是投資建議嗎？", answer: "不是。本文只說明技術原理與資安風險，不建議買賣任何加密貨幣。" },
      ],
    },
    en: {
      title: "The Cryptography Behind Bitcoin, and the Most Common Crypto Scams",
      description: "From SHA-256 and elliptic-curve signatures to seed phrases: how Bitcoin works, and how to spot fake support, investment scams and address poisoning.",
      lead: "Bitcoin relies on cryptography so that only the holder of a private key can move funds, and that math has held up well. Yet most people who lose crypto do so not because the cryptography broke, but because they were tricked into revealing a seed phrase or sent funds to the wrong address. This guide covers the principles first, then how to protect yourself.",
      sections: [
        {
          heading: "The cryptography Bitcoin uses",
          body: ["Bitcoin did not invent new cryptography; it combines mature algorithms."],
          table: {
            head: ["Technique", "Where it is used"],
            rows: [
              ["Double SHA-256", "Block hashes, transaction IDs, proof of work (mining) and Base58Check checksums"],
              ["The secp256k1 elliptic curve", "Deriving public keys from private keys; the reverse is infeasible"],
              ["ECDSA signatures", "Proving a transaction comes from the private key holder"],
              ["Schnorr signatures (BIP 340)", "Added with the 2021 Taproot upgrade; can compress multisig into one signature"],
              ["HASH160", "RIPEMD-160(SHA-256(public key)), the core of an address"],
              ["BIP 39 seed phrases", "12 or 24 English words representing every key in a wallet"],
            ],
          },
        },
        {
          heading: "What mining computes",
          body: [
            "Miners keep changing a number in the block header (the nonce) and computing double SHA-256 until the result falls below the network's target. Hashes are unpredictable, so finding one takes enormous computing power, while checking it takes a single hash. The network retargets difficulty every 2016 blocks to keep blocks about ten minutes apart.",
          ],
        },
        {
          heading: "Your seed phrase is your money",
          body: [
            "A wallet app is only an interface; your keys control the funds, and the seed phrase restores every key. Anyone with your seed phrase can restore your wallet on their own phone and move everything, irreversibly.",
          ],
          list: [
            "Keep the seed phrase offline on paper or metal. Never photograph it, screenshot it or store it in the cloud",
            "Real wallets, exchanges and support staff never ask for your seed phrase",
            "Download wallet apps only from the official site or official app stores, and watch for look-alike fakes",
          ],
        },
        {
          heading: "Common crypto scams",
          body: ["They share one trait: they use trust or greed to make you hand over funds or your seed phrase yourself."],
          list: [
            "Fake investment groups and pig butchering: a relationship built on dating apps or chat groups leads you to a fake platform where profits look high but can never be withdrawn",
            "Fake support: someone posing as exchange or wallet support claims your account is frozen and asks for your seed phrase or a transfer",
            "Phishing sites: copies of exchange or wallet sites that collect passwords, 2FA codes or seed phrases",
            "Address poisoning: dust sent from an address that resembles one you use, hoping you copy the wrong one from your history",
            "Clipboard hijacking: malware swaps the address you paste for the attacker's",
            "Fake airdrops and promotions: you are asked to “connect your wallet and sign” to claim a prize, which actually authorizes a transfer",
          ],
        },
        {
          heading: "A protection checklist",
          body: ["One extra check stops most scams."],
          list: [
            "Confirm addresses through another channel and compare at least six characters at both ends",
            "Send a small test amount to any new address first",
            "Enable TOTP two-factor authentication on exchange accounts instead of relying on SMS",
            "Use a hardware wallet for larger amounts",
            "Do not follow links in SMS or direct messages; type the official address yourself",
            "In Taiwan, call the 165 anti-fraud hotline if something seems wrong; elsewhere, contact your local police",
          ],
          tools: ["bitcoin-address-validator", "url-risk-analyzer", "otp-generator"],
        },
      ],
      faq: [
        { question: "Will quantum computers break Bitcoin?", answer: "A mature quantum computer could in theory threaten elliptic-curve signatures, but none exists yet and the community is discussing post-quantum options. Scams and key custody are the more practical risks today." },
        { question: "Can stolen bitcoin be recovered?", answer: "Blockchain transactions cannot be reversed, so recovery is usually very hard. Report to the police quickly, keep transfer records, chats and URLs, and beware of “recovery services”, which are often a second scam." },
        { question: "Is this investment advice?", answer: "No. This guide only explains the technology and security risks and does not recommend buying or selling any cryptocurrency." },
      ],
    },
  },
  {
    slug: "rsa-ctf-attacks",
    icon: "🗝️",
    published: date,
    updated: date,
    tools: ["rsa-solver", "rsa-math-helper", "base-ascii-converter", "frequency-analysis"],
    zh: {
      title: "CTF RSA 題常見攻擊：小 e、共模、Wiener、Fermat 一次整理",
      description: "依題目給的線索判斷該用哪種 RSA 攻擊，附 Python 解題程式碼：小 e、Håstad 廣播、共模攻擊、共用質數、Wiener 與 Fermat 分解。",
      lead: "CTF 的 RSA 題通常給你 n、e、c，要你解出明文。真正的 RSA 在正確實作下很難破解，所以題目一定藏了某個弱點。這篇整理最常見的六種弱點：看懂題目的線索，就知道該用哪一招。",
      sections: [
        {
          heading: "先複習：RSA 怎麼運作",
          body: ["所有攻擊的目標都是想辦法得到 d，或直接得到 m。"],
          code: "# n = p * q，phi = (p-1)*(q-1)\n# 加密：c = m^e mod n；解密：m = c^d mod n\nfrom Crypto.Util.number import long_to_bytes   # pip install pycryptodome\nphi = (p - 1) * (q - 1)\nd = pow(e, -1, phi)          # Python 3.8 以上\nprint(long_to_bytes(pow(c, d, n)))",
        },
        {
          heading: "依線索選攻擊",
          body: ["先看題目給了什麼，再對照這張表。"],
          table: {
            head: ["線索", "可能的弱點", "做法"],
            rows: [
              ["e 很小（例如 3），明文很短", "小 e 攻擊", "m³ 小於 n 時，直接對 c 開立方根"],
              ["同一段明文用 e=3 送給 3 個不同的 n", "Håstad 廣播攻擊", "用中國餘數定理合併，再開立方根"],
              ["同一個 n、兩個不同的 e、同一段明文", "共模攻擊", "用擴展歐幾里得求 a·e1 + b·e2 = 1"],
              ["給了好幾個 n", "共用質數", "兩兩計算 gcd，大於 1 就分解成功"],
              ["e 非常大，接近 n", "Wiener 攻擊（d 太小）", "對 e/n 做連分數展開"],
              ["p 和 q 非常接近", "Fermat 分解", "從 √n 往上找 a，使 a² − n 為平方數"],
              ["n 不大或看起來很特別", "已知分解", "先到 factordb.com 查詢"],
            ],
          },
        },
        {
          heading: "小 e 與共模攻擊的程式碼",
          body: ["這兩種最常出現，程式碼也最短。"],
          code: "import gmpy2                                  # pip install gmpy2\nfrom math import gcd\nfrom Crypto.Util.number import long_to_bytes\n\n# 小 e：m^e < n\nm, exact = gmpy2.iroot(c, e)\nif exact:\n    print(long_to_bytes(int(m)))\n\n# 共模：同一個 n，e1、e2 互質\ng, a, b = gmpy2.gcdext(e1, e2)                # a*e1 + b*e2 = 1\nm = pow(c1, int(a), n) * pow(c2, int(b), n) % n   # 負指數需 Python 3.8 以上\nprint(long_to_bytes(m))\n\n# 共用質數：兩個 n 有相同的 p\np = gcd(n1, n2)",
        },
        {
          heading: "解不出來時的檢查清單",
          body: ["多數卡關都是小地方出錯。"],
          list: [
            "確認數字格式：題目可能用十進位、十六進位或 Base64 給 n、e、c",
            "明文可能有 padding，解出來開頭是 `00 02` 時，要去掉 PKCS#1 v1.5 的填充",
            "gcd(e, phi) 不等於 1 時，模反元素不存在，需要特殊處理",
            "解出一串數字後，記得用 long_to_bytes 轉回文字",
          ],
          tools: ["rsa-solver", "rsa-math-helper", "base-ascii-converter"],
        },
      ],
      faq: [
        { question: "這些攻擊對真實的 RSA 有效嗎？", answer: "只對實作錯誤的系統有效。正確使用 OAEP 填充、足夠長的金鑰與隨機產生的質數時，這些攻擊都不成立。" },
        { question: "沒有 Python 環境怎麼辦？", answer: "可以先用本站的 RSA 自動求解器，它會依序嘗試小 e、Fermat、Wiener 與 Pollard rho；RSA 數學助手則能計算模反元素與模冪。" },
      ],
    },
    en: {
      title: "Common RSA Attacks in CTFs: Small e, Common Modulus, Wiener and Fermat",
      description: "Pick the right RSA attack from a challenge's clues, with Python: small e, Håstad broadcast, common modulus, shared primes, Wiener and Fermat factoring.",
      lead: "CTF RSA challenges usually give you n, e and c and ask for the plaintext. Correctly implemented RSA is hard to break, so every challenge hides a weakness. This guide covers the six most common ones: read the clues and you will know which attack to use.",
      sections: [
        {
          heading: "A quick RSA refresher",
          body: ["Every attack aims to obtain d, or m directly."],
          code: "# n = p * q, phi = (p-1)*(q-1)\n# Encrypt: c = m^e mod n; decrypt: m = c^d mod n\nfrom Crypto.Util.number import long_to_bytes   # pip install pycryptodome\nphi = (p - 1) * (q - 1)\nd = pow(e, -1, phi)          # Python 3.8+\nprint(long_to_bytes(pow(c, d, n)))",
        },
        {
          heading: "Choose the attack from the clues",
          body: ["Look at what the challenge gives you, then use this table."],
          table: {
            head: ["Clue", "Likely weakness", "Approach"],
            rows: [
              ["Tiny e (such as 3) and a short message", "Small e", "If m³ is smaller than n, take the integer cube root of c"],
              ["The same message sent with e=3 to three different n", "Håstad broadcast", "Combine with the Chinese remainder theorem, then take the cube root"],
              ["One n, two different e values, the same message", "Common modulus", "Use the extended Euclidean algorithm to find a·e1 + b·e2 = 1"],
              ["Several n values", "Shared prime", "Compute pairwise gcds; any result above 1 factors both"],
              ["A huge e, close to n", "Wiener (small d)", "Expand e/n as a continued fraction"],
              ["p and q very close", "Fermat factoring", "Search upward from √n for a with a² − n a perfect square"],
              ["A small or unusual n", "Known factorization", "Check factordb.com first"],
            ],
          },
        },
        {
          heading: "Code for small e and common modulus",
          body: ["These appear most often and need the least code."],
          code: "import gmpy2                                  # pip install gmpy2\nfrom math import gcd\nfrom Crypto.Util.number import long_to_bytes\n\n# Small e: m^e < n\nm, exact = gmpy2.iroot(c, e)\nif exact:\n    print(long_to_bytes(int(m)))\n\n# Common modulus: same n, coprime e1 and e2\ng, a, b = gmpy2.gcdext(e1, e2)                # a*e1 + b*e2 = 1\nm = pow(c1, int(a), n) * pow(c2, int(b), n) % n   # negative exponents need Python 3.8+\nprint(long_to_bytes(m))\n\n# Shared prime: two moduli with the same p\np = gcd(n1, n2)",
        },
        {
          heading: "A checklist when you are stuck",
          body: ["Most dead ends come from small mistakes."],
          list: [
            "Check number formats: n, e and c may be given in decimal, hex or Base64",
            "The plaintext may be padded; if it starts with `00 02`, strip PKCS#1 v1.5 padding",
            "If gcd(e, phi) is not 1, there is no modular inverse and the challenge needs special handling",
            "Convert the resulting number back to text with long_to_bytes",
          ],
          tools: ["rsa-solver", "rsa-math-helper", "base-ascii-converter"],
        },
      ],
      faq: [
        { question: "Do these attacks work on real RSA?", answer: "Only on flawed implementations. With OAEP padding, adequate key sizes and randomly generated primes, none of them apply." },
        { question: "No Python environment?", answer: "Start with the RSA solver here, which tries small e, Fermat, Wiener and Pollard rho in turn; the RSA math helper computes modular inverses and powers." },
      ],
    },
  },
];
