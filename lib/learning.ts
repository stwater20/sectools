import type { Locale } from "./i18n";

type LessonCopy = {
  title: string; description: string; objective: string; prompt: string;
  hints: string[]; solution: string[]; takeaway: string;
};
export type Lesson = {
  slug: string; category: string; minutes: number; input: string; flag: string;
  tools: string[]; updated: string;
} & Record<Locale, LessonCopy>;

// Original, public learning exercises. Client-side answer checking is for practice, not contest integrity.
export const lessons: Lesson[] = [
  {
    slug: "first-base64-flag", category: "GENERAL SKILLS", minutes: 5, updated: "2026-11-27",
    input: "ZmxhZ3tiYXNlNjRfaXNfZW5jb2Rpbmd9", flag: "flag{base64_is_encoding}", tools: ["base64-codec"],
    zh: {
      title: "第一面 Flag：看懂 Base64",
      description: "從一串看似亂碼的文字找回 Flag，實際使用 Base64 編解碼器，理解編碼為什麼不是加密。",
      objective: "認識 Flag 格式，學會選擇編碼或解碼，並驗證轉換是否可逆。",
      prompt: "你在練習環境的備註中找到這串文字。作者說它只是為了方便傳輸，沒有使用密鑰。找出藏在裡面的 flag{...}，回到這一頁提交。",
      hints: ["英文字母與數字混合，可能是常見的文字編碼。沒有 = 結尾也可以是 Base64。", "開啟本站的 Base64 編解碼器，貼上題目，選擇「解碼」。", "得到的結果應以 flag{ 開頭。再把結果編碼回去，應該能還原題目字串。"],
      solution: ["將題目字串帶入 Base64 編解碼器，選擇解碼，得到 flag{base64_is_encoding}。", "Base64 把位元組表示成方便傳輸的文字，不需要密鑰。將明文再編碼即可得到原始題目，這也是檢查操作方向的方法。"],
      takeaway: "編碼不是保密機制。看到 Base64 不要先找密碼，先嘗試解碼並比對結果。",
    },
    en: {
      title: "Your First Flag: Read Base64",
      description: "Recover a flag from an encoded string using the Base64 codec, and learn why encoding does not provide encryption.",
      objective: "Recognize the flag format, choose encode versus decode, and verify a reversible transformation.",
      prompt: "You found this string in a practice environment's note. Its author says it was made convenient to transmit, without a secret key. Recover the flag{...} and submit it on this page.",
      hints: ["Mixed letters and digits may be a common text encoding. Base64 does not always end with =.", "Open the Base64 codec, paste the challenge and choose Decode.", "The result should start with flag{. Encoding it again should reproduce the challenge string."],
      solution: ["Load the challenge into the Base64 codec and decode it to obtain flag{base64_is_encoding}.", "Base64 represents bytes as transport-friendly text without requiring a key. Encoding the plaintext again reproduces the challenge and confirms the direction of the transformation."],
      takeaway: "Encoding is not a confidentiality mechanism. Try decoding Base64 before looking for a password, and compare the result.",
    },
  },
  {
    slug: "caesar-rotation", category: "CRYPTOGRAPHY", minutes: 8, updated: "2026-11-27",
    input: "synt{ebgngr_gura_ernq}", flag: "flag{rotate_then_read}", tools: ["caesar-bruteforce"],
    zh: {
      title: "字母搬家了：破解 Caesar 位移",
      description: "利用 Caesar 暴力枚舉工具比較 26 種位移，找到 ROT13 的明文，練習用已知格式判斷候選答案。",
      objective: "理解字母位移，學會從候選結果中辨識正確答案。",
      prompt: "這份訊息的括號與底線都沒變，只有字母被換掉。每個字母都往同一方向移動相同格數；已知答案仍符合 flag{...} 格式。請找出完整 Flag。",
      hints: ["s、y、n、t 可以用同一個位移量變成 f、l、a、g。", "用 Caesar 暴力枚舉一次列出所有位移，不需要手動試 26 次。", "檢查位移 13 的候選；ROT13 再做一次會回到原文。"],
      solution: ["將 synt{ebgngr_gura_ernq} 帶入 Caesar 暴力枚舉，在候選列表中找到 flag{rotate_then_read}。", "這題使用 ROT13。英文字母共有 26 個，移動 13 格再移動 13 格會回到原位；括號與底線不變。", "知道 Flag 格式有助於判讀，但不要只看開頭，仍要檢查整段結果。"],
      takeaway: "小金鑰空間可以枚舉；正確性仍要靠明文結構與題目線索確認。",
    },
    en: {
      title: "Letters on the Move: Caesar Rotation",
      description: "Compare Caesar shifts with the brute-force tool, recover ROT13 plaintext, and use a known flag format to evaluate candidates.",
      objective: "Understand letter rotation and recognize the right answer among candidate outputs.",
      prompt: "The braces and underscores stayed in place, but every letter moved by the same number of positions. The answer still follows flag{...}. Find the full flag.",
      hints: ["s, y, n and t can become f, l, a and g using the same shift.", "The Caesar brute-force tool lists every shift, so you do not need to try them manually.", "Inspect shift 13. Applying ROT13 a second time restores the original."],
      solution: ["Load synt{ebgngr_gura_ernq} into Caesar Brute Force and find flag{rotate_then_read} in the candidate list.", "The challenge uses ROT13. With 26 letters, moving 13 places twice returns to the starting point; braces and underscores remain unchanged.", "The known flag format helps, but inspect the entire result rather than relying only on its prefix."],
      takeaway: "A small key space can be enumerated. Confirm candidates using the plaintext structure and the challenge clues.",
    },
  },
  {
    slug: "read-jwt-claims", category: "WEB", minutes: 8, updated: "2026-11-27",
    input: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJzdHVkZW50Iiwicm9sZSI6InJlYWRlciIsImZsYWciOiJmbGFne2NsYWltc19hcmVfdmlzaWJsZX0ifQ.ZGVtby1zaWduYXR1cmU",
    flag: "flag{claims_are_visible}", tools: ["jwt-decoder"],
    zh: {
      title: "Token 裡的秘密：讀取 JWT Claims",
      description: "使用 JWT 解碼器讀取教學 Token 的 Payload，理解可讀取的 Claims 與已驗證的簽章有什麼差別。",
      objective: "認識三段式 JWT，區分解碼、驗簽與授權。",
      prompt: "開發者把 Flag 塞進教學用 Token 的 Payload，以為有簽章就沒人看得到。你不需要登入網站，也不需要取得密鑰；讀取 flag 欄位即可。本題簽章是示意資料，不是有效憑證。",
      hints: ["兩個點號把 Token 分成 Header、Payload、Signature 三段。", "用 JWT 解碼器查看 Payload JSON，不需要修改 Token。", "找名為 flag 的欄位，提交它的值，不要加上 JSON 引號。"],
      solution: ["把 Token 帶入 JWT 解碼器，執行安全解碼，Payload 的 flag 欄位就是 flag{claims_are_visible}。", "Header 與 Payload 使用 Base64URL 表示，可以直接讀取。簽章用來驗證完整性，不是把內容加密。", "這個練習 Token 的簽章是假的。讀到 role 或 sub 不代表已驗證身分；正式服務仍需驗簽、檢查有效時間和授權。"],
      takeaway: "不要把機密放進一般已簽章 JWT 的 Payload。能解碼不代表 Token 有效。",
    },
    en: {
      title: "A Secret in the Token: Read JWT Claims",
      description: "Read a practice token's payload with the JWT decoder and distinguish visible claims from a verified signature.",
      objective: "Recognize a three-part JWT and distinguish decoding, signature verification and authorization.",
      prompt: "A developer put a flag in a teaching token's payload, assuming a signature would hide it. You do not need to log in or obtain a key; read the flag field. This token has a dummy signature and is not a valid credential.",
      hints: ["Two dots separate the Header, Payload and Signature.", "Inspect the payload JSON with the JWT decoder; there is no need to modify the token.", "Find the field named flag and submit its value without the JSON quotation marks."],
      solution: ["Load the token into the JWT decoder and decode it. The flag field in the payload contains flag{claims_are_visible}.", "Header and payload use Base64URL and can be read directly. A signature verifies integrity; it does not encrypt the contents.", "This teaching token uses a dummy signature. Reading role or sub does not authenticate an identity. Real applications must still verify signatures, time constraints and authorization."],
      takeaway: "Do not put secrets into an ordinary signed JWT payload. Successful decoding does not mean a token is valid.",
    },
  },
  {
    slug: "layered-encoding", category: "MISC", minutes: 10, updated: "2026-11-27",
    input: "%5A%6D%78%68%5A%33%74%73%59%58%6C%6C%63%6E%4E%66%61%47%46%32%5A%56%39%68%62%6C%39%76%63%6D%52%6C%63%6E%30%3D",
    flag: "flag{layers_have_an_order}", tools: ["url-codec", "base64-codec", "recipe-chain"],
    zh: {
      title: "拆開兩層包裝：URL 與 Base64",
      description: "先做 URL 解碼再做 Base64 解碼，追蹤中間結果，最後用 Recipe 串接解碼器重建整段流程。",
      objective: "辨識外層編碼，依正確順序轉換並記錄中間結果。",
      prompt: "這次字串被包了兩層。作者先將 Flag 轉成 Base64，再把結果的每個字元寫成百分比編碼。請逆向還原，記下每一步的結果，再提交完整 Flag。",
      hints: ["% 後接兩位十六進位數字，是百分比編碼的線索。先處理最外面的一層。", "先用 URL 編解碼器解碼，將結果複製到 Base64 編解碼器。", "第一層應得到 ZmxhZ3tsYXllcnNfaGF2ZV9hbl9vcmRlcn0=。再做一次 Base64 解碼。"],
      solution: ["對題目做 URL Decode，得到 ZmxhZ3tsYXllcnNfaGF2ZV9hbl9vcmRlcn0=。", "將中間結果做 Base64 Decode，得到 flag{layers_have_an_order}。", "進階練習：在 Recipe 串接解碼器建立 URL Decode → From Base64 的流程，貼上原始題目，對照每一步的輸出。"],
      takeaway: "多層編碼要從外往內拆。保留中間結果，比一直猜測工具更容易找到錯誤。",
    },
    en: {
      title: "Unwrap Two Layers: URL and Base64",
      description: "Decode URL escapes before Base64, inspect the intermediate result, and rebuild the sequence with the recipe chain.",
      objective: "Recognize the outer encoding, apply transformations in order and record intermediate results.",
      prompt: "This string has two wrappers. The author first converted a flag to Base64, then percent-encoded every character. Reverse the process, record each intermediate result, and submit the full flag.",
      hints: ["A percent sign followed by two hexadecimal digits suggests percent encoding. Handle the outermost layer first.", "URL-decode the challenge, then copy that output into the Base64 codec.", "The first layer should produce ZmxhZ3tsYXllcnNfaGF2ZV9hbl9vcmRlcn0=. Decode that as Base64."],
      solution: ["URL Decode the challenge to obtain ZmxhZ3tsYXllcnNfaGF2ZV9hbl9vcmRlcn0=.", "Base64 Decode the intermediate result to get flag{layers_have_an_order}.", "For an extra exercise, build URL Decode followed by From Base64 in the recipe chain. Paste the original challenge and compare each step's output."],
      takeaway: "Unwrap layered encodings from the outside in. Keeping intermediate results makes mistakes easier to locate.",
    },
  },
];
