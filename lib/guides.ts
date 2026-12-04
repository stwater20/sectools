// Long-form guides that answer common search questions and point to the matching tools.
// Inline `code` in body text is rendered as <code>. Tool slugs in `tools` become linked cards.

import { cheatsheetGuides } from "./guides-cheatsheets.ts";
import { cryptoCheatsheets, cryptoTopicGuides } from "./guides-crypto.ts";
import { ctfToolGuides } from "./guides-ctf-tools.ts";

export type GuideSection = { heading: string; body: string[]; list?: string[]; /** Shell or code shown as a copyable block. */ code?: string; /** Reference table; cells may use `inline code`. */ table?: { head: string[]; rows: string[][] }; tools?: string[] };
export type GuideCopy = { title: string; description: string; lead: string; sections: GuideSection[]; faq: Array<{ question: string; answer: string }> };
export type Guide = { slug: string; /** Guides in a series are grouped on the index. */ series?: "ctf-tools" | "cheatsheets"; icon: string; published: string; updated: string; tools: string[]; zh: GuideCopy; en: GuideCopy };

const topicGuides: Guide[] = [
  {
    slug: "ctf-beginner-toolkit",
    icon: "🚩",
    published: "2026-10-24",
    updated: "2026-11-27",
    tools: ["recipe-chain", "layered-decoder", "rsa-solver", "vigenere-cipher", "lsb-steganography", "hidden-data-scanner", "zip-inspector", "png-crc-fixer", "cyclic-pattern", "jwt-decoder"],
    zh: {
      title: "CTF 工具怎麼選：Crypto、Web、Pwn 與檔案題",
      description: "依 CTF 題型整理要觀察的資料、可用工具與判讀限制。",
      lead: "題型能提供方向，但不能決定解法。先確認拿到的是字串、檔案還是執行中的服務，再依線索選工具。以下列出各類題目常用的檢查方式。",
      sections: [
        {
          heading: "拿到題目的第一步：先判斷資料是什麼",
          body: [
            "先觀察字元組成：0–9、a–f 可能是 Hex；大小寫混合、尾端有 = 可能是 Base64；大寫字母搭配 2–7 可能是 Base32。這些都是候選格式。Base64 開頭若是 `eJ` 或 `H4sI`，可在解碼後檢查是否為 zlib 或 gzip 資料。",
            "如果資料被包了好幾層，就把它丟進多層編碼解碼器自動嘗試；想自己控制每一步，就用 配方工作區，一層一層看中間結果。",
          ],
          tools: ["layered-decoder", "recipe-chain", "base-family-codec"],
        },
        {
          heading: "Crypto：古典密碼與 RSA",
          body: [
            "遇到只含字母的密文，可先做頻率分析。英文的重合指數約 0.066，可作為單表替換的參考；接近 0.038 則較接近均勻分布，可能出現在多表替換。語言與樣本長度都會影響結果，不能單憑指數判定密碼種類。",
            "RSA 題通常給 n、e、c。常見弱點有 e 很小、p 與 q 太接近、d 太小，或 n 本身能被分解。RSA 自動求解器會依序嘗試這些方法，成功後直接用 long_to_bytes 顯示明文。",
          ],
          list: ["Caesar／ROT13：Caesar 暴力枚舉一次列出 26 種位移", "Vigenère：估計金鑰長度，檢查候選解密結果", "RSA：依參數嘗試小 e、Fermat、Wiener 或 Pollard rho", "AES／DES：題目給了 Key 和 IV 時，直接用對稱加解密工具"],
          tools: ["frequency-analysis", "vigenere-cipher", "rsa-solver", "symmetric-cipher"],
        },
        {
          heading: "Misc 與 Forensics：圖片、壓縮檔與音訊",
          body: [
            "依題目線索，檢查檔案尾端的附加內容、EXIF、文字區塊或 LSB 位元平面。PNG 顯示不完整時，可比對 IHDR 尺寸與 CRC；高度遭修改是可能原因之一，也可能是檔案損毀。",
            "壓縮檔題常見的是偽加密（只改了加密旗標）與弱密碼；音訊題則可能把文字畫在頻譜圖裡，或用電話撥號音（DTMF）傳遞數字。",
          ],
          tools: ["hidden-data-scanner", "exif-viewer", "lsb-steganography", "png-crc-fixer", "zip-inspector", "audio-spectrogram"],
        },
        {
          heading: "Web：JWT、序列化與路徑穿越",
          body: [
            "Web 題常見的 JWT 問題包括伺服器接受 `alg=none`、使用弱 HMAC 金鑰，或沒有檢查 `exp`。先用 JWT 解碼器看清楚 Header 與 Payload，再決定要測試哪一種。",
            "Cookie 裡出現 `O:4:\"User\"` 這類字串代表 PHP 序列化物件，修改時最容易算錯字串長度；網址參數裡的 `..%2f` 則是路徑穿越的典型寫法。",
          ],
          tools: ["jwt-decoder", "php-unserialize", "path-traversal-analyzer"],
        },
        {
          heading: "Pwn：先算出 offset",
          body: [
            "Stack overflow 題的第一步是知道輸入多長才會蓋到返回位址。產生一段 cyclic pattern 送進程式，讓它崩潰後把 EIP／RIP 的值貼回來，就能得到 offset。Integer Pack 工具則能把位址轉成 little-endian bytes。",
          ],
          tools: ["cyclic-pattern", "integer-packer"],
        },
        {
          heading: "養成好習慣",
          body: [
            "把每一步做過的轉換記下來，卡住時才知道哪裡走錯；配方工作區的分享連結很適合拿來和隊友交換思路。另外，比賽的題目檔與 flag 不要貼到會上傳資料的線上服務，這也是本站所有工具都只在瀏覽器執行的原因。",
          ],
        },
      ],
      faq: [
        { question: "CTF 新手需要先安裝 Kali Linux 嗎？", answer: "不一定。入門的 Crypto、Misc 與 Forensics 題大多可以用線上工具完成，等開始碰 Pwn 與逆向再準備 Linux 環境、gdb 與 pwntools 即可。" },
        { question: "這些工具會把題目檔上傳嗎？", answer: "不會。所有工具都在瀏覽器本機執行，檔案與輸入不會送到任何伺服器。" },
        { question: "怎麼判斷一串文字是不是 flag？", answer: "多數比賽的 flag 有固定格式，例如 flag{...}、CTF{...} 或賽事名稱加大括號。解出可讀文字但格式不對時，通常代表還有下一層。" },
      ],
    },
    en: {
      title: "Choosing CTF Tools: Crypto, Web, Pwn and File Challenges",
      description: "What to inspect, which tools to use and where their limits are across CTF challenge types.",
      lead: "A category suggests a direction, not a solution. Identify whether you have a string, a file or a running service, then choose tools from the clues. These checks provide starting points for each type.",
      sections: [
        {
          heading: "Step one: figure out what the data is",
          body: [
            "Inspect the characters for candidate formats: 0–9 and a–f suggest hex; mixed case with trailing = suggests Base64; uppercase letters with 2–7 suggest Base32. These clues do not identify a format on their own. After decoding Base64 that starts with `eJ` or `H4sI`, check for zlib or gzip data.",
            "If the data is wrapped in several layers, try the layered decoder first. To control every step yourself, use the recipe workspace and inspect each intermediate result.",
          ],
          tools: ["layered-decoder", "recipe-chain", "base-family-codec"],
        },
        {
          heading: "Crypto: classical ciphers and RSA",
          body: [
            "For letters-only ciphertext, inspect letter frequencies. English has an index of coincidence around 0.066, a useful reference for monoalphabetic substitution. Values near 0.038 are closer to a uniform distribution and may occur with polyalphabetic ciphers. Language and sample length affect the result; the index alone cannot identify a cipher.",
            "RSA challenges usually give you n, e and c. Common weaknesses are a tiny e, p and q too close together, a small d, or an n that simply factors. The RSA solver tries each of these and shows the plaintext with long_to_bytes once it succeeds.",
          ],
          list: ["Caesar/ROT13: list all 26 shifts at once", "Vigenère: estimate the key length and inspect candidate decryptions", "RSA: try small e, Fermat, Wiener or Pollard rho as the parameters allow", "AES/DES: when the challenge gives you the key and IV, decrypt directly"],
          tools: ["frequency-analysis", "vigenere-cipher", "rsa-solver", "symmetric-cipher"],
        },
        {
          heading: "Misc and forensics: images, archives and audio",
          body: [
            "Follow the clues through appended data, EXIF, text chunks or LSB bit planes. If a PNG displays incompletely, inspect the IHDR dimensions and CRC. An altered height is one possible cause; file corruption is another.",
            "Archive challenges often use pseudo-encryption (only the encryption flag is set) or weak passwords. Audio challenges may draw text into the spectrogram or send digits as phone dial tones (DTMF).",
          ],
          tools: ["hidden-data-scanner", "exif-viewer", "lsb-steganography", "png-crc-fixer", "zip-inspector", "audio-spectrogram"],
        },
        {
          heading: "Web: JWTs, serialization and path traversal",
          body: [
            "Common JWT issues in web challenges include servers that accept `alg=none`, weak HMAC secrets and missing `exp` checks. Decode the header and payload first, then decide what to test.",
            "A cookie containing something like `O:4:\"User\"` is a serialized PHP object, and hand edits usually break the string lengths. A parameter containing `..%2f` is the classic shape of path traversal.",
          ],
          tools: ["jwt-decoder", "php-unserialize", "path-traversal-analyzer"],
        },
        {
          heading: "Pwn: find the offset first",
          body: [
            "The first step in a stack overflow is learning how much input reaches the return address. Send a cyclic pattern, let the program crash, and paste the EIP/RIP value back to get the offset. The integer packer turns addresses into little-endian bytes.",
          ],
          tools: ["cyclic-pattern", "integer-packer"],
        },
        {
          heading: "Build good habits",
          body: [
            "Write down every transformation you apply so you can tell where you went wrong; recipe share links are a handy way to swap ideas with teammates. And don't paste challenge files or flags into online services that upload your data — which is why every tool on this site runs only in your browser.",
          ],
        },
      ],
      faq: [
        { question: "Do I need Kali Linux to start CTFs?", answer: "Not necessarily. Most beginner crypto, misc and forensics challenges can be solved with online tools. Set up Linux, gdb and pwntools when you move on to pwn and reversing." },
        { question: "Do these tools upload challenge files?", answer: "No. Every tool runs locally in your browser, and files and input are never sent to a server." },
        { question: "How do I know a string is the flag?", answer: "Most competitions use a fixed format such as flag{...}, CTF{...} or the event name with braces. If you decode readable text in the wrong format, there's usually another layer." },
      ],
    },
  },
  {
    slug: "ctf-competition-rules",
    icon: "🏁",
    published: "2026-11-29",
    updated: "2026-11-29",
    tools: ["recipe-chain", "layered-decoder", "hash-identifier", "cyclic-pattern", "pcap-summary-analyzer"],
    zh: {
      title: "CTF 比賽規則與賽制：Jeopardy、攻防賽與計分方式",
      description: "第一次參加 CTF 前要知道的賽制、計分、Flag 提交與常見禁止事項，以及比賽前的準備清單。",
      lead: "CTF（Capture The Flag，奪旗賽）是資安技術競賽：在題目裡找出一串叫做 Flag 的字，提交到計分板就能得分。每場比賽的賽制和規則差很多，報名前花五分鐘把規則看完，可以避免白白丟分，甚至被取消資格。",
      sections: [
        {
          heading: "Flag 是什麼、怎麼提交",
          body: [
            "Flag 是主辦方藏在題目裡的一段字串，格式通常寫在規則或題目說明裡，例如 `flag{...}`、`AIS3{...}` 或 `picoCTF{...}`。找到後貼到計分板（scoreboard）的題目頁提交，正確就會得分。",
            "格式不符的字串多半是誘餌或中間結果。提交前確認大小寫、括號與底線都完整；多數平台會限制錯誤提交的頻率，不要用猜的大量送出。",
          ],
        },
        {
          heading: "三種常見賽制",
          body: ["比賽公告會寫明採用哪一種，準備方式也不同。"],
          list: [
            "Jeopardy（解題賽）：最常見。題目分成 Web、Pwn、Reverse、Crypto、Forensics、Misc 等類別，各有分數，解越多分越高。線上賽通常進行 24 到 48 小時",
            "Attack-Defense（攻防賽）：每隊拿到一組相同的漏洞服務，要修補自己的漏洞，同時攻擊其他隊伍取得 Flag。Flag 每回合更新，服務掛掉也會被扣分。多用於決賽",
            "King of the Hill：搶占同一台主機或服務並維持控制權，控制越久得分越多",
          ],
        },
        {
          heading: "計分方式",
          body: [
            "靜態計分時每題分數固定。現在更常見的是動態計分：解出的隊伍越多，該題分數越低，而且已解出的隊伍分數也會一起下降，所以冷門難題特別值錢。",
            "同分時通常比較最後一次得分的時間，越早越前面。有些比賽會給每題第一個解出的隊伍額外分數（first blood），或讓提示（hint）需要扣分才能查看。",
          ],
        },
        {
          heading: "幾乎每場比賽都有的禁止事項",
          body: ["違反這些規則常見的處分是取消資格，詳細內容以各比賽公告為準。"],
          list: [
            "攻擊計分板、比賽基礎設施或題目以外的系統",
            "對題目伺服器進行 DoS，或用自動化工具大量掃描造成其他隊伍無法作答",
            "在比賽期間和其他隊伍分享 Flag、解法或提示",
            "一人同時加入多個隊伍，或超過規定的隊伍人數",
            "比賽結束前公開 writeup（解題紀錄）",
          ],
        },
        {
          heading: "線上賽與現場賽",
          body: [
            "線上預賽在自己的電腦作答，可以自由使用網路。現場決賽則可能限制網路、只開放比賽網段，或禁止攜帶特定設備。事先把常用工具、字典檔與參考資料準備成離線可用的版本，比賽時就不會卡住。",
          ],
        },
        {
          heading: "新手可以從哪些比賽開始",
          body: ["先從有練習題和新手區的比賽開始，再參加正式的團體賽。"],
          list: [
            "picoCTF：卡內基美隆大學舉辦，以學生為對象，賽後題目長期開放練習",
            "AIS3 MyFirstCTF 與 Pre-exam：台灣教育部 AIS3 計畫的入門賽與暑期課程選拔",
            "HITCON CTF：台灣規模最大的國際賽之一，難度較高，適合有基礎後挑戰",
            "CTFtime.org：全球賽事行事曆與隊伍排名，可依權重判斷比賽規模",
          ],
        },
        {
          heading: "比賽前的準備清單",
          body: ["前一天先把環境弄好，開賽後就能專心解題，不用手忙腳亂裝工具。"],
          list: [
            "準備一台 Linux 虛擬機（例如 Kali），裝好 pwntools、Ghidra、Wireshark 等常用工具",
            "下載 rockyou.txt 等字典檔，與常用工具的離線版本",
            "建立隊伍共用筆記，記錄每題的進度與嘗試過的方法，避免重工",
            "依專長分工，並約定卡關多久就換人或換題",
          ],
          tools: ["recipe-chain", "layered-decoder", "cyclic-pattern", "pcap-summary-analyzer"],
        },
      ],
      faq: [
        { question: "完全沒經驗可以參加嗎？", answer: "可以。picoCTF、AIS3 MyFirstCTF 這類比賽就是為新手設計，題目由淺入深，賽後也能看別人的 writeup 學習。" },
        { question: "比賽可以使用 AI 工具嗎？", answer: "各比賽規定不同，有些明確允許，有些限制或禁止。請以該場比賽的規則為準，有疑問時在開賽前詢問主辦方。" },
        { question: "什麼時候可以公開 writeup？", answer: "通常在比賽正式結束、計分板凍結之後。有些比賽會另外公告時間，或要求等獎項公布後再發表。" },
      ],
    },
    en: {
      title: "CTF Competition Rules and Formats: Jeopardy, Attack-Defense and Scoring",
      description: "What to know before your first CTF: formats, scoring, flag submission, common prohibitions and a preparation checklist.",
      lead: "A CTF (Capture The Flag) is a security competition: you find a string called a flag inside a challenge or system and submit it for points. Formats and rules vary widely, so read them before you register to avoid lost points or disqualification.",
      sections: [
        {
          heading: "What a flag is and how to submit it",
          body: [
            "A flag is a string the organizers hide in a challenge. Its format is stated in the rules or challenge text, such as `flag{...}`, `AIS3{...}` or `picoCTF{...}`. Paste it into the challenge page on the scoreboard; a correct flag scores.",
            "Strings that do not match the format are usually decoys or intermediate results. Check case, braces and underscores before submitting. Most platforms rate-limit wrong submissions, so do not guess in bulk.",
          ],
        },
        {
          heading: "Three common formats",
          body: ["The announcement states which one is used, and each needs different preparation."],
          list: [
            "Jeopardy: the most common. Challenges are grouped into Web, Pwn, Reverse, Crypto, Forensics, Misc and more, each with points. Online events usually run 24 to 48 hours",
            "Attack-Defense: every team gets the same vulnerable services, patches its own and attacks others for flags. Flags rotate each round and downtime costs points. Common in finals",
            "King of the Hill: teams fight to take and hold the same host or service, scoring for as long as they keep control",
          ],
        },
        {
          heading: "Scoring",
          body: [
            "With static scoring each challenge has a fixed value. Dynamic scoring is now more common: the more teams solve a challenge, the fewer points it is worth, including for teams that solved it earlier. Rarely solved challenges are therefore especially valuable.",
            "Ties are usually broken by the time of the last score, earliest first. Some events add first-blood bonuses for the first solve, or charge points for hints.",
          ],
        },
        {
          heading: "Prohibitions found in almost every event",
          body: ["Disqualification is the usual penalty. Each event's announcement has the details."],
          list: [
            "Attacking the scoreboard, infrastructure or any system outside the challenges",
            "DoSing challenge servers, or scanning so heavily that other teams cannot play",
            "Sharing flags, solutions or hints with other teams during the event",
            "Joining several teams or exceeding the team size limit",
            "Publishing writeups before the event ends",
          ],
        },
        {
          heading: "Online and onsite events",
          body: [
            "Online qualifiers are played from your own machine with full Internet access. Onsite finals may restrict the network to the competition segment or ban certain devices. Prepare offline copies of your tools, wordlists and references so nothing blocks you on the day.",
          ],
        },
        {
          heading: "Where beginners can start",
          body: ["Start with events that offer practice and beginner tracks, then move on to team competitions."],
          list: [
            "picoCTF: run by Carnegie Mellon University for students, with challenges kept open for practice",
            "AIS3 MyFirstCTF and Pre-exam: the beginner contest and summer-school qualifier of Taiwan's AIS3 programme",
            "HITCON CTF: one of Taiwan's largest international events; challenging, best after you have the basics",
            "CTFtime.org: a global calendar and team rankings, with event weights indicating scale",
          ],
        },
        {
          heading: "A preparation checklist",
          body: ["Get ready the day before so you can focus on solving once it starts."],
          list: [
            "Set up a Linux VM such as Kali with pwntools, Ghidra, Wireshark and your usual tools",
            "Download wordlists such as rockyou.txt and offline copies of the tools you rely on",
            "Create a shared team notebook for each challenge's progress and attempts",
            "Split work by strength and agree when to swap people or challenges after getting stuck",
          ],
          tools: ["recipe-chain", "layered-decoder", "cyclic-pattern", "pcap-summary-analyzer"],
        },
      ],
      faq: [
        { question: "Can I take part with no experience?", answer: "Yes. Events such as picoCTF and AIS3 MyFirstCTF are designed for beginners, ramp up gradually, and published writeups help you learn afterwards." },
        { question: "Are AI tools allowed?", answer: "Rules vary: some events allow them, others restrict or ban them. Follow each event's rules and ask the organizers before it starts if unsure." },
        { question: "When can I publish a writeup?", answer: "Usually after the event ends and the scoreboard freezes. Some events announce a separate date or ask you to wait until prizes are announced." },
      ],
    },
  },
  {
    slug: "llm-assisted-pentesting",
    icon: "🤖",
    published: "2026-11-30",
    updated: "2026-11-30",
    tools: ["http-message-parser", "jwt-decoder", "layered-decoder", "recipe-chain", "regex-tester", "cyclic-pattern"],
    zh: {
      title: "用 LLM 輔助滲透測試：能做什麼、怎麼安全地用",
      description: "大型語言模型在滲透測試與 CTF 中擅長的工作、實際提示詞範例、代理模式的安全設定，以及幻覺與提示詞注入等風險。",
      lead: "這兩年 LLM 打 CTF、找漏洞的能力進步得很快，很多人開始把它當成滲透測試的副駕駛。不過它不是按一下就會幫你打穿的魔法：用對地方可以省下大量時間，用錯地方則可能亂掃到不該碰的系統，或把客戶資料送上雲端。這篇整理實際可行的用法和必須守住的界線。",
      sections: [
        {
          heading: "先講清楚：授權永遠是第一步",
          body: [
            "有沒有用 AI，法律責任都一樣。只能對自己的設備、CTF 題目、練習平台（例如 Hack The Box、TryHackMe），或取得書面授權的範圍進行測試。讓 AI 代理自動執行指令時，範圍更要寫死，因為它不會自己判斷哪台主機「不能碰」。",
          ],
        },
        {
          heading: "LLM 真正擅長的五件事",
          body: ["與其期待它全自動打穿，不如把它放在這些需要大量閱讀和撰寫的環節："],
          list: [
            "解讀工具輸出：把 nmap、gobuster 或錯誤訊息貼給它，請它整理重點和下一步可以檢查什麼",
            "閱讀程式碼找漏洞：貼上一段 Web 應用程式碼，請它指出可能的注入點、權限檢查缺漏",
            "寫腳本：pwntools 骨架、解碼流程、資料整理的一次性 Python 腳本",
            "解釋陌生技術：第一次遇到的協定、檔案格式或框架，請它說明運作方式",
            "寫報告：把你的筆記整理成漏洞描述、重現步驟與修補建議",
          ],
        },
        {
          heading: "實際的提示詞範例",
          body: ["給它越多上下文，回答越準。記得先移除真實的帳密、Token 與客戶名稱。"],
          code: "# 解讀掃描結果\n以下是我在授權測試範圍內對自己架設的測試機做的 nmap 結果。\n請依風險排序開放的服務，並說明每個服務接下來該檢查什麼，\n只列出檢查方向，不要提供攻擊未授權目標的步驟。\n<貼上 nmap -sV 的輸出>\n\n# 程式碼審查\n這是一段 PHP 登入程式碼。請指出可能的 SQL injection、\n驗證繞過或 session 問題，並說明修補方式。\n<貼上程式碼>",
        },
        {
          heading: "代理模式：讓 AI 自己跑指令時的安全設定",
          body: [
            "現在的 AI 代理可以自己下指令、讀結果、再決定下一步，效率很高，但也更需要護欄。建議至少做到下面幾點：",
          ],
          list: [
            "在隔離的虛擬機或容器裡執行，網路只開放到授權的測試目標",
            "會改變目標狀態的指令（寫入、刪除、上傳、暴力破解）一律要人工確認",
            "設定速率限制，避免它在短時間內送出大量請求把服務打掛",
            "保留完整的指令紀錄，事後才能說明做了什麼",
            "不要把正式環境的憑證交給代理",
          ],
        },
        {
          heading: "最需要注意的四個風險",
          body: ["這些是實務上真的會出事的地方。"],
          list: [
            "幻覺：它可能編出不存在的 CVE、工具參數或漏洞細節，所有結論都要用實際測試驗證",
            "提示詞注入：目標網頁、檔案或錯誤訊息裡可能藏著「忽略先前指示」之類的文字，代理讀到後會被牽著走，這是 AI 代理最大的風險之一",
            "資料外洩：把客戶的程式碼、日誌或漏洞細節貼到雲端模型，可能違反保密協議，先確認合約與公司政策",
            "過度自信：它講得很篤定不代表正確，特別是「這裡沒有漏洞」這種結論",
          ],
        },
        {
          heading: "CTF 比賽可以用 AI 嗎？",
          body: [
            "看各場比賽的規則。有些比賽明確允許，有些限制使用方式，也有直接禁止的。開賽前先讀規則，有疑問就問主辦方。練習時倒是很適合用它來解釋題目背後的原理，比直接要答案學得更多。",
          ],
        },
        {
          heading: "搭配站內工具",
          body: ["AI 提出的解碼步驟或 payload，可以用這些工具在本機快速驗證，不必把資料再送出去。"],
          tools: ["layered-decoder", "recipe-chain", "http-message-parser", "jwt-decoder", "regex-tester", "cyclic-pattern"],
        },
      ],
      faq: [
        { question: "AI 會取代滲透測試人員嗎？", answer: "短期內比較像是讓有經驗的人更快。範圍判斷、風險取捨、驗證結果和對客戶負責，仍然需要人來做。" },
        { question: "可以讓 AI 代理直接掃描公司的正式環境嗎？", answer: "只有在取得書面授權、明確限制範圍並設好人工確認與速率限制時才考慮。多數情況建議先在測試環境驗證流程。" },
        { question: "用本機模型會比較安全嗎？", answer: "本機模型不會把資料送到外部，適合處理敏感內容，但能力通常較弱。依資料敏感程度和合約要求選擇。" },
      ],
    },
    en: {
      title: "LLM-Assisted Penetration Testing: What It Can Do and How to Use It Safely",
      description: "What LLMs do well in penetration testing and CTFs, example prompts, safe agent settings, and risks such as hallucination and prompt injection.",
      lead: "LLMs have become much better at CTFs and finding vulnerabilities, and many testers now treat them as a co-pilot. They are not a one-click exploit button: used well they save hours; used carelessly they scan systems out of scope or send client data to the cloud. This guide covers practical uses and the lines you must hold.",
      sections: [
        {
          heading: "First: authorization always comes first",
          body: [
            "Using AI does not change your legal responsibility. Test only your own systems, CTF challenges, practice platforms such as Hack The Box and TryHackMe, or targets you have written authorization for. When an AI agent runs commands, hard-code the scope; it will not decide on its own which hosts are off limits.",
          ],
        },
        {
          heading: "Five things LLMs genuinely do well",
          body: ["Rather than expecting full automation, put them where there is a lot to read and write:"],
          list: [
            "Interpreting tool output: paste nmap, gobuster or error output and ask for highlights and what to check next",
            "Reading code for bugs: paste web application code and ask for injection points or missing authorization checks",
            "Writing scripts: pwntools skeletons, decoding pipelines and one-off Python for data wrangling",
            "Explaining unfamiliar technology: protocols, file formats or frameworks you meet for the first time",
            "Writing reports: turning notes into findings, reproduction steps and remediation advice",
          ],
        },
        {
          heading: "Example prompts",
          body: ["More context gives better answers. Remove real credentials, tokens and client names first."],
          code: "# Interpreting a scan\nBelow is nmap output from a test machine I own, within my authorized scope.\nRank the open services by risk and explain what to check next for each.\nList checks only; do not give steps for attacking unauthorized targets.\n<paste nmap -sV output>\n\n# Code review\nThis is PHP login code. Point out possible SQL injection,\nauthentication bypass or session issues, and how to fix them.\n<paste code>",
        },
        {
          heading: "Agent mode: safe settings when AI runs commands",
          body: [
            "Today's AI agents can run commands, read results and choose the next step. That is efficient, and it needs guardrails. At a minimum:",
          ],
          list: [
            "Run them in an isolated VM or container whose network reaches only the authorized targets",
            "Require human approval for anything that changes target state: writes, deletes, uploads, brute force",
            "Rate-limit requests so the agent cannot flood a service",
            "Keep a full command log so you can account for every action",
            "Never give an agent production credentials",
          ],
        },
        {
          heading: "The four risks that matter most",
          body: ["These are where things actually go wrong."],
          list: [
            "Hallucination: invented CVEs, tool options or vulnerability details. Verify every conclusion by testing",
            "Prompt injection: target pages, files or error messages may contain text such as “ignore previous instructions”. An agent that reads it can be steered, one of the biggest risks for AI agents",
            "Data leakage: pasting client code, logs or findings into a cloud model may breach confidentiality agreements. Check contracts and company policy first",
            "Overconfidence: a confident answer is not a correct one, especially a conclusion that “there is no vulnerability here”",
          ],
        },
        {
          heading: "Can I use AI in CTF competitions?",
          body: [
            "It depends on each event's rules. Some allow it, some restrict how it is used and some ban it. Read the rules before the event and ask the organizers if unsure. For practice, asking it to explain the principle behind a challenge teaches far more than asking for the answer.",
          ],
        },
        {
          heading: "Pair it with the tools here",
          body: ["Check decoding steps or payloads an AI suggests with these local tools, without sending your data anywhere else."],
          tools: ["layered-decoder", "recipe-chain", "http-message-parser", "jwt-decoder", "regex-tester", "cyclic-pattern"],
        },
      ],
      faq: [
        { question: "Will AI replace penetration testers?", answer: "For now it mostly makes experienced people faster. Scoping, risk judgement, verifying results and accountability to clients still need a person." },
        { question: "Can an AI agent scan our production environment directly?", answer: "Only with written authorization, a strictly limited scope, human approval steps and rate limits. In most cases, validate the workflow in a test environment first." },
        { question: "Are local models safer?", answer: "Local models keep data on your machine, which suits sensitive material, but they are usually less capable. Choose based on data sensitivity and contractual requirements." },
      ],
    },
  },
  {
    slug: "identify-encoding",
    icon: "🔤",
    published: "2026-10-24",
    updated: "2026-11-27",
    tools: ["layered-decoder", "base64-codec", "base-family-codec", "url-codec", "unicode-escape-codec", "compression-codec", "hash-identifier", "recipe-chain"],
    zh: {
      title: "辨識字串編碼：Base64、Hex、URL 與其他格式",
      description: "從字元、長度和前綴判斷編碼候選，並用解碼結果確認。",
      lead: "同一串文字可能符合多種格式。字元表、長度與前綴只能提供線索；解碼後還要檢查內容是否合理，必要時重新編碼比對。",
      sections: [
        {
          heading: "第一步：看字元集",
          body: ["不同編碼使用的字元不一樣，這是最快的判斷方式："],
          list: [
            "Hex：只有 0–9、a–f（或 A–F），長度是偶數，例如 `666c6167`",
            "Base64：A–Z、a–z、0–9、+、/，結尾可能有一或兩個 =；URL-safe 版本把 +/ 換成 -_",
            "Base32：A–Z 與 2–7，常以 = 補齊到 8 的倍數，TOTP Secret 就是這種格式",
            "Base58：沒有 0、O、I、l 這些容易混淆的字元，常見於比特幣位址",
            "Ascii85：使用大量標點符號，有時包在 `<~` 與 `~>` 之間",
            "URL 編碼：出現 `%2F`、`%20` 這種百分比加兩位十六進位",
            "Unicode 跳脫：`\\u0066`、`\\x66` 或 `&#102;`",
          ],
          tools: ["base64-codec", "base-family-codec", "url-codec", "unicode-escape-codec"],
        },
        {
          heading: "第二步：看長度",
          body: [
            "Base64 的長度通常是 4 的倍數，Base32 是 8 的倍數。長度剛好是 32、40、64 或 128 個十六進位字元時要小心：那很可能是 MD5、SHA-1、SHA-256 或 SHA-512 雜湊值，而雜湊是單向的，無法「解碼」。",
          ],
          tools: ["hash-identifier"],
        },
        {
          heading: "第三步：看開頭特徵",
          body: [
            "某些開頭幾乎可以直接判定內容：Base64 的 `eyJ` 解開是 `{\"`，代表 JSON（JWT 就是三段這樣的字串）；`eJ` 開頭是 zlib 壓縮；`H4sI` 開頭是 gzip；`iVBOR` 是 PNG 圖片；`UEsDB` 是 ZIP 檔；`JVBER` 是 PDF。",
          ],
          tools: ["compression-codec", "jwt-decoder"],
        },
        {
          heading: "多層編碼怎麼辦？",
          body: [
            "惡意程式與 CTF 題目常把編碼疊好幾層，例如 URL 編碼包住 Base64，Base64 裡又是 Hex。多層編碼解碼器會自動逐層嘗試並記錄每一步；如果中間還需要 XOR 或解壓縮，就改用 配方工作區自己排順序。",
          ],
          tools: ["layered-decoder", "recipe-chain"],
        },
        {
          heading: "常見誤判",
          body: [
            "純數字或十六進位字串也可能符合 Base64 字元規則。可讀性不足以判定格式；應比對資料來源、解碼後的位元組與重新編碼的結果。若輸出不是文字，可用 Hex 檢查檔頭，判斷是否為壓縮檔、圖片或其他二進位資料。",
          ],
          tools: ["hex-viewer", "file-signature-checker"],
        },
      ],
      faq: [
        { question: "編碼和加密有什麼不同？", answer: "編碼只是換一種表示方式，任何人都能還原；加密需要金鑰才能解開。Base64 不是加密，不應該用來保護密碼或機敏資料。" },
        { question: "為什麼 Base64 解出來是亂碼？", answer: "可能是解錯格式、資料不完整，或原始內容本來就是二進位（壓縮檔、圖片、加密資料）。檢查開頭的 Magic Bytes 通常就能知道是哪一種。" },
        { question: "MD5 可以解碼嗎？", answer: "不行。MD5、SHA 系列是雜湊函式，設計上無法反推原文。網路上的「MD5 解密」其實是查詢預先算好的對照表。" },
      ],
    },
    en: {
      title: "Identifying Encodings: Base64, Hex, URL and Other Formats",
      description: "Use characters, length and prefixes to suggest a format, then check the decoded result.",
      lead: "A string may fit several formats. Its alphabet, length and prefix offer clues; check whether the decoded bytes make sense and re-encode them when needed.",
      sections: [
        {
          heading: "Check 1: the character set",
          body: ["Each encoding uses a different alphabet, which makes this the fastest check:"],
          list: [
            "Hex: only 0–9 and a–f (or A–F), even length — e.g. `666c6167`",
            "Base64: A–Z, a–z, 0–9, + and /, possibly ending in one or two =; the URL-safe variant uses - and _ instead of + and /",
            "Base32: A–Z and 2–7, often padded with = to a multiple of 8 — TOTP secrets use it",
            "Base58: no easily confused characters like 0, O, I and l; common in Bitcoin addresses",
            "Ascii85: lots of punctuation, sometimes wrapped in `<~` and `~>`",
            "URL encoding: percent signs followed by two hex digits, like `%2F` or `%20`",
            "Unicode escapes: `\\u0066`, `\\x66` or `&#102;`",
          ],
          tools: ["base64-codec", "base-family-codec", "url-codec", "unicode-escape-codec"],
        },
        {
          heading: "Check 2: the length",
          body: [
            "Base64 length is usually a multiple of 4 and Base32 a multiple of 8. Be careful with exactly 32, 40, 64 or 128 hex characters: that's likely an MD5, SHA-1, SHA-256 or SHA-512 hash, and hashes are one-way — they can't be decoded.",
          ],
          tools: ["hash-identifier"],
        },
        {
          heading: "Check 3: the prefix",
          body: [
            "Some prefixes practically identify the content: Base64 `eyJ` decodes to `{\"`, meaning JSON (a JWT is three of these joined by dots); `eJ` is zlib; `H4sI` is gzip; `iVBOR` is a PNG; `UEsDB` is a ZIP; `JVBER` is a PDF.",
          ],
          tools: ["compression-codec", "jwt-decoder"],
        },
        {
          heading: "What about multiple layers?",
          body: [
            "Malware and CTF challenges often stack encodings — URL encoding around Base64 around hex, for example. The layered decoder tries each layer automatically and records every step. If you also need XOR or decompression along the way, build the order yourself with the recipe workspace.",
          ],
          tools: ["layered-decoder", "recipe-chain"],
        },
        {
          heading: "Common false positives",
          body: [
            "Numeric and hexadecimal strings may also satisfy Base64 character rules. Readability does not establish the format: compare the source context, decoded bytes and re-encoded result. Non-text output may be compressed data, an image or other binary content; inspect its header in a hex view.",
          ],
          tools: ["hex-viewer", "file-signature-checker"],
        },
      ],
      faq: [
        { question: "What's the difference between encoding and encryption?", answer: "Encoding is just another representation that anyone can reverse; encryption needs a key. Base64 isn't encryption and shouldn't be used to protect passwords or sensitive data." },
        { question: "Why does my Base64 decode to garbage?", answer: "You may have the wrong format or incomplete data, or the original content is binary (an archive, image or encrypted data). The magic bytes at the start usually tell you which." },
        { question: "Can MD5 be decoded?", answer: "No. MD5 and the SHA family are hash functions designed so the input can't be recovered. Online \"MD5 decrypters\" just look the hash up in precomputed tables." },
      ],
    },
  },
  {
    slug: "photo-exif-location",
    icon: "📍",
    published: "2026-10-24",
    updated: "2026-11-27",
    tools: ["exif-viewer", "hidden-data-scanner", "file-signature-checker"],
    zh: {
      title: "檢查照片的 EXIF 與 GPS 資料",
      description: "查看拍攝位置、時間與裝置資訊，並在分享 JPEG 前移除中繼資料。",
      lead: "照片是否記錄 GPS，取決於裝置、權限與拍攝設定。原始檔可能保留這些資訊，轉傳或平台處理後也可能被移除；請檢查實際要分享的那一份檔案。",
      sections: [
        {
          heading: "EXIF 會記錄哪些資訊？",
          body: ["EXIF 是相機與手機寫在 JPEG、HEIC、PNG、WebP 等圖片裡的中繼資料，常見欄位包括："],
          list: ["GPS 經緯度與海拔，精確到幾公尺", "拍攝日期時間與時區", "手機或相機品牌、型號、鏡頭與序號", "編輯軟體名稱，有時還有作者與版權資訊", "縮圖：即使裁切過原圖，舊縮圖可能仍保留原始畫面"],
        },
        {
          heading: "如何檢查照片有沒有 GPS？",
          body: [
            "把照片拖進 EXIF 中繼資料檢視工具，它會在瀏覽器裡直接讀取檔案，不會上傳。如果照片含有位置資訊，工具會顯示經緯度並提供地圖連結，讓你確認洩漏的精確程度。",
          ],
          tools: ["exif-viewer"],
        },
        {
          heading: "分享前如何移除？",
          body: ["幾種常見做法："],
          list: [
            "用本站的 EXIF 工具下載「移除中繼資料的 JPEG」，會刪除 EXIF、GPS、XMP 與註解區段，但保留影像內容",
            "iPhone：分享時點「選項」，關閉「位置」",
            "Android：在相機設定中關閉「位置標籤」，之後拍的照片就不會記錄 GPS",
            "截圖再分享也能去除大部分中繼資料，但畫質會下降",
          ],
          tools: ["exif-viewer"],
        },
        {
          heading: "OSINT 與鑑識上的用途",
          body: [
            "反過來說，EXIF 也是調查與 OSINT 的重要線索：比對拍攝時間與手機型號可以驗證照片真偽，GPS 能協助確認事件地點。CTF 的 Forensics 題也常把 flag 藏在 ImageDescription、UserComment 或 XMP 欄位裡。",
            "若照片結尾還接了其他資料（例如壓縮檔），可以用隱藏資料掃描器檢查。",
          ],
          tools: ["hidden-data-scanner"],
        },
      ],
      faq: [
        { question: "傳到 LINE 或 Facebook 的照片會保留 GPS 嗎？", answer: "多數社群與通訊平台在壓縮照片時會移除 EXIF，但以「原始檔」或文件方式傳送時通常會保留。平台政策可能變動，最保險的做法是分享前自己檢查並移除。" },
        { question: "用這個工具檢查會上傳照片嗎？", answer: "不會。照片只在你的瀏覽器裡解析，不會送到任何伺服器。" },
        { question: "PNG 也有 EXIF 嗎？", answer: "有。PNG 可以用 eXIf 區塊儲存 EXIF，也常用 tEXt、iTXt 文字區塊記錄軟體與說明資訊。" },
      ],
    },
    en: {
      title: "Checking Photo EXIF and GPS Data",
      description: "Inspect location, capture time and device information, and remove metadata before sharing a JPEG.",
      lead: "GPS recording depends on the device, permissions and camera settings. Originals may retain it, while processing or sharing may remove it. Inspect the actual file you intend to send.",
      sections: [
        {
          heading: "What does EXIF record?",
          body: ["EXIF is metadata that cameras and phones embed in JPEG, HEIC, PNG and WebP images. Common fields include:"],
          list: ["GPS latitude, longitude and altitude, accurate to a few meters", "Capture date, time and time zone", "Phone or camera make, model, lens and serial number", "Editing software, sometimes with author and copyright", "Thumbnails: even after cropping, an old thumbnail may still show the original picture"],
        },
        {
          heading: "How to check a photo for GPS",
          body: [
            "Drop the photo into the EXIF metadata viewer. It reads the file directly in your browser without uploading it. If the photo contains a location, the tool shows the coordinates with a map link so you can see exactly how precise the leak is.",
          ],
          tools: ["exif-viewer"],
        },
        {
          heading: "How to remove it before sharing",
          body: ["A few common options:"],
          list: [
            "Use the EXIF tool's \"Download JPEG without metadata\" to drop the EXIF, GPS, XMP and comment segments while keeping the image",
            "iPhone: tap Options when sharing and turn off Location",
            "Android: turn off location tags in the camera settings so new photos don't record GPS",
            "Screenshotting a photo removes most metadata too, at some cost in quality",
          ],
          tools: ["exif-viewer"],
        },
        {
          heading: "Uses in OSINT and forensics",
          body: [
            "On the flip side, EXIF is a valuable lead in investigations and OSINT: capture times and device models help verify a photo, and GPS can confirm where something happened. CTF forensics challenges also like to hide flags in ImageDescription, UserComment or XMP.",
            "If extra data such as an archive is appended to the image, check it with the hidden data scanner.",
          ],
          tools: ["hidden-data-scanner"],
        },
      ],
      faq: [
        { question: "Do photos sent through messaging apps keep GPS?", answer: "Most social and messaging platforms strip EXIF when they compress photos, but sending the original file or a document usually keeps it. Policies change, so the safest approach is to check and remove it yourself before sharing." },
        { question: "Does checking a photo here upload it?", answer: "No. The photo is parsed only in your browser and never sent to a server." },
        { question: "Do PNG files have EXIF?", answer: "Yes. PNG can store EXIF in an eXIf chunk and often records software and descriptions in tEXt and iTXt chunks." },
      ],
    },
  },
  {
    slug: "jwt-security-checklist",
    icon: "🔑",
    published: "2026-10-24",
    updated: "2026-11-27",
    tools: ["jwt-decoder", "jwt-signature-verifier", "jwt-forger", "password-generator", "hmac-generator", "timestamp-decoder"],
    zh: {
      title: "JWT 驗證檢查：簽章、演算法與 Claims",
      description: "檢查 JWT 的演算法限制、金鑰、有效期限與授權條件。",
      lead: "一般三段式已簽章 JWT 的 Header 與 Payload 可以直接讀取。伺服器需要驗證簽章，並檢查有效時間、簽發者、使用對象及權限，才能決定是否接受。",
      sections: [
        {
          heading: "先理解 JWT 的結構",
          body: [
            "JWT 由三段以 . 連接的 Base64URL 字串組成：Header（演算法與類型）、Payload（使用者資料與時效）、Signature（簽章）。前兩段只是編碼，任何人都能解開閱讀，所以 Payload 不能放密碼或個資。",
          ],
          tools: ["jwt-decoder"],
        },
        {
          heading: "7 項驗證設定檢查",
          body: ["檢查你的系統是否有以下問題："],
          list: [
            "接受 `alg: none`：伺服器沒有強制指定演算法，未簽章的 Token 也能通過",
            "弱 HMAC 金鑰：HS256 使用 secret、password 這類短字串，容易被字典攻擊",
            "演算法混淆：伺服器同時支援 RS256 與 HS256，攻擊者用公鑰當 HMAC 金鑰簽章",
            "未檢查 `exp`、`nbf`：過期的 Token 仍可使用",
            "未檢查 `iss`、`aud`：其他服務簽發的 Token 也被接受",
            "Payload 放入機敏資料：Email、身分證字號或權限細節被任何人讀取",
            "沒有撤銷機制：Token 外洩後只能等它過期",
          ],
        },
        {
          heading: "如何自行檢查",
          body: [
            "用 JWT 解碼器確認 Header 的 alg 與 Payload 的 exp、iss、aud；用 JWT 簽章驗證工具確認簽章是否真的有效。在授權的測試環境中，可以用 JWT 偽造工具產生 alg=none 或修改過的 Token，確認伺服器會拒絕。",
          ],
          tools: ["jwt-decoder", "jwt-signature-verifier", "jwt-forger"],
        },
        {
          heading: "修正建議",
          body: [],
          list: [
            "在伺服器端明確指定允許的演算法，不要信任 Token Header 裡的 alg",
            "HS256 金鑰至少 32 bytes 的隨機值，可用密碼產生器產生",
            "一律驗證 exp、iss、aud，並設定合理的短時效",
            "需要撤銷時搭配短效 Access Token 與可撤銷的 Refresh Token",
          ],
          tools: ["password-generator", "timestamp-decoder"],
        },
      ],
      faq: [
        { question: "JWT 是加密的嗎？", answer: "一般的 JWT（JWS）只有簽章、沒有加密，Payload 任何人都能解碼閱讀。需要加密時要使用 JWE。" },
        { question: "在線上解碼 JWT 安全嗎？", answer: "取決於工具是否把 Token 上傳。本站的 JWT 工具全部在瀏覽器執行，不會送出 Token；但仍建議不要在共用電腦貼上有效的正式環境 Token。" },
        { question: "HS256 和 RS256 該選哪個？", answer: "單一服務內部使用時 HS256 簡單有效；需要讓多個服務驗證但只有一方簽發時，RS256 或 ES256 的公私鑰架構比較合適。" },
      ],
    },
    en: {
      title: "JWT Validation: Signatures, Algorithms and Claims",
      description: "Review algorithm restrictions, keys, expiry and authorization checks for JWTs.",
      lead: "The header and payload of an ordinary three-part signed JWT are readable. The server must check the signature, time constraints, issuer, audience and permissions before accepting it.",
      sections: [
        {
          heading: "Understand the structure first",
          body: [
            "A JWT is three Base64URL strings joined by dots: the header (algorithm and type), the payload (user data and expiry) and the signature. The first two are only encoded, so anyone can read them — never put passwords or personal data in the payload.",
          ],
          tools: ["jwt-decoder"],
        },
        {
          heading: "Seven validation checks",
          body: ["Check whether your system has any of these problems:"],
          list: [
            "Accepting `alg: none`: the server doesn't enforce an algorithm, so unsigned tokens pass",
            "Weak HMAC secrets: HS256 keyed with short strings like secret or password is open to dictionary attacks",
            "Algorithm confusion: a server supporting both RS256 and HS256 accepts tokens signed with the public key as an HMAC secret",
            "No `exp` or `nbf` checks: expired tokens keep working",
            "No `iss` or `aud` checks: tokens issued for other services are accepted",
            "Sensitive data in the payload: emails, ID numbers or permission details readable by anyone",
            "No revocation: a leaked token stays valid until it expires",
          ],
        },
        {
          heading: "How to check",
          body: [
            "Use the JWT decoder to check the header's alg and the payload's exp, iss and aud, and the signature verifier to confirm the signature is actually valid. In an authorized test environment, the JWT forger can produce alg=none or modified tokens so you can confirm the server rejects them.",
          ],
          tools: ["jwt-decoder", "jwt-signature-verifier", "jwt-forger"],
        },
        {
          heading: "How to fix them",
          body: [],
          list: [
            "Specify the allowed algorithms on the server; never trust the alg in the token header",
            "Use at least 32 random bytes for HS256 secrets — the password generator can make one",
            "Always validate exp, iss and aud, and keep lifetimes short",
            "For revocation, pair short-lived access tokens with revocable refresh tokens",
          ],
          tools: ["password-generator", "timestamp-decoder"],
        },
      ],
      faq: [
        { question: "Are JWTs encrypted?", answer: "A regular JWT (JWS) is signed, not encrypted, so anyone can decode the payload. Use JWE when you need encryption." },
        { question: "Is it safe to decode JWTs online?", answer: "It depends on whether the tool uploads the token. The JWT tools on this site run entirely in your browser and never send it anywhere — but avoid pasting live production tokens on a shared computer anyway." },
        { question: "Should I use HS256 or RS256?", answer: "HS256 is simple and effective inside a single service. When several services must verify tokens that only one party issues, a public-key scheme like RS256 or ES256 fits better." },
      ],
    },
  },
  {
    slug: "pickle-model-security",
    icon: "🧪",
    published: "2026-10-24",
    updated: "2026-11-27",
    tools: ["pickle-analyzer", "file-signature-checker", "hash-generator", "zip-inspector"],
    zh: {
      title: "Python Pickle 與模型檔的載入風險",
      description: "說明 Pickle 載入時的程式執行風險、靜態檢查方式與限制。",
      lead: "pickle.load 可能執行檔案指定的程式碼。不要用載入動作來確認陌生檔案內容；先確認來源與格式，再考慮靜態檢查或隔離分析。",
      sections: [
        {
          heading: "為什麼 pickle 不安全？",
          body: [
            "pickle 不只是資料格式，而是一個小型的堆疊機器。它可以用 GLOBAL 或 STACK_GLOBAL 匯入任何模組裡的函式，再用 REDUCE 呼叫它。這是為了重建任意 Python 物件而設計的功能，但也代表檔案可以要求在載入時呼叫 `os.system` 之類的函式。Python 官方文件也明確警告：不要 unpickle 不可信任的資料。",
          ],
        },
        {
          heading: "哪些檔案可能是 pickle？",
          body: [],
          list: [
            "PyTorch 的 `.pt`、`.pth`、`.bin`（舊版通常是內含 pickle 的 ZIP 檔）",
            "scikit-learn、joblib 匯出的 `.pkl`、`.joblib`",
            "pandas 的 `read_pickle`、各種快取與 checkpoint 檔",
            "Redis、Celery 等系統中以 pickle 序列化的訊息",
          ],
          tools: ["zip-inspector", "file-signature-checker"],
        },
        {
          heading: "如何在不執行的情況下檢查",
          body: [
            "Python Pickle 安全分析工具會像 `pickletools.dis` 一樣逐一解析 opcode，但完全不執行內容，並列出載入時會匯入的模組與函式。出現 os、subprocess、builtins.eval、exec 等項目時就是高風險。若檔案是 PyTorch 的 ZIP 格式，先用 ZIP 分析工具取出裡面的 `data.pkl` 再檢查。",
            "也建議記錄檔案的 SHA-256，並和官方發布的雜湊值比對，確認下載內容沒有被替換。",
          ],
          tools: ["pickle-analyzer", "zip-inspector", "hash-generator"],
        },
        {
          heading: "更安全的做法",
          body: [],
          list: [
            "模型權重優先使用 safetensors 格式，它只存張量，不能執行程式",
            "PyTorch 2.6 起 `torch.load` 預設 `weights_only=True`，不要為了相容性把它關掉",
            "只從可信任來源下載，並比對官方雜湊值",
            "需要處理不可信任檔案時，在隔離的容器或沙箱中進行",
          ],
        },
      ],
      faq: [
        { question: "靜態分析能保證檔案安全嗎？", answer: "不能。靜態結果只顯示可解析的 opcode 與引用，無法涵蓋所有執行行為。來源不明的檔案仍應隔離處理。" },
        { question: "JSON 比 pickle 安全嗎？", answer: "是的。JSON 只能表示資料，解析時不會執行程式。需要跨語言交換資料時，JSON、MessagePack 或 Protocol Buffers 都是較安全的選擇。" },
        { question: "分析工具會上傳我的模型嗎？", answer: "不會。檔案只在瀏覽器中解析，不會送到伺服器。單檔上限為 10 MB。" },
      ],
    },
    en: {
      title: "Python Pickle and Model Loading Risks",
      description: "How Pickle loading can execute code, what static inspection shows and where it falls short.",
      lead: "pickle.load can execute code specified by a file. Do not load an unfamiliar file merely to find out what it contains. Verify its source and format, then consider static inspection or isolated analysis.",
      sections: [
        {
          heading: "Why pickle is unsafe",
          body: [
            "Pickle isn't just a data format — it's a small stack machine. It can import any function from any module with GLOBAL or STACK_GLOBAL and call it with REDUCE. That's how it rebuilds arbitrary Python objects, but it also means a file can ask to call something like `os.system` while loading. The Python documentation warns plainly: never unpickle untrusted data.",
          ],
        },
        {
          heading: "Which files might be pickles?",
          body: [],
          list: [
            "PyTorch `.pt`, `.pth` and `.bin` files (usually a ZIP containing a pickle)",
            "`.pkl` and `.joblib` files exported by scikit-learn or joblib",
            "pandas `read_pickle` files, caches and checkpoints",
            "Messages serialized with pickle in systems like Redis or Celery",
          ],
          tools: ["zip-inspector", "file-signature-checker"],
        },
        {
          heading: "How to inspect without executing",
          body: [
            "The Python pickle analyzer walks the opcodes like `pickletools.dis` but never executes anything, and lists the modules and functions loading would import. Entries such as os, subprocess, builtins.eval or exec are high risk. If the file is a PyTorch ZIP, extract the inner `data.pkl` with the ZIP inspector first.",
            "Also record the file's SHA-256 and compare it with the published hash to make sure the download wasn't swapped.",
          ],
          tools: ["pickle-analyzer", "zip-inspector", "hash-generator"],
        },
        {
          heading: "Safer practices",
          body: [],
          list: [
            "Prefer the safetensors format for model weights — it stores tensors only and can't run code",
            "Since PyTorch 2.6, `torch.load` defaults to `weights_only=True`; don't turn it off for convenience",
            "Download only from trusted sources and compare published hashes",
            "Handle untrusted files inside an isolated container or sandbox",
          ],
        },
      ],
      faq: [
        { question: "Does static analysis guarantee a file is safe?", answer: "No. Static results show parsed opcodes and references; they cannot cover every runtime behavior. Handle files from unknown sources in isolation." },
        { question: "Is JSON safer than pickle?", answer: "Yes. JSON can only represent data and never runs code when parsed. For cross-language data exchange, JSON, MessagePack or Protocol Buffers are safer choices." },
        { question: "Does the analyzer upload my model?", answer: "No. Files are parsed only in your browser and never sent to a server. The limit is 10 MB per file." },
      ],
    },
  },
  {
    slug: "png-crc-height-ctf",
    icon: "🖼",
    published: "2026-10-24",
    updated: "2026-11-27",
    tools: ["png-crc-fixer", "hex-viewer", "hidden-data-scanner", "lsb-steganography", "exif-viewer"],
    zh: {
      title: "PNG 寬高修復：IHDR 與 CRC 的用法",
      description: "從 IHDR 與 CRC 檢查 PNG 尺寸，了解可修復與無法還原的情況。",
      lead: "部分 CTF 題目會修改 PNG 的寬高欄位，同時保留原有影像資料。這種情況可嘗試用 CRC 與資料量驗證候選尺寸；若像素已遺失，改寬高無法補回內容。",
      sections: [
        {
          heading: "PNG 的結構",
          body: [
            "PNG 檔以 8 bytes 簽章 `89 50 4E 47 0D 0A 1A 0A` 開頭，後面是一連串 chunk。每個 chunk 都包含：4 bytes 長度、4 bytes 類型、資料，以及 4 bytes CRC32。第一個 chunk 一定是 IHDR，裡面記錄寬度、高度、位元深度與色彩類型；影像資料放在 IDAT，最後以 IEND 結束。",
          ],
          tools: ["hex-viewer"],
        },
        {
          heading: "為什麼改高度會露出破綻？",
          body: [
            "IHDR 的 CRC32 是根據 chunk 類型與資料計算的。出題者修改高度時如果沒有重算 CRC，看圖軟體多半仍會顯示圖片（只是被裁切），但 CRC 已經和內容對不上。因為寬高只有 8 bytes，我們可以暴力嘗試所有可能的寬高組合，找出讓 CRC 吻合的那一組，就是原始尺寸。",
            "就算出題者連 CRC 一起重算，還有另一個線索：IDAT 解壓縮後的資料量。每一列影像資料是 1 byte 濾波器加上像素資料，用總長度除以每列長度，就能算出實際高度。",
          ],
          tools: ["png-crc-fixer"],
        },
        {
          heading: "修復步驟",
          body: [],
          list: [
            "把 PNG 拖進 PNG 寬高與 CRC 修復工具，查看 IHDR CRC 是否正確",
            "CRC 錯誤時，工具會暴力找出符合的寬高並自動填入",
            "CRC 正確但 IDAT 資料量對應的高度不同時，也會提示可能的實際高度",
            "按「修復並預覽」確認完整畫面，再下載修復後的 PNG",
          ],
          tools: ["png-crc-fixer"],
        },
        {
          heading: "其他常見的 PNG 題型",
          body: [
            "如果尺寸沒有問題，接著檢查 IEND 之後有沒有接其他檔案、tEXt 區塊裡有沒有提示，以及 LSB 位元平面是否藏了文字或 QR Code。",
          ],
          tools: ["hidden-data-scanner", "exif-viewer", "lsb-steganography"],
        },
      ],
      faq: [
        { question: "暴力搜尋寬高需要多久？", answer: "通常只會改高度，搜尋一個維度不到一秒。兩個維度都被修改時，工具會在 4096 × 4096 範圍內搜尋，也只需要幾秒。" },
        { question: "修改高度會破壞圖片嗎？", answer: "不會。影像資料完整保留在 IDAT 中，只是 IHDR 宣告的高度變小，修回正確值後就能完整顯示。" },
        { question: "JPEG 也能這樣改嗎？", answer: "JPEG 的尺寸記錄在 SOF 區段，也可以修改，但 JPEG 沒有 CRC，需要依解碼結果手動嘗試。" },
      ],
    },
    en: {
      title: "Repairing PNG Dimensions with IHDR and CRC",
      description: "Use IHDR and CRC to inspect PNG dimensions and distinguish repairable changes from missing data.",
      lead: "Some CTF challenges alter PNG dimensions while retaining the original image data. CRC and data size can help check candidate dimensions in that case. Changing dimensions cannot restore missing pixels.",
      sections: [
        {
          heading: "The PNG structure",
          body: [
            "A PNG starts with the 8-byte signature `89 50 4E 47 0D 0A 1A 0A`, followed by a series of chunks. Each chunk has a 4-byte length, a 4-byte type, the data and a 4-byte CRC32. The first chunk is always IHDR, which holds the width, height, bit depth and color type; image data lives in IDAT, and IEND closes the file.",
          ],
          tools: ["hex-viewer"],
        },
        {
          heading: "Why changing the height gives it away",
          body: [
            "The IHDR CRC32 is computed over the chunk type and data. If the author changes the height without recomputing the CRC, most viewers still show the (cropped) image, but the CRC no longer matches. Because the width and height are only 8 bytes, we can brute-force size combinations until the CRC matches — that's the original size.",
            "Even if the CRC was recomputed too, there's another clue: the size of the inflated IDAT data. Each image row is one filter byte plus the pixel data, so dividing the total length by the row length gives the real height.",
          ],
          tools: ["png-crc-fixer"],
        },
        {
          heading: "Repair steps",
          body: [],
          list: [
            "Drop the PNG into the PNG CRC & dimension fixer and check whether the IHDR CRC is valid",
            "If the CRC is wrong, the tool brute-forces the matching size and fills it in",
            "If the CRC is valid but the IDAT size implies a different height, the tool suggests it",
            "Click Repair and preview to see the full image, then download the repaired PNG",
          ],
          tools: ["png-crc-fixer"],
        },
        {
          heading: "Other common PNG challenges",
          body: [
            "If the size is fine, check for files appended after IEND, hints in tEXt chunks, and text or QR codes hidden in the LSB bit planes.",
          ],
          tools: ["hidden-data-scanner", "exif-viewer", "lsb-steganography"],
        },
      ],
      faq: [
        { question: "How long does the size brute force take?", answer: "Usually only the height is changed, and searching one dimension takes under a second. If both were modified, the tool searches up to 4096 × 4096, which still takes only a few seconds." },
        { question: "Does changing the height damage the image?", answer: "No. The image data stays intact in IDAT; only the height declared in IHDR is smaller. Restore the correct value and the full image shows again." },
        { question: "Can JPEGs be modified the same way?", answer: "A JPEG's size lives in its SOF segment and can be changed too, but JPEG has no CRC, so you have to try values and check the decoded result by hand." },
      ],
    },
  },
  {
    slug: "phishing-link-check",
    icon: "🎣",
    published: "2026-10-24",
    updated: "2026-11-27",
    tools: ["url-risk-analyzer", "url-defanger", "email-header-analyzer", "qr-code-decoder", "ioc-extractor", "layered-decoder"],
    zh: {
      title: "不開啟連結，先檢查網址與郵件標頭",
      description: "拆解主機名稱、編碼與寄件資訊，再整理需要追查的線索。",
      lead: "先複製連結檢查主機名稱與編碼，不急著開啟。靜態分析能找出部分可疑寫法，但無法確認重新導向、網頁內容或網站當下是否安全。",
      sections: [
        {
          heading: "先看真正的網域",
          body: [
            "網址中真正決定前往哪裡的是 `://` 之後、第一個 `/` 之前的主機名稱，而且要從右往左讀。`https://secure.bank.example.evil.test/login` 真正的網域是 `evil.test`，前面的字只是子網域，任何人都能取。",
          ],
          tools: ["url-risk-analyzer"],
        },
        {
          heading: "常見的釣魚手法",
          body: [],
          list: [
            "帳密嵌入：`https://bank.com@evil.test/`，@ 前面的字會被忽略",
            "同形字與 Punycode：用西里爾字母 а 取代英文 a，網址顯示為 `xn--` 開頭",
            "直接使用 IP 位址或非標準 Port",
            "短網址與多層轉址，隱藏最終目的地",
            "把連結藏在 QR Code 裡（Quishing），繞過郵件過濾",
            "網址參數裡藏著經過 URL 或 Base64 編碼的目標網址",
          ],
          tools: ["url-risk-analyzer", "qr-code-decoder", "layered-decoder"],
        },
        {
          heading: "檢查郵件本身",
          body: [
            "如果連結來自 Email，檢查郵件標頭裡的 SPF、DKIM 與 DMARC 結果，以及 From、Reply-To、Return-Path 是否一致。顯示名稱可以隨便寫，但這些技術欄位比較難偽造。",
          ],
          tools: ["email-header-analyzer"],
        },
        {
          heading: "安全地回報與分享",
          body: [
            "把可疑網址貼到聊天群組或工單時，先做 defang（例如把 `https://` 改成 `hxxps://`、`.` 改成 `[.]`），避免別人誤點或系統自動預覽。整理事件時，可以用 IOC 擷取工具一次抓出內文中的網址、網域、IP 與雜湊值。",
          ],
          tools: ["url-defanger", "ioc-extractor"],
        },
        {
          heading: "不小心點開了怎麼辦？",
          body: [],
          list: [
            "沒有輸入任何資料：關閉分頁，清除瀏覽器下載的檔案",
            "輸入了帳號密碼：立即到官方網站（不要用郵件裡的連結）修改密碼，並開啟兩步驟驗證",
            "輸入了信用卡資料：聯絡發卡銀行停卡",
            "公司設備：立刻通報資安或 IT 團隊",
          ],
        },
      ],
      faq: [
        { question: "網址有 HTTPS 鎖頭就安全嗎？", answer: "不一定。HTTPS 只代表連線有加密，釣魚網站也能免費取得憑證。真正要確認的是網域是否為官方網域。" },
        { question: "用這些工具分析網址會連到該網站嗎？", answer: "不會。工具只在瀏覽器中拆解網址字串，不會發出任何連線，可以安全地分析惡意連結。" },
        { question: "什麼是 defang？", answer: "Defang 是把網址改成無法直接點擊的格式，例如 hxxps://evil[.]com，方便在報告與聊天中安全分享。" },
      ],
    },
    en: {
      title: "Inspecting Links and Email Headers Before Opening Them",
      description: "Examine hostnames, encoding and sender information, then organize findings for investigation.",
      lead: "Copy the link and inspect its hostname and encoding before opening it. Static analysis can reveal suspicious notation, but cannot establish redirect destinations, page contents or current safety.",
      sections: [
        {
          heading: "Find the real domain first",
          body: [
            "What actually decides where a URL goes is the host name between `://` and the first `/`, read from right to left. The real domain of `https://secure.bank.example.evil.test/login` is `evil.test`; everything before it is a subdomain anyone can choose.",
          ],
          tools: ["url-risk-analyzer"],
        },
        {
          heading: "Common phishing tricks",
          body: [],
          list: [
            "Embedded credentials: in `https://bank.com@evil.test/`, everything before @ is ignored",
            "Look-alike characters and Punycode: a Cyrillic а in place of a Latin a, shown as a domain starting with `xn--`",
            "Raw IP addresses or non-standard ports",
            "Short links and redirect chains that hide the final destination",
            "Links hidden in QR codes (quishing) to slip past email filters",
            "Destination URLs hidden in parameters with URL or Base64 encoding",
          ],
          tools: ["url-risk-analyzer", "qr-code-decoder", "layered-decoder"],
        },
        {
          heading: "Check the email itself",
          body: [
            "If the link came by email, check the SPF, DKIM and DMARC results in the headers and whether From, Reply-To and Return-Path agree. Anyone can set a display name, but these technical fields are much harder to fake.",
          ],
          tools: ["email-header-analyzer"],
        },
        {
          heading: "Report and share safely",
          body: [
            "Before pasting a suspicious URL into chat or a ticket, defang it (for example `https://` to `hxxps://` and `.` to `[.]`) so nobody clicks it by accident and nothing auto-previews it. When writing up an incident, the IOC extractor pulls every URL, domain, IP and hash out of the text at once.",
          ],
          tools: ["url-defanger", "ioc-extractor"],
        },
        {
          heading: "What if you already clicked?",
          body: [],
          list: [
            "You didn't enter anything: close the tab and delete anything it downloaded",
            "You entered a username and password: change the password on the official site (not through the email link) and turn on two-factor authentication",
            "You entered card details: call your bank to block the card",
            "On a work device: report it to your security or IT team right away",
          ],
        },
      ],
      faq: [
        { question: "Is a URL with the HTTPS padlock safe?", answer: "Not necessarily. HTTPS only means the connection is encrypted, and phishing sites get free certificates too. What matters is whether the domain is the official one." },
        { question: "Do these tools connect to the site?", answer: "No. They only take the URL string apart in your browser and make no connections, so malicious links are safe to analyze." },
        { question: "What does defang mean?", answer: "Defanging rewrites a URL so it can't be clicked directly, such as hxxps://evil[.]com, making it safe to share in reports and chat." },
      ],
    },
  },
];

export const guides: Guide[] = [...topicGuides, ...cryptoTopicGuides, ...ctfToolGuides, ...cheatsheetGuides, ...cryptoCheatsheets];

export function findGuide(slug: string) {
  return guides.find((guide) => guide.slug === slug);
}

export function guidesForTool(slug: string) {
  return guides.filter((guide) => guide.tools.includes(slug));
}
