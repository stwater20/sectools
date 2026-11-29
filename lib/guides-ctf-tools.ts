// "CTF tool explainers": the command-line and desktop tools CTF players reach for,
// with commands that can be copied as-is. Rendered by the regular guide page.
import type { Guide } from "./guides.ts";

const date = "2026-11-29";

export const ctfToolGuides: Guide[] = [
  {
    slug: "binwalk-ctf",
    series: "ctf-tools",
    icon: "🧩",
    published: date,
    updated: date,
    tools: ["hidden-data-scanner", "file-signature-checker", "hex-viewer", "entropy-calculator", "zip-inspector"],
    zh: {
      title: "binwalk 教學：找出並拆開檔案裡藏的資料",
      description: "binwalk 的掃描、萃取與熵值分析指令，以及 CTF 檔案題的判讀方式。",
      lead: "拿到一張看起來很普通的圖片，怎麼看都找不到 flag？很可能是「檔案裡還藏著檔案」。這種題目，大家第一個打開的通常就是 binwalk：它會從頭掃到尾，找出藏在裡面的 ZIP、圖片或檔案系統，再幫你切出來。",
      sections: [
        {
          heading: "binwalk 在做什麼",
          body: [
            "binwalk 會從頭到尾比對檔案內容與內建的簽章資料庫，例如 ZIP 的 `50 4B 03 04`、PNG 的 `89 50 4E 47`、gzip 的 `1F 8B`。找到就回報位移（offset）與推測的格式。",
            "它找到的是「看起來像某種格式的開頭」，不保證後面的資料完整。短簽章也可能只是巧合，所以結果要再驗證。",
          ],
        },
        {
          heading: "最常用的四個指令",
          body: ["安裝：Kali 已內建；Debian／Ubuntu 用 `sudo apt install binwalk`。"],
          code: "# 掃描：列出找到的格式與位移\nbinwalk challenge.png\n\n# 萃取：把能辨識的內容切出來\nbinwalk -e challenge.png\n\n# 遞迴萃取：解出來的東西裡面還有東西時使用\nbinwalk -Me firmware.bin\n\n# 熵值圖：找出加密或壓縮的區段\nbinwalk -E firmware.bin",
          list: ["binwalk 2.x 會把結果放在 `_檔名.extracted/` 資料夾", "binwalk 3（Rust 改寫版）改放在 `extractions/`，部分參數不同，以 `binwalk -h` 為準"],
        },
        {
          heading: "CTF 解題流程",
          body: [
            "先用 `file` 確認主檔案類型，再跑 `binwalk` 看有沒有附加資料。如果在圖片結尾後面看到 Zip archive data，就是典型的「圖片接壓縮檔」題。",
            "`-e` 沒有切出東西時，可以用 `dd` 依位移手動切：位移 12345 開始的內容是 `dd if=challenge.png of=out.zip bs=1 skip=12345`。切出來的 ZIP 若要求密碼，先檢查是不是偽加密。",
          ],
          list: ["`file challenge.png` → 確認主格式", "`binwalk challenge.png` → 看附加資料的位移", "`binwalk -e` 或 `dd` → 切出內容", "對切出的檔案重複以上步驟"],
        },
        {
          heading: "容易踩雷的地方",
          body: ["下面這些狀況，會讓 binwalk 看起來「什麼都沒找到」，或是「找到一大堆」。"],
          list: [
            "結果出現一堆 LZMA、Copyright string 之類的項目：多半是誤判，先看位移是否落在合理位置",
            "資料經過 XOR 或加密：簽章被打亂，binwalk 找不到，改看熵值圖與 Hex",
            "萃取出的檔案名稱是位移（例如 `3039.zip`），不是原始檔名",
            "以 root 執行萃取時，舊版會拒絕執行外部解壓程式，需要加 `--run-as=root`",
          ],
        },
        {
          heading: "不想安裝時：用瀏覽器先看一眼",
          body: ["檔案隱藏資料掃描器會在本機找出內嵌簽章與檔尾資料，並能直接下載切出的檔案；檔案簽章辨識器與 Hex Viewer 可確認位移附近的位元組。"],
          tools: ["hidden-data-scanner", "file-signature-checker", "hex-viewer", "zip-inspector"],
        },
      ],
      faq: [
        { question: "binwalk 和 foremost 有什麼不同？", answer: "binwalk 依簽章掃描並萃取，擅長韌體與嵌入檔；foremost 依檔頭與檔尾「雕刻」出檔案，常用於磁碟映像。兩者可以互相補充。" },
        { question: "binwalk -e 沒有輸出檔案怎麼辦？", answer: "確認系統有對應的解壓工具（例如 unzip、7z、sasquatch），或直接用 dd 依位移切出，再交給對應工具處理。" },
      ],
    },
    en: {
      title: "binwalk for CTF: Find and Extract Embedded Data",
      description: "binwalk scan, extraction and entropy commands, and how to read the results in CTF file challenges.",
      lead: "An image with a ZIP appended, firmware with a filesystem inside: when a file hides another file, binwalk is usually the first tool to open. It scans for known format signatures and carves out what it finds.",
      sections: [
        {
          heading: "What binwalk does",
          body: [
            "binwalk compares the file against a signature database, such as `50 4B 03 04` for ZIP, `89 50 4E 47` for PNG and `1F 8B` for gzip, and reports each offset with its likely format.",
            "A match means something looks like the start of a format, not that the data is complete. Short signatures can match by chance, so verify the results.",
          ],
        },
        {
          heading: "The four commands you will use most",
          body: ["Install: preinstalled on Kali; on Debian or Ubuntu run `sudo apt install binwalk`."],
          code: "# Scan: list formats and offsets\nbinwalk challenge.png\n\n# Extract recognized content\nbinwalk -e challenge.png\n\n# Recursive extraction for nested content\nbinwalk -Me firmware.bin\n\n# Entropy plot: find encrypted or compressed regions\nbinwalk -E firmware.bin",
          list: ["binwalk 2.x writes results to `_filename.extracted/`", "binwalk 3 (the Rust rewrite) uses `extractions/` and changes some options; check `binwalk -h`"],
        },
        {
          heading: "A CTF workflow",
          body: [
            "Run `file` to confirm the main type, then `binwalk` to look for appended data. Zip archive data after the end of an image is the classic “image plus archive” challenge.",
            "If `-e` extracts nothing, carve by offset with `dd`: content starting at offset 12345 is `dd if=challenge.png of=out.zip bs=1 skip=12345`. If the ZIP asks for a password, check for fake encryption first.",
          ],
          list: ["`file challenge.png` → confirm the format", "`binwalk challenge.png` → find appended data offsets", "`binwalk -e` or `dd` → carve the content", "Repeat on whatever comes out"],
        },
        {
          heading: "Common pitfalls",
          body: ["These make binwalk look as if it found nothing, or far too much."],
          list: [
            "Many LZMA or copyright string hits: usually false positives. Check whether the offsets make sense",
            "XORed or encrypted data scrambles signatures. Look at the entropy plot and the hex instead",
            "Carved files are named by offset (such as `3039.zip`), not by their original names",
            "Older versions refuse to run external extractors as root unless you add `--run-as=root`",
          ],
        },
        {
          heading: "Without installing anything",
          body: ["The hidden data scanner finds embedded signatures and trailing data locally and lets you download the carved file. Use the file signature checker and hex viewer to inspect bytes around an offset."],
          tools: ["hidden-data-scanner", "file-signature-checker", "hex-viewer", "zip-inspector"],
        },
      ],
      faq: [
        { question: "How is binwalk different from foremost?", answer: "binwalk scans and extracts by signature and suits firmware and embedded files. foremost carves files by header and footer and is common for disk images. They complement each other." },
        { question: "binwalk -e produced no files. What now?", answer: "Make sure the matching extractor (unzip, 7z, sasquatch) is installed, or carve with dd at the reported offset and open the result with the right tool." },
      ],
    },
  },
  {
    slug: "wireshark-ctf",
    series: "ctf-tools",
    icon: "🦈",
    published: date,
    updated: date,
    tools: ["pcap-summary-analyzer", "dns-message-decoder", "http-message-parser", "base64-codec"],
    zh: {
      title: "Wireshark CTF 教學：篩選器、追蹤串流與匯出檔案",
      description: "封包分析題最常用的 Wireshark 顯示篩選器、Follow Stream、Export Objects 與 tshark 指令。",
      lead: "流量題拿到的是一包 .pcap 檔，幾千個封包一打開很容易眼花。其實答案通常就藏在某個 HTTP 回應、一段 DNS 查詢，或使用者敲過的鍵盤裡。用 Wireshark 的訣竅不是每個封包都看懂，而是先把範圍縮小。",
      sections: [
        {
          heading: "先看全貌：統計功能",
          body: [
            "開檔後不要急著往下捲。先開「Statistics → Protocol Hierarchy」看有哪些協定，再開「Statistics → Conversations」看誰跟誰傳了最多資料。少見的協定或資料量特別大的連線，通常就是題目重點。",
          ],
        },
        {
          heading: "最常用的顯示篩選器",
          body: ["在上方篩選列輸入，按 Enter 套用。欄位名稱打錯時篩選列會變紅。"],
          code: "http.request                      # 所有 HTTP 請求\nhttp.request.method == \"POST\"     # 只看 POST（常有登入帳密）\nframe contains \"flag\"             # 封包內容含 flag 字樣\nip.addr == 10.0.0.5               # 與某主機相關的流量\ntcp.stream eq 3                   # 第 3 條 TCP 連線\ndns.qry.name contains \"example\"   # DNS 查詢名稱\nftp || ftp-data                   # FTP 指令與傳輸內容",
        },
        {
          heading: "把內容拿出來",
          body: [
            "對封包按右鍵選「Follow → TCP Stream」，可以看到整段對話的文字內容，適合看 HTTP、FTP、Telnet 這類明文協定。",
            "「File → Export Objects → HTTP」會列出透過 HTTP 傳輸的檔案，可以直接存檔；SMB、TFTP、IMF（Email）也有對應選項。",
          ],
          list: ["HTTPS 流量看不到內容是正常的；題目若附上 SSL key log 檔，到 Preferences → Protocols → TLS 設定後才能解密", "USB 鍵盤題：篩選 `usb.capdata` 或 `usbhid.data`，每筆的第 3 個 byte 是按鍵代碼"],
        },
        {
          heading: "用 tshark 批次擷取",
          body: ["欄位很多時，用命令列版本 tshark 把需要的欄位直接印出來，再交給其他工具處理。"],
          code: "# 列出所有 HTTP 請求的主機與路徑\ntshark -r capture.pcap -Y \"http.request\" -T fields -e http.host -e http.request.uri\n\n# 擷取 DNS 查詢名稱（DNS 外洩題常用）\ntshark -r capture.pcap -Y \"dns.flags.response == 0\" -T fields -e dns.qry.name",
        },
        {
          heading: "容易踩雷的地方",
          body: ["Wireshark 本身很少出錯，通常是看錯地方。"],
          list: [
            "非標準連接埠上的 HTTP 不會被自動辨識，請對封包按右鍵「Decode As…」指定協定",
            "DNS 子網域裡的長字串可能是 Base32／Hex 編碼的外洩資料，要依序串起來再解",
            "時間欄預設是相對時間，比對日誌時改成「View → Time Display Format → UTC」",
          ],
        },
        {
          heading: "在瀏覽器裡先做初步檢查",
          body: ["PCAP 封包摘要分析器能列出協定分布、主機與前 200 筆封包；單一 DNS 訊息或 HTTP 請求，可以分別用 DNS 封包解碼器與 HTTP 訊息解析器拆開。"],
          tools: ["pcap-summary-analyzer", "dns-message-decoder", "http-message-parser"],
        },
      ],
      faq: [
        { question: "pcapng 和 pcap 有什麼差別？", answer: "pcapng 是 Wireshark 預設的新格式，可以記錄多個介面與註解；pcap 是較舊、相容性最高的格式。需要時可用「另存新檔」轉換。" },
        { question: "為什麼篩選 http 什麼都沒有？", answer: "流量可能是 HTTPS，或 HTTP 跑在非標準連接埠。先看 Protocol Hierarchy，再用 Decode As 指定協定。" },
      ],
    },
    en: {
      title: "Wireshark for CTF: Filters, Follow Stream and Exporting Files",
      description: "The Wireshark display filters, Follow Stream, Export Objects and tshark commands used most in packet-analysis challenges.",
      lead: "Network challenges hand you a .pcap or .pcapng file. The answer may sit in an HTTP response, a DNS query or keystrokes a user typed. The skill is not reading every packet; it is narrowing the search quickly.",
      sections: [
        {
          heading: "Start with the big picture",
          body: [
            "Before scrolling, open Statistics → Protocol Hierarchy to see which protocols appear, then Statistics → Conversations to see who exchanged the most data. Rare protocols and unusually large conversations are usually the point of the challenge.",
          ],
        },
        {
          heading: "The display filters you will use most",
          body: ["Type them in the filter bar and press Enter. The bar turns red when a field name is wrong."],
          code: "http.request                      # every HTTP request\nhttp.request.method == \"POST\"     # POSTs, often with credentials\nframe contains \"flag\"             # packets containing \"flag\"\nip.addr == 10.0.0.5               # traffic involving one host\ntcp.stream eq 3                   # the fourth TCP connection\ndns.qry.name contains \"example\"   # DNS query names\nftp || ftp-data                   # FTP commands and transfers",
        },
        {
          heading: "Getting the content out",
          body: [
            "Right-click a packet and choose Follow → TCP Stream to read the whole conversation as text. This suits clear-text protocols such as HTTP, FTP and Telnet.",
            "File → Export Objects → HTTP lists files transferred over HTTP so you can save them. SMB, TFTP and IMF (email) have the same option.",
          ],
          list: ["Unreadable HTTPS is expected. If the challenge includes an SSL key log file, set it under Preferences → Protocols → TLS to decrypt", "USB keyboard challenges: filter `usb.capdata` or `usbhid.data`; the third byte of each report is the key code"],
        },
        {
          heading: "Batch extraction with tshark",
          body: ["When there are many fields, use the command-line tshark to print exactly what you need and pipe it onward."],
          code: "# Host and path of every HTTP request\ntshark -r capture.pcap -Y \"http.request\" -T fields -e http.host -e http.request.uri\n\n# DNS query names (common in exfiltration challenges)\ntshark -r capture.pcap -Y \"dns.flags.response == 0\" -T fields -e dns.qry.name",
        },
        {
          heading: "Common pitfalls",
          body: ["Wireshark rarely gets it wrong; usually you are looking in the wrong place."],
          list: [
            "HTTP on a non-standard port is not dissected automatically. Right-click and use Decode As…",
            "Long strings in DNS subdomains may be Base32 or hex exfiltration. Concatenate them in order before decoding",
            "The time column is relative by default. Switch to View → Time Display Format → UTC when matching logs",
          ],
        },
        {
          heading: "A first look in the browser",
          body: ["The PCAP summary analyzer lists protocols, hosts and the first 200 packets. Decode a single DNS message or HTTP request with the DNS decoder and HTTP parser."],
          tools: ["pcap-summary-analyzer", "dns-message-decoder", "http-message-parser"],
        },
      ],
      faq: [
        { question: "What is the difference between pcapng and pcap?", answer: "pcapng is Wireshark's default modern format and can record several interfaces and comments. pcap is older and the most widely supported. Convert with Save As when needed." },
        { question: "Why does the http filter show nothing?", answer: "The traffic may be HTTPS, or HTTP on a non-standard port. Check Protocol Hierarchy, then use Decode As." },
      ],
    },
  },
  {
    slug: "image-steganography-tools",
    series: "ctf-tools",
    icon: "🖼️",
    published: date,
    updated: date,
    tools: ["lsb-steganography", "exif-viewer", "png-crc-fixer", "hidden-data-scanner", "string-extractor"],
    zh: {
      title: "圖片隱寫工具教學：steghide、stegseek、zsteg 與 exiftool",
      description: "依圖片格式選擇隱寫工具，附 JPEG 與 PNG 題目的檢查順序和指令。",
      lead: "圖片隱寫題最常卡在一個地方：不知道該用哪個工具。其實先看格式就能少走很多冤枉路：JPEG 和 PNG 藏資料的方式完全不同，能用的工具也不一樣。",
      sections: [
        {
          heading: "先看格式，再選工具",
          body: ["同樣是圖片，藏資料的位置差很多。以下是常見對應："],
          list: [
            "JPEG：steghide（需要密碼）、stegseek（暴力找 steghide 密碼）、outguess",
            "PNG／BMP：zsteg（LSB）、Stegsolve（看位元平面）、pngcheck（結構與 CRC）",
            "任何格式：exiftool（中繼資料）、strings（明文字串）、binwalk（附加檔案）",
          ],
        },
        {
          heading: "所有圖片都先跑一輪",
          body: ["這三個指令幾秒內就能排除最簡單的藏法。"],
          code: "exiftool image.jpg          # 註解、作者、GPS 等欄位\nstrings -n 6 image.jpg | tail   # 檔尾附加的文字\nbinwalk image.jpg           # 圖片後面接了其他檔案",
        },
        {
          heading: "JPEG：steghide 與 stegseek",
          body: [
            "steghide 把資料藏在 JPEG 的壓縮係數裡，取出時要密碼。題目沒給密碼時，先試空密碼，再用 stegseek 搭配字典檔暴力測試，速度比用腳本呼叫 steghide 快上許多。",
          ],
          code: "steghide info image.jpg                     # 看是否有嵌入資料\nsteghide extract -sf image.jpg -p \"\"       # 空密碼\nsteghide extract -sf image.jpg -p password  # 已知密碼\nstegseek image.jpg rockyou.txt              # 字典暴力破解",
        },
        {
          heading: "PNG：zsteg 與位元平面",
          body: [
            "PNG 是無損格式，最常見的是 LSB 隱寫：把資料放在像素顏色的最低位元。zsteg 會自動嘗試各種通道與位元組合，有可讀文字或已知檔頭時會標示出來。",
          ],
          code: "zsteg image.png                        # 常見組合\nzsteg -a image.png                     # 嘗試所有組合（較慢）\nzsteg -E b1,rgb,lsb,xy image.png > out.bin   # 擷取指定組合\npngcheck -v image.png                  # 檢查 chunk 與 CRC",
          list: ["`b1,rgb,lsb,xy` 的意思：每個通道取 1 個位元、依 R→G→B 順序、從最低位元開始、逐列掃描"],
        },
        {
          heading: "容易踩雷的地方",
          body: ["很多時候「解不出來」，其實是用錯工具，或圖片早就被重新壓縮過了。"],
          list: [
            "zsteg 不支援 JPEG；steghide 不支援 PNG",
            "從聊天軟體或網頁另存的圖片多半被重新壓縮，LSB 資料已經消失，請用原始檔",
            "PNG 下半部被截掉時，可能是 IHDR 高度被改小，先檢查 CRC",
            "stegseek 只能破解 steghide，對其他工具藏的資料無效",
          ],
        },
        {
          heading: "瀏覽器裡能做的檢查",
          body: ["LSB 隱寫分析可以切換 RGBA 位元平面並擷取資料；EXIF 檢視器讀中繼資料；PNG CRC 修復工具找回被改的寬高。"],
          tools: ["lsb-steganography", "exif-viewer", "png-crc-fixer", "hidden-data-scanner"],
        },
      ],
      faq: [
        { question: "steghide 顯示 could not extract any data 是什麼意思？", answer: "代表密碼錯誤，或這張圖根本沒用 steghide 藏資料。steghide 無法區分這兩種情況。" },
        { question: "Stegsolve 還需要嗎？", answer: "Stegsolve 適合用眼睛逐一檢查位元平面，找藏在圖案裡的文字。zsteg 則擅長自動找可讀資料，兩者用途不同。" },
      ],
    },
    en: {
      title: "Image Steganography Tools: steghide, stegseek, zsteg and exiftool",
      description: "Choose stego tools by image format, with a checking order and commands for JPEG and PNG challenges.",
      lead: "The usual blocker in image steganography is not knowing which tool to use. Check the format first: JPEG and PNG hide data in different ways, and the tools differ too.",
      sections: [
        {
          heading: "Pick the tool by format",
          body: ["Images hide data in very different places. The usual pairings:"],
          list: [
            "JPEG: steghide (needs a passphrase), stegseek (brute-forces steghide), outguess",
            "PNG/BMP: zsteg (LSB), Stegsolve (bit planes), pngcheck (structure and CRC)",
            "Any format: exiftool (metadata), strings (plain text), binwalk (appended files)",
          ],
        },
        {
          heading: "Run these on every image first",
          body: ["Three commands rule out the simplest tricks in seconds."],
          code: "exiftool image.jpg              # comments, author, GPS\nstrings -n 6 image.jpg | tail   # text appended at the end\nbinwalk image.jpg               # files appended after the image",
        },
        {
          heading: "JPEG: steghide and stegseek",
          body: [
            "steghide hides data in JPEG compression coefficients and needs a passphrase to extract. Without one, try an empty passphrase, then run stegseek with a wordlist. It is far faster than scripting steghide.",
          ],
          code: "steghide info image.jpg                     # check for embedded data\nsteghide extract -sf image.jpg -p \"\"       # empty passphrase\nsteghide extract -sf image.jpg -p password  # known passphrase\nstegseek image.jpg rockyou.txt              # wordlist attack",
        },
        {
          heading: "PNG: zsteg and bit planes",
          body: [
            "PNG is lossless, so LSB steganography is common: data sits in the lowest bits of pixel values. zsteg tries channel and bit combinations and flags readable text or known file headers.",
          ],
          code: "zsteg image.png                        # common combinations\nzsteg -a image.png                     # every combination (slower)\nzsteg -E b1,rgb,lsb,xy image.png > out.bin   # extract one combination\npngcheck -v image.png                  # check chunks and CRCs",
          list: ["`b1,rgb,lsb,xy` means one bit per channel, R→G→B order, least significant bit first, row by row"],
        },
        {
          heading: "Common pitfalls",
          body: ["Most “nothing found” results come from the wrong format or a recompressed image."],
          list: [
            "zsteg does not handle JPEG; steghide does not handle PNG",
            "Images saved from chat apps or web pages are usually recompressed, destroying LSB data. Use the original file",
            "If the bottom of a PNG is missing, the IHDR height may have been reduced. Check the CRC",
            "stegseek only cracks steghide and does nothing for data hidden by other tools",
          ],
        },
        {
          heading: "Checks you can run in the browser",
          body: ["The LSB analyzer switches RGBA bit planes and extracts data; the EXIF viewer reads metadata; the PNG CRC fixer recovers altered dimensions."],
          tools: ["lsb-steganography", "exif-viewer", "png-crc-fixer", "hidden-data-scanner"],
        },
      ],
      faq: [
        { question: "What does steghide's “could not extract any data” mean?", answer: "Either the passphrase is wrong or the image holds no steghide data. steghide cannot tell the two apart." },
        { question: "Do I still need Stegsolve?", answer: "Stegsolve is for visually inspecting bit planes to spot text drawn into the image. zsteg automatically searches for readable data. They serve different purposes." },
      ],
    },
  },
  {
    slug: "john-hashcat-ctf",
    series: "ctf-tools",
    icon: "🔓",
    published: date,
    updated: date,
    tools: ["hash-identifier", "hash-generator", "zip-inspector", "jwt-forger"],
    zh: {
      title: "John the Ripper 與 hashcat 教學：CTF 密碼破解入門",
      description: "辨識雜湊、轉換格式、選擇模式並用字典破解，附 ZIP 與 JWT 範例指令。",
      lead: "CTF 裡說的「破解密碼」，九成以上都是字典攻擊。出題者通常故意用了弱密碼，你要做的只有三件事：把雜湊整理成工具看得懂的格式、選對模式，然後丟 rockyou.txt 下去跑。",
      sections: [
        {
          heading: "先搞清楚手上是什麼",
          body: [
            "32 個 Hex 字元可能是 MD5 或 NTLM；`$2b$` 開頭是 bcrypt；`$6$` 是 Linux 的 SHA-512 crypt。模式選錯會永遠跑不出結果，所以先辨識類型。",
            "檔案（ZIP、RAR、PDF、SSH 私鑰）不能直接破解，要先用 John 附帶的 `*2john` 工具抽出雜湊。",
          ],
        },
        {
          heading: "John the Ripper：上手最快",
          body: ["John 能自動判斷多數格式，適合先試。"],
          code: "zip2john secret.zip > hash.txt          # 從 ZIP 抽出雜湊\njohn --wordlist=rockyou.txt hash.txt    # 字典攻擊\njohn --show hash.txt                    # 顯示已破解的結果\njohn --format=raw-md5 --wordlist=rockyou.txt md5.txt   # 指定格式",
          list: ["其他轉換工具：`rar2john`、`ssh2john`、`pdf2john`、`office2john`", "破解過的結果存在 `~/.john/john.pot`，重跑同一個雜湊不會再顯示，要用 `--show`"],
        },
        {
          heading: "hashcat：用 GPU 跑得更快",
          body: ["hashcat 要用 `-m` 指定雜湊模式、`-a` 指定攻擊方式。不確定模式時可先用 `hashcat --identify hash.txt`。"],
          code: "hashcat -m 0 -a 0 hash.txt rockyou.txt        # MD5 字典攻擊\nhashcat -m 1000 -a 0 hash.txt rockyou.txt     # NTLM\nhashcat -m 16500 -a 0 jwt.txt rockyou.txt     # JWT（HS256）的 Secret\nhashcat -m 0 -a 3 hash.txt ?d?d?d?d?d?d       # 6 位數字遮罩攻擊\nhashcat -m 0 hash.txt --show                  # 顯示結果",
          list: ["常用模式：0 MD5、100 SHA-1、1400 SHA-256、1000 NTLM、3200 bcrypt、1800 sha512crypt", "遮罩符號：`?l` 小寫、`?u` 大寫、`?d` 數字、`?s` 符號、`?a` 全部"],
        },
        {
          heading: "容易踩雷的地方",
          body: ["跑了很久都沒結果？先別急著換更大的字典，檢查一下這幾點。"],
          list: [
            "雜湊檔裡多了空白、換行或使用者名稱欄位，格式就不對",
            "加鹽雜湊要連同 salt 一起提供，格式依模式而定，參考 hashcat 官方 example hashes",
            "bcrypt、Argon2 是刻意設計得很慢的演算法，在一般電腦上大字典可能要跑很久",
            "題目通常給線索：「生日」暗示 8 位數字、「公司名加年份」暗示規則攻擊",
          ],
        },
        {
          heading: "搭配瀏覽器工具",
          body: ["Hash 類型辨識器依長度與前綴列出候選模式；ZIP 分析器能檢查是否只是偽加密，或直接用小字典測試 ZipCrypto。"],
          tools: ["hash-identifier", "zip-inspector", "jwt-forger"],
        },
      ],
      faq: [
        { question: "John 和 hashcat 該用哪一個？", answer: "John 自動辨識格式、設定簡單，適合先試；hashcat 用 GPU、速度快，適合大字典或遮罩攻擊。很多人兩個都裝。" },
        { question: "rockyou.txt 在哪裡？", answer: "Kali 的 /usr/share/wordlists/rockyou.txt.gz，解壓縮後即可使用。它是 2009 年外洩事件的真實密碼清單，CTF 題目常以它為範圍。" },
      ],
    },
    en: {
      title: "John the Ripper and hashcat: CTF Password Cracking Basics",
      description: "Identify hashes, convert formats, choose modes and run wordlist attacks, with ZIP and JWT examples.",
      lead: "“Cracking” in CTFs is almost always a wordlist attack. The challenge uses a weak password on purpose; your job is to put the hash in a format the tool understands, choose the right mode and try rockyou.txt.",
      sections: [
        {
          heading: "Know what you have",
          body: [
            "32 hex characters could be MD5 or NTLM; `$2b$` is bcrypt; `$6$` is Linux SHA-512 crypt. The wrong mode never succeeds, so identify the type first.",
            "Files such as ZIP, RAR, PDF and SSH keys cannot be cracked directly. Extract a hash first with John's `*2john` helpers.",
          ],
        },
        {
          heading: "John the Ripper: the quickest start",
          body: ["John detects most formats automatically, so try it first."],
          code: "zip2john secret.zip > hash.txt          # extract a hash from a ZIP\njohn --wordlist=rockyou.txt hash.txt    # wordlist attack\njohn --show hash.txt                    # show cracked results\njohn --format=raw-md5 --wordlist=rockyou.txt md5.txt   # force a format",
          list: ["Other converters: `rar2john`, `ssh2john`, `pdf2john`, `office2john`", "Cracked results are stored in `~/.john/john.pot`; rerunning the same hash prints nothing, so use `--show`"],
        },
        {
          heading: "hashcat: faster with a GPU",
          body: ["hashcat needs a hash mode with `-m` and an attack mode with `-a`. If unsure, run `hashcat --identify hash.txt`."],
          code: "hashcat -m 0 -a 0 hash.txt rockyou.txt        # MD5 wordlist attack\nhashcat -m 1000 -a 0 hash.txt rockyou.txt     # NTLM\nhashcat -m 16500 -a 0 jwt.txt rockyou.txt     # JWT (HS256) secret\nhashcat -m 0 -a 3 hash.txt ?d?d?d?d?d?d       # six-digit mask attack\nhashcat -m 0 hash.txt --show                  # show results",
          list: ["Common modes: 0 MD5, 100 SHA-1, 1400 SHA-256, 1000 NTLM, 3200 bcrypt, 1800 sha512crypt", "Mask charsets: `?l` lower, `?u` upper, `?d` digit, `?s` symbol, `?a` all"],
        },
        {
          heading: "Common pitfalls",
          body: ["If nothing cracks after a long run, check these before reaching for a bigger wordlist."],
          list: [
            "Stray spaces, newlines or username fields in the hash file break the format",
            "Salted hashes need the salt in the format the mode expects; see hashcat's example hashes",
            "bcrypt and Argon2 are deliberately slow, so large wordlists can take a long time on ordinary hardware",
            "Challenges usually hint at the space: “birthday” suggests eight digits; “company plus year” suggests rules",
          ],
        },
        {
          heading: "Pair them with browser tools",
          body: ["The hash identifier lists candidate modes from length and prefix. The ZIP inspector checks for fake encryption or tests ZipCrypto with a small wordlist."],
          tools: ["hash-identifier", "zip-inspector", "jwt-forger"],
        },
      ],
      faq: [
        { question: "Should I use John or hashcat?", answer: "John detects formats and is simple to start with. hashcat uses the GPU and is faster for big wordlists and masks. Many players install both." },
        { question: "Where is rockyou.txt?", answer: "On Kali it is /usr/share/wordlists/rockyou.txt.gz; decompress it first. It comes from a real 2009 breach, and CTF challenges often draw passwords from it." },
      ],
    },
  },
  {
    slug: "pwntools-tutorial",
    series: "ctf-tools",
    icon: "🐍",
    published: date,
    updated: date,
    tools: ["cyclic-pattern", "integer-packer", "base-ascii-converter"],
    zh: {
      title: "pwntools 入門：寫出第一支 Pwn 解題腳本",
      description: "用 pwntools 連線、計算 offset、打包位址與送出 payload，附完整 ret2win 範本。",
      lead: "Pwn 題要跟程式來回互動很多次：送輸入、讀輸出、再送出精心排好的位元組。每次都手動貼實在太累，pwntools 把這些重複工作都包好了，幾乎是每個 Pwn 玩家必裝的 Python 套件。",
      sections: [
        {
          heading: "安裝與檢查保護機制",
          body: ["先知道程式開了哪些保護，才知道能用哪種攻擊。"],
          code: "pip install pwntools\nchecksec ./vuln     # 或 pwn checksec ./vuln",
          list: ["NX：堆疊不可執行，不能直接跑 shellcode", "Canary：覆蓋返回位址前要先洩漏 canary", "PIE：程式位址每次不同，要先洩漏基底位址", "RELRO：Full RELRO 時不能改寫 GOT"],
        },
        {
          heading: "一支完整的 ret2win 腳本",
          body: ["程式有一個沒被呼叫的 `win` 函式，只要把返回位址蓋成它就好。這是最基本的題型，也是所有 Pwn 腳本的骨架。"],
          code: "from pwn import *\n\ncontext.binary = elf = ELF(\"./vuln\")\np = process(elf.path)          # 打遠端時改成 remote(\"host\", 1337)\n\noffset = 72                    # 用 cyclic 算出來的值\npayload = flat({offset: elf.symbols[\"win\"]})\n\np.sendlineafter(b\"> \", payload)\np.interactive()",
          list: ["`ELF()` 會讀出函式位址、GOT、PLT", "`flat()` 依 context 自動把整數打包成正確的大小端序與長度", "`interactive()` 讓你接手拿到的 shell"],
        },
        {
          heading: "算出 offset",
          body: ["送出一段 cyclic pattern 讓程式崩潰，再用崩潰時的值反查位置。"],
          code: "cyclic(200, n=8)               # 64 位元用 n=8\ncyclic_find(0x6161616161616166, n=8)   # 反查 offset\n\np64(0x401136)    # 打包成 8 bytes little-endian\nu64(leak.ljust(8, b\"\\x00\"))   # 把洩漏的位元組轉回整數",
        },
        {
          heading: "容易踩雷的地方",
          body: ["本機打得通、遠端卻失敗？多半是下面這幾個原因。"],
          list: [
            "64 位元程式呼叫 `system` 時當機：堆疊沒有 16 bytes 對齊，在 payload 前多放一個 `ret` gadget",
            "產生與反查 cyclic 時的 `n` 不一致，算出的 offset 就是錯的",
            "`sendline` 會多送一個換行，遇到 `read()` 精確讀取長度的程式要改用 `send`",
            "本機與遠端的 libc 版本不同，函式偏移也不同，請用題目提供的 libc",
          ],
        },
        {
          heading: "手邊沒有 Python 時",
          body: ["Cyclic Pattern 工具可產生樣式並反查 offset；整數 Pack 工具把位址轉成 little-endian bytes，方便核對腳本。"],
          tools: ["cyclic-pattern", "integer-packer"],
        },
      ],
      faq: [
        { question: "process 和 remote 可以共用同一支腳本嗎？", answer: "可以。常見寫法是 `p = remote(host, port) if args.REMOTE else process(elf.path)`，執行時加上 REMOTE 參數就切換到遠端。" },
        { question: "為什麼 interactive 後沒有反應？", answer: "可能 shell 已經開了只是沒有提示字元，試著輸入 `ls` 或 `id`；如果程式已經崩潰，回頭檢查 payload 與對齊。" },
      ],
    },
    en: {
      title: "pwntools Basics: Write Your First Pwn Exploit Script",
      description: "Connect, find offsets, pack addresses and send payloads with pwntools, with a complete ret2win template.",
      lead: "Pwn challenges require constant interaction with a program: send input, read output, then send carefully arranged bytes. pwntools is a Python library that handles the repetitive parts, and it is standard kit for pwn players.",
      sections: [
        {
          heading: "Install and check protections",
          body: ["Knowing which protections are on tells you which attacks are possible."],
          code: "pip install pwntools\nchecksec ./vuln     # or: pwn checksec ./vuln",
          list: ["NX: the stack is not executable, so shellcode will not run there", "Canary: leak it before overwriting the return address", "PIE: addresses change each run, so leak the base address first", "RELRO: with Full RELRO you cannot overwrite the GOT"],
        },
        {
          heading: "A complete ret2win script",
          body: ["The program has an uncalled `win` function; overwrite the return address with it. This is the most basic pattern and the skeleton of every pwn script."],
          code: "from pwn import *\n\ncontext.binary = elf = ELF(\"./vuln\")\np = process(elf.path)          # use remote(\"host\", 1337) for the server\n\noffset = 72                    # found with cyclic\npayload = flat({offset: elf.symbols[\"win\"]})\n\np.sendlineafter(b\"> \", payload)\np.interactive()",
          list: ["`ELF()` reads function addresses, the GOT and the PLT", "`flat()` packs integers with the right size and endianness for the context", "`interactive()` hands you the shell"],
        },
        {
          heading: "Finding the offset",
          body: ["Send a cyclic pattern to crash the program, then look up the crash value."],
          code: "cyclic(200, n=8)               # use n=8 on 64-bit\ncyclic_find(0x6161616161616166, n=8)   # look up the offset\n\np64(0x401136)    # pack as 8 bytes, little-endian\nu64(leak.ljust(8, b\"\\x00\"))   # turn leaked bytes back into an integer",
        },
        {
          heading: "Common pitfalls",
          body: ["When a script works locally but fails remotely, it is usually one of these."],
          list: [
            "A 64-bit program crashes inside `system`: the stack is not 16-byte aligned. Add a `ret` gadget before the call",
            "Generating and searching cyclic with different `n` values gives a wrong offset",
            "`sendline` adds a newline. Use `send` when the program reads an exact length with `read()`",
            "Local and remote libc versions differ, and so do offsets. Use the libc provided with the challenge",
          ],
        },
        {
          heading: "Without Python at hand",
          body: ["The cyclic pattern tool generates patterns and finds offsets; the integer packer turns addresses into little-endian bytes so you can check your script."],
          tools: ["cyclic-pattern", "integer-packer"],
        },
      ],
      faq: [
        { question: "Can one script handle both process and remote?", answer: "Yes. A common pattern is `p = remote(host, port) if args.REMOTE else process(elf.path)`; pass REMOTE on the command line to switch." },
        { question: "Why does nothing happen after interactive()?", answer: "The shell may be open without a prompt; type `ls` or `id`. If the program crashed instead, recheck the payload and stack alignment." },
      ],
    },
  },
  {
    slug: "gdb-pwndbg-ctf",
    series: "ctf-tools",
    icon: "🪲",
    published: date,
    updated: date,
    tools: ["cyclic-pattern", "integer-packer", "hex-viewer"],
    zh: {
      title: "GDB 與 pwndbg 教學：Pwn 題的除錯基本功",
      description: "中斷點、單步執行、查看記憶體與暫存器，以及 pwndbg 的 cyclic、telescope、vmmap 指令。",
      lead: "寫 exploit 最痛苦的，就是不知道程式當下到底發生什麼事：返回位址被蓋成什麼？堆疊上放了什麼？原生 GDB 介面很陽春，裝上 pwndbg 之後，每走一步都會自動顯示暫存器、堆疊和組合語言，除錯會輕鬆很多。",
      sections: [
        {
          heading: "安裝 pwndbg",
          body: ["pwndbg 是 GDB 的外掛，安裝後直接執行 `gdb` 就會載入。另一個常見選擇是 GEF，功能相近。"],
          code: "git clone https://github.com/pwndbg/pwndbg\ncd pwndbg && ./setup.sh\ngdb ./vuln",
        },
        {
          heading: "最常用的指令",
          body: ["多數指令都有縮寫，熟悉後操作會快很多。"],
          code: "b main            # 在 main 設中斷點\nb *0x401196       # 在指定位址設中斷點\nr                 # 執行（run）\nr < payload.bin   # 從檔案送入輸入\nni / si           # 單步執行（不進入／進入函式）\nc                 # 繼續執行到下一個中斷點\nfinish            # 執行到目前函式返回\nx/20gx $rsp       # 以 8 bytes 為單位看 20 筆堆疊內容\nx/s 0x402010      # 以字串顯示記憶體",
        },
        {
          heading: "pwndbg 額外提供的好用指令",
          body: ["這些是原生 GDB 沒有、但解題時天天用到的功能。"],
          code: "context           # 重新顯示暫存器、堆疊、反組譯\ntelescope $rsp 20 # 追蹤指標鏈，直接看到指向的字串或函式\nvmmap             # 記憶體分布，找 libc 與堆疊位址\nchecksec          # 保護機制\ncyclic 200        # 產生 pattern\ncyclic -l 0x6161616161616166   # 反查 offset",
        },
        {
          heading: "實戰：找出覆蓋返回位址的 offset",
          body: [
            "1. 執行 `cyclic 200` 並複製輸出。2. `r` 後貼上作為輸入，程式在 `ret` 崩潰。3. 64 位元程式看 `x/gx $rsp`（RIP 還沒被載入非法位址），32 位元直接看 EIP。4. 把值交給 `cyclic -l` 得到 offset。",
          ],
        },
        {
          heading: "容易踩雷的地方",
          body: ["要注意，除錯器裡的環境跟實際執行不完全一樣。"],
          list: [
            "GDB 會關閉 ASLR，所以除錯時位址固定、實際執行時會變；用 `aslr on` 模擬真實情況",
            "GDB 會加入額外的環境變數，堆疊位址會和直接執行差幾十 bytes",
            "程式有 fork 時，預設跟著父行程；需要時設定 `set follow-fork-mode child`",
            "pwntools 可用 `gdb.attach(p)` 或 `gdb.debug()` 在腳本中直接開 GDB",
          ],
        },
        {
          heading: "相關工具",
          body: ["在瀏覽器裡產生與反查 cyclic pattern，或把位址轉換成 little-endian 位元組。"],
          tools: ["cyclic-pattern", "integer-packer"],
        },
      ],
      faq: [
        { question: "pwndbg、GEF、PEDA 差在哪？", answer: "三者都是 GDB 外掛。PEDA 已很少維護；pwndbg 與 GEF 都持續更新，指令略有不同，選一個熟悉即可。" },
        { question: "為什麼中斷點下在 main 卻停不下來？", answer: "程式可能被 strip 而沒有 main 符號。改在入口點設中斷點（`starti`），或用反組譯工具找出 main 的位址後 `b *位址`。" },
      ],
    },
    en: {
      title: "GDB and pwndbg: Debugging Basics for Pwn Challenges",
      description: "Breakpoints, stepping, memory and registers, plus pwndbg's cyclic, telescope and vmmap commands.",
      lead: "Writing an exploit means seeing the program's state at a precise moment: what overwrote the return address, what sits on the stack. Plain GDB is spartan; plugins such as pwndbg show registers, stack and disassembly at every step and are the standard pwn setup.",
      sections: [
        {
          heading: "Install pwndbg",
          body: ["pwndbg is a GDB plugin that loads whenever you run `gdb`. GEF is a similar alternative."],
          code: "git clone https://github.com/pwndbg/pwndbg\ncd pwndbg && ./setup.sh\ngdb ./vuln",
        },
        {
          heading: "The commands you will use most",
          body: ["Most commands have short forms that speed things up."],
          code: "b main            # breakpoint at main\nb *0x401196       # breakpoint at an address\nr                 # run\nr < payload.bin   # run with input from a file\nni / si           # step over / into calls\nc                 # continue to the next breakpoint\nfinish            # run until the current function returns\nx/20gx $rsp       # 20 eight-byte stack values\nx/s 0x402010      # memory as a string",
        },
        {
          heading: "Extra commands from pwndbg",
          body: ["Not in plain GDB, but used in almost every challenge."],
          code: "context           # redraw registers, stack and disassembly\ntelescope $rsp 20 # follow pointer chains to strings and functions\nvmmap             # memory map: find libc and the stack\nchecksec          # protections\ncyclic 200        # generate a pattern\ncyclic -l 0x6161616161616166   # look up an offset",
        },
        {
          heading: "In practice: find the return address offset",
          body: [
            "1. Run `cyclic 200` and copy the output. 2. `r` and paste it as input; the program crashes at `ret`. 3. On 64-bit read `x/gx $rsp` (RIP never receives the bad address); on 32-bit read EIP. 4. Pass the value to `cyclic -l` for the offset.",
          ],
        },
        {
          heading: "Common pitfalls",
          body: ["The debugger environment is not identical to a real run."],
          list: [
            "GDB disables ASLR, so addresses are fixed while debugging but change in real runs. Use `aslr on` to match reality",
            "GDB adds environment variables, shifting stack addresses by tens of bytes",
            "With fork, GDB follows the parent by default. Use `set follow-fork-mode child` when needed",
            "From pwntools, `gdb.attach(p)` or `gdb.debug()` opens GDB inside your script",
          ],
        },
        {
          heading: "Related tools",
          body: ["Generate and search cyclic patterns, or convert addresses to little-endian bytes, in the browser."],
          tools: ["cyclic-pattern", "integer-packer"],
        },
      ],
      faq: [
        { question: "pwndbg, GEF or PEDA?", answer: "All three are GDB plugins. PEDA is rarely maintained now; pwndbg and GEF are active with slightly different commands. Pick one and learn it." },
        { question: "Why does a breakpoint on main never hit?", answer: "The binary may be stripped with no main symbol. Use `starti` to stop at the entry point, or find main's address in a disassembler and use `b *address`." },
      ],
    },
  },
  {
    slug: "ghidra-reverse-engineering-ctf",
    series: "ctf-tools",
    icon: "🐉",
    published: date,
    updated: date,
    tools: ["string-extractor", "xor-tool", "hex-viewer", "base-ascii-converter"],
    zh: {
      title: "Ghidra 逆向入門：用反編譯器解 CTF Reverse 題",
      description: "匯入與分析程式、找到 main、重新命名變數、搜尋字串與交叉引用，以及常見的 flag 檢查寫法。",
      lead: "Reverse 題丟給你一個執行檔，flag 的檢查邏輯就藏在裡面。Ghidra 是 NSA 開源的逆向工具，能把機器碼還原成接近 C 的程式碼，免費又夠用，很適合當作入門的第一個逆向工具。",
      sections: [
        {
          heading: "安裝與開啟第一個檔案",
          body: [
            "Ghidra 需要 Java（新版需要 JDK 21）。下載解壓後執行 `ghidraRun`，建立專案，用「File → Import File」匯入題目，雙擊開啟後按 Yes 進行自動分析，預設選項就夠用。",
          ],
        },
        {
          heading: "找到關鍵函式",
          body: [
            "左側「Symbol Tree → Functions」找 `main`。程式被 strip 時沒有 main 名稱：從 `entry` 進去，`__libc_start_main` 的第一個參數就是 main。",
            "更快的方法是從字串反推：「Search → For Strings」找 `Correct`、`Wrong` 或 `flag`，雙擊後在字串上按右鍵「References → Show References to」，就能跳到使用它的程式碼。",
          ],
        },
        {
          heading: "讓反編譯結果變好讀",
          body: ["自動分析出來的名稱像 `local_28`、`FUN_00101189`，改名後邏輯會清楚很多。"],
          list: ["`L`：重新命名變數或函式", "`Ctrl + L`：修改變數型別，例如改成 `char[32]`", "`;`：加上註解", "按住 `Ctrl` 點擊函式名稱可跳轉；`Alt + ←` 返回上一個位置"],
        },
        {
          heading: "常見的 flag 檢查寫法",
          body: ["多數入門題屬於這幾種，看出模式後通常能直接逆推。"],
          list: [
            "直接 `strcmp(input, \"flag{...}\")`：flag 就在字串裡",
            "逐字元 XOR 後和一個陣列比較：把陣列與 key 再 XOR 一次即可還原",
            "每個字元做加減或位移：把運算反過來套在目標陣列上",
            "檢查分散在多個函式：從最後的比較往回追蹤每一步運算",
          ],
          code: "# 範例：程式做 input[i] ^ 0x37 後和 target 比較\ntarget = [0x51, 0x5b, 0x56, 0x50]\nprint(bytes(b ^ 0x37 for b in target))   # b'flag'",
        },
        {
          heading: "容易踩雷的地方",
          body: ["反編譯出來的不是原始碼，有時候反而會誤導你。"],
          list: [
            "陣列常被拆成好幾個 `undefined8` 變數，記得依記憶體順序與 little-endian 重組",
            "反編譯可能漏掉被混淆或自我修改的程式碼，必要時搭配 GDB 動態觀察",
            "Python、.NET、Java 編譯的程式改用 pycdc、dnSpy、JADX 這類專用工具會更清楚",
          ],
        },
        {
          heading: "相關工具",
          body: ["檔案字串擷取器能先看執行檔裡有哪些字串；XOR 工具與進位轉換器可以驗證你逆推出來的運算。"],
          tools: ["string-extractor", "xor-tool", "base-ascii-converter"],
        },
      ],
      faq: [
        { question: "Ghidra 和 IDA 該選哪個？", answer: "IDA 是商業標準，IDA Free 有功能限制；Ghidra 完全免費且有反編譯器，對 CTF 入門來說已經足夠。" },
        { question: "反編譯結果看不懂怎麼辦？", answer: "先改名與修正型別，只追蹤和輸入有關的變數；也可以在 GDB 設中斷點，直接觀察比較前的資料。" },
      ],
    },
    en: {
      title: "Ghidra for CTF Reverse Engineering: A First Walkthrough",
      description: "Import and analyze a binary, find main, rename variables, search strings and cross-references, and recognize common flag checks.",
      lead: "Reverse challenges give you an executable with the flag check inside. Ghidra, open-sourced by the NSA, decompiles machine code into C-like code. It is free and complete, which makes it the natural first choice.",
      sections: [
        {
          heading: "Install and open your first binary",
          body: [
            "Ghidra needs Java (recent releases require JDK 21). Unzip it and run `ghidraRun`, create a project, import the challenge with File → Import File, open it and accept auto-analysis with the default options.",
          ],
        },
        {
          heading: "Find the function that matters",
          body: [
            "Look for `main` under Symbol Tree → Functions. In a stripped binary there is no main symbol: open `entry`, and the first argument to `__libc_start_main` is main.",
            "Working back from strings is often faster. Use Search → For Strings for `Correct`, `Wrong` or `flag`, then right-click the string and choose References → Show References to.",
          ],
        },
        {
          heading: "Make the decompiler output readable",
          body: ["Auto-generated names such as `local_28` and `FUN_00101189` hide the logic. Renaming helps a lot."],
          list: ["`L`: rename a variable or function", "`Ctrl + L`: retype a variable, such as `char[32]`", "`;`: add a comment", "Ctrl-click a function to jump; `Alt + ←` goes back"],
        },
        {
          heading: "Common flag-check patterns",
          body: ["Most beginner challenges follow one of these, and each can be reversed directly."],
          list: [
            "A direct `strcmp(input, \"flag{...}\")`: the flag is in the string",
            "Each character XORed and compared with an array: XOR the array with the key again",
            "Each character shifted or offset: apply the inverse operation to the target array",
            "Checks spread across several functions: trace back from the final comparison",
          ],
          code: "# Example: the program compares input[i] ^ 0x37 with target\ntarget = [0x51, 0x5b, 0x56, 0x50]\nprint(bytes(b ^ 0x37 for b in target))   # b'flag'",
        },
        {
          heading: "Common pitfalls",
          body: ["Decompiled output is not the original source and can mislead."],
          list: [
            "Arrays are often split into several `undefined8` variables. Reassemble them in memory order, little-endian",
            "Obfuscated or self-modifying code may decompile poorly. Watch it in GDB when needed",
            "Python, .NET and Java programs read better in dedicated tools such as pycdc, dnSpy and JADX",
          ],
        },
        {
          heading: "Related tools",
          body: ["The string extractor shows which strings a binary contains; the XOR tool and base converter check the operations you reverse."],
          tools: ["string-extractor", "xor-tool", "base-ascii-converter"],
        },
      ],
      faq: [
        { question: "Ghidra or IDA?", answer: "IDA is the commercial standard and IDA Free is limited. Ghidra is entirely free with a decompiler, which is plenty for CTF beginners." },
        { question: "The decompiled code makes no sense. What now?", answer: "Rename and retype first, and follow only variables derived from input. You can also break in GDB and inspect data just before the comparison." },
      ],
    },
  },
  {
    slug: "burp-suite-ctf",
    series: "ctf-tools",
    icon: "🛰️",
    published: date,
    updated: date,
    tools: ["http-message-parser", "url-codec", "jwt-decoder", "php-unserialize", "base64-codec"],
    zh: {
      title: "Burp Suite 教學：Web CTF 的攔截、重送與比對",
      description: "Burp Suite Community 的 Proxy、Repeater、Intruder 與 Decoder 用法，以及 Web 題的測試流程。",
      lead: "Web 題的突破口，常常就在瀏覽器「不讓你改」的地方：隱藏欄位、Cookie、Header。Burp Suite 夾在瀏覽器和伺服器中間，每一個請求都能先攔下來看，改完再送出去。",
      sections: [
        {
          heading: "設定：用內建瀏覽器最省事",
          body: [
            "安裝免費的 Community Edition，開啟後到「Proxy → Intercept」按「Open browser」，Burp 會開一個已設定好代理與憑證的 Chromium，不需要自己匯入 CA 憑證。",
            "先把 Intercept 關掉正常瀏覽，所有請求都會記錄在「Proxy → HTTP history」，需要時再挑出來處理。",
          ],
        },
        {
          heading: "Repeater：反覆修改同一個請求",
          body: [
            "在 HTTP history 對請求按 `Ctrl + R` 送到 Repeater，改參數、Cookie 或 Header 後按 Send，右邊立刻看到回應。Web 題八成時間都花在這裡。",
          ],
          list: ["把 `role=user` 改成 `role=admin`", "刪除或竄改 Cookie 裡的 JWT 簽章", "在參數加上 `'` 觀察是否出現 SQL 錯誤", "把 GET 改成 POST，或加上 `X-Forwarded-For: 127.0.0.1`"],
        },
        {
          heading: "其他常用模組",
          body: ["以下模組都在上方分頁裡。"],
          list: [
            "Intruder：把參數標成變數，用清單逐一替換，適合列舉 ID 或測試弱密碼（Community 版速度有限制）",
            "Decoder：URL、Base64、Hex 等格式互轉",
            "Comparer：比較兩個回應的差異，找出登入成功與失敗的不同",
            "Target → Scope：只記錄題目網域，避免 history 被其他網站淹沒",
          ],
        },
        {
          heading: "容易踩雷的地方",
          body: ["設定卡關的話，多半是憑證或範圍的問題。"],
          list: [
            "用自己的瀏覽器時，沒有安裝 Burp CA 憑證就會一直出現 HTTPS 警告",
            "Intercept 開著卻忘了按 Forward，網頁會看起來像當掉",
            "修改 Body 後 Content-Length 會自動更新，但手動貼上的請求要確認長度正確",
            "只能測試題目或已授權的網站；對真實網站攔截修改請求可能違法",
          ],
        },
        {
          heading: "搭配瀏覽器工具",
          body: ["從 Burp 複製出的請求可以貼進 HTTP 訊息解析器整理參數與 Cookie；遇到 JWT 或 PHP 序列化 Cookie，分別用對應工具解析與修改。"],
          tools: ["http-message-parser", "jwt-decoder", "php-unserialize", "url-codec"],
        },
      ],
      faq: [
        { question: "Community 版夠用嗎？", answer: "CTF 大多夠用。Professional 版多了自動掃描與無速度限制的 Intruder；需要大量請求時，也可以改用 ffuf 等命令列工具。" },
        { question: "可以不用 Burp，只用瀏覽器開發者工具嗎？", answer: "簡單修改可以用開發者工具的「Edit and Resend」或 fetch。Burp 的優勢是完整記錄、方便重送與比對。" },
      ],
    },
    en: {
      title: "Burp Suite for Web CTFs: Intercept, Repeat and Compare",
      description: "Using Proxy, Repeater, Intruder and Decoder in Burp Suite Community, with a testing workflow for web challenges.",
      lead: "Web challenges often turn on things the browser does not let you change: hidden fields, cookies, headers. Burp Suite sits between browser and server so you can see and edit every request.",
      sections: [
        {
          heading: "Setup: the built-in browser is easiest",
          body: [
            "Install the free Community Edition, then go to Proxy → Intercept and click Open browser. Burp launches Chromium with the proxy and certificate already configured, so you do not need to import a CA.",
            "Leave Intercept off while browsing normally. Every request is logged in Proxy → HTTP history, ready to pick up later.",
          ],
        },
        {
          heading: "Repeater: edit the same request again and again",
          body: [
            "Press `Ctrl + R` on a request in HTTP history to send it to Repeater. Change parameters, cookies or headers, click Send and see the response immediately. Most web challenge time is spent here.",
          ],
          list: ["Change `role=user` to `role=admin`", "Remove or tamper with the JWT signature in a cookie", "Add `'` to a parameter and watch for SQL errors", "Switch GET to POST or add `X-Forwarded-For: 127.0.0.1`"],
        },
        {
          heading: "Other useful modules",
          body: ["All are tabs along the top."],
          list: [
            "Intruder: mark a parameter and substitute values from a list, for ID enumeration or weak passwords (rate-limited in Community)",
            "Decoder: convert between URL, Base64, hex and more",
            "Comparer: diff two responses to see what changes between success and failure",
            "Target → Scope: record only the challenge domain so history stays readable",
          ],
        },
        {
          heading: "Common pitfalls",
          body: ["Most setup problems come down to certificates and scope."],
          list: [
            "With your own browser, HTTPS warnings persist until you install Burp's CA certificate",
            "With Intercept on and no Forward, pages look frozen",
            "Burp updates Content-Length when you edit the body, but check it on requests you paste in by hand",
            "Test only challenge targets or systems you are authorized to test. Tampering with real sites can be illegal",
          ],
        },
        {
          heading: "Pair it with browser tools",
          body: ["Paste a request copied from Burp into the HTTP parser to list parameters and cookies. For JWT or PHP-serialized cookies, decode and edit them with the matching tools."],
          tools: ["http-message-parser", "jwt-decoder", "php-unserialize", "url-codec"],
        },
      ],
      faq: [
        { question: "Is the Community Edition enough?", answer: "For most CTFs, yes. Professional adds automated scanning and an unthrottled Intruder; for heavy request volumes, command-line tools such as ffuf also work." },
        { question: "Can I just use the browser's developer tools?", answer: "For simple edits, developer tools' Edit and Resend or fetch() work. Burp's advantage is a complete history with easy replay and comparison." },
      ],
    },
  },
  {
    slug: "sqlmap-ctf",
    series: "ctf-tools",
    icon: "💉",
    published: date,
    updated: date,
    tools: ["http-message-parser", "url-codec", "hash-identifier"],
    zh: {
      title: "sqlmap 教學：SQL Injection 題的自動化測試",
      description: "從單一網址或 Burp 請求檔開始，列出資料庫、資料表並匯出欄位，附手動確認注入點的方法。",
      lead: "SQL Injection 題的套路其實很固定：找到注入點、判斷資料庫種類，再一路往下列到放 flag 的欄位。sqlmap 能幫你自動跑完大部分流程，不過先花一分鐘手動確認注入點，可以省下很多乾等的時間。",
      sections: [
        {
          heading: "先手動確認，再交給 sqlmap",
          body: [
            "在參數後面加上 `'`，看是否出現 SQL 錯誤；再比較 `id=1 AND 1=1` 與 `id=1 AND 1=2` 的回應是否不同。有差異代表很可能可以注入，這時再用 sqlmap 會更有效率。",
          ],
        },
        {
          heading: "基本流程：從網址一路列到資料",
          body: ["`--batch` 會自動採用預設答案，避免一直停下來詢問。"],
          code: "sqlmap -u \"http://target/item.php?id=1\" --batch          # 偵測注入\nsqlmap -u \"http://target/item.php?id=1\" --batch --dbs    # 列出資料庫\nsqlmap -u \"...\" --batch -D shop --tables                  # 列出資料表\nsqlmap -u \"...\" --batch -D shop -T users --dump           # 匯出資料",
        },
        {
          heading: "POST、Cookie 與登入後的頁面",
          body: ["最穩定的做法是從 Burp 存下完整請求，讓 sqlmap 直接讀取，Cookie 與 Header 都會一起帶上。"],
          code: "sqlmap -r request.txt -p username --batch    # 讀取 Burp 存下的請求，指定參數\nsqlmap -u \"...\" --cookie=\"PHPSESSID=abc\" --batch\nsqlmap -u \"...\" --level 3 --risk 2 --batch   # 測試 Cookie、Header 等更多位置",
          list: ["`--level` 1–5 決定測試位置的範圍，3 以上會測 Cookie 與 User-Agent", "`--risk` 1–3 決定酬載的風險，高 risk 可能修改資料，只在題目環境使用", "被過濾時試試 `--tamper=space2comment` 等繞過腳本"],
        },
        {
          heading: "容易踩雷的地方",
          body: ["sqlmap 很強，但也很常讓人覺得「怎麼沒反應」。"],
          list: [
            "sqlmap 會快取結果；改了題目或參數後沒反應，加上 `--flush-session` 重新開始",
            "時間盲注非常慢，用 `--technique=B` 或 `--technique=U` 限定較快的方法",
            "WAF 或速率限制會導致誤判，用 `--delay` 降低速度",
            "只對 CTF 題目或取得書面授權的系統使用；未經授權掃描屬於違法行為",
          ],
        },
        {
          heading: "相關工具",
          body: ["HTTP 訊息解析器能整理請求參數，確認要測哪個欄位；匯出的密碼雜湊可以用 Hash 類型辨識器判斷格式。"],
          tools: ["http-message-parser", "url-codec", "hash-identifier"],
        },
      ],
      faq: [
        { question: "sqlmap 說 all tested parameters do not appear to be injectable？", answer: "可能真的沒有注入點，或需要提高 --level／--risk、指定正確參數、帶上登入 Cookie。先手動測試能縮小原因。" },
        { question: "可以用 sqlmap 拿 shell 嗎？", answer: "--os-shell 等功能需要特定權限與設定，CTF 題目通常不需要。在題目以外的系統上使用可能造成實際損害。" },
      ],
    },
    en: {
      title: "sqlmap for CTF: Automating SQL Injection Challenges",
      description: "Start from a URL or a Burp request file, enumerate databases and tables and dump columns, with a quick manual check first.",
      lead: "SQL injection challenges follow a fixed path: confirm the injection point, identify the database, then enumerate down to the column holding the flag. sqlmap automates most of it, but confirming the injection by hand first saves a lot of waiting.",
      sections: [
        {
          heading: "Confirm manually, then hand over to sqlmap",
          body: [
            "Append `'` to a parameter and look for a SQL error, then compare responses for `id=1 AND 1=1` and `id=1 AND 1=2`. A difference strongly suggests injection, and sqlmap will be far more efficient from there.",
          ],
        },
        {
          heading: "The basic flow: from URL to data",
          body: ["`--batch` accepts default answers so sqlmap does not stop to ask."],
          code: "sqlmap -u \"http://target/item.php?id=1\" --batch          # detect injection\nsqlmap -u \"http://target/item.php?id=1\" --batch --dbs    # list databases\nsqlmap -u \"...\" --batch -D shop --tables                  # list tables\nsqlmap -u \"...\" --batch -D shop -T users --dump           # dump data",
        },
        {
          heading: "POST bodies, cookies and logged-in pages",
          body: ["The most reliable approach is saving the full request from Burp and letting sqlmap read it, cookies and headers included."],
          code: "sqlmap -r request.txt -p username --batch    # read a saved Burp request, pick a parameter\nsqlmap -u \"...\" --cookie=\"PHPSESSID=abc\" --batch\nsqlmap -u \"...\" --level 3 --risk 2 --batch   # also test cookies, headers and more",
          list: ["`--level` 1–5 widens where sqlmap tests; 3 and above include cookies and User-Agent", "`--risk` 1–3 controls payload risk; high risk may modify data, so use it only on challenge targets", "Against filters, try tamper scripts such as `--tamper=space2comment`"],
        },
        {
          heading: "Common pitfalls",
          body: ["sqlmap is powerful but easily appears to do nothing."],
          list: [
            "sqlmap caches results. If nothing changes after editing the target, add `--flush-session`",
            "Time-based blind injection is very slow. Limit to faster methods with `--technique=B` or `--technique=U`",
            "WAFs and rate limits cause false results. Slow down with `--delay`",
            "Use it only on CTF targets or systems with written authorization. Unauthorized scanning is illegal",
          ],
        },
        {
          heading: "Related tools",
          body: ["The HTTP parser lays out request parameters so you can choose what to test; the hash identifier recognizes dumped password hashes."],
          tools: ["http-message-parser", "url-codec", "hash-identifier"],
        },
      ],
      faq: [
        { question: "sqlmap says all tested parameters do not appear to be injectable.", answer: "There may be no injection, or you need a higher --level/--risk, the right parameter or a session cookie. A manual test narrows it down." },
        { question: "Can sqlmap give me a shell?", answer: "Options such as --os-shell need specific privileges and configuration and are rarely required in CTFs. Using them outside a challenge can cause real damage." },
      ],
    },
  },
  {
    slug: "volatility-memory-forensics",
    series: "ctf-tools",
    icon: "🧠",
    published: date,
    updated: date,
    tools: ["timestamp-decoder", "string-extractor", "hash-identifier", "base64-codec"],
    zh: {
      title: "Volatility 3 教學：記憶體鑑識題的分析步驟",
      description: "用 Volatility 3 查看系統資訊、行程、命令列、網路連線並匯出檔案，附 Volatility 2 的差異說明。",
      lead: "記憶體鑑識題會給你一份好幾 GB 的 RAM 映像，當下開著的程式、打過的指令、開過的檔案通通在裡面。Volatility 是分析這類映像的標準工具；3 版改用 Python 3，也不用再手動猜 profile，對新手友善很多。",
      sections: [
        {
          heading: "安裝與第一個指令",
          body: ["用 pip 安裝後的指令名稱是 `vol`。第一次分析 Windows 映像時會自動下載符號表，需要網路連線。"],
          code: "pip install volatility3\nvol -f memory.raw windows.info     # 確認作業系統版本",
        },
        {
          heading: "Windows 映像的標準檢查順序",
          body: ["依序跑完這幾個 plugin，大多數題目的線索都會出現。"],
          code: "vol -f memory.raw windows.pslist        # 行程清單\nvol -f memory.raw windows.pstree        # 行程父子關係\nvol -f memory.raw windows.cmdline       # 每個行程的啟動參數\nvol -f memory.raw windows.netscan       # 網路連線\nvol -f memory.raw windows.filescan | grep -i flag   # 找檔案\nvol -f memory.raw windows.hashdump      # 本機帳號的 NTLM 雜湊",
          list: ["可疑線索：名稱拼錯的系統行程、從 Temp 資料夾執行的程式、`cmd.exe` 或 `powershell.exe` 的子行程"],
        },
        {
          heading: "把檔案與行程記憶體拿出來",
          body: ["filescan 找到檔案的位址後，可以把它匯出；也能把單一行程的記憶體整段倒出來，再用 strings 搜尋。"],
          code: "vol -f memory.raw -o out windows.dumpfiles --virtaddr 0xfa8001234567\nvol -f memory.raw -o out windows.memmap --pid 1234 --dump\nstrings -el out/pid.1234.dmp | grep -i flag    # -el 搜尋 UTF-16LE 字串",
        },
        {
          heading: "容易踩雷的地方",
          body: ["網路上很多教學還停留在 Volatility 2，指令跟 3 版不相容，照抄很容易卡住。"],
          list: [
            "Volatility 2 的 `--profile=Win7SP1x64` 和 `imageinfo` 在 3 版都不存在，改用 `windows.info`",
            "Linux／macOS 映像需要對應核心版本的符號表（ISF），沒有就無法分析",
            "Windows 很多字串是 UTF-16LE，一般 `strings` 會漏掉，記得加 `-el`",
            "記事本、cmd 的內容可能只存在行程記憶體裡，不在任何檔案中",
          ],
        },
        {
          heading: "相關工具",
          body: ["行程與檔案的時間可用鑑識時間戳解碼器轉換；匯出的雜湊用 Hash 類型辨識器確認格式；找到的編碼字串再交給 Base64 或多層解碼工具。"],
          tools: ["timestamp-decoder", "hash-identifier", "string-extractor", "base64-codec"],
        },
      ],
      faq: [
        { question: "Volatility 2 還能用嗎？", answer: "可以，部分舊題目或特殊 plugin 仍只有 2 版。但它需要 Python 2 與 profile，新題目建議優先用 3 版。" },
        { question: "映像檔太大跑很慢怎麼辦？", answer: "先跑 pslist、cmdline 這類輕量 plugin 縮小範圍；filescan 結果存成檔案後再 grep，不要每次重跑。" },
      ],
    },
    en: {
      title: "Volatility 3: A Workflow for Memory Forensics Challenges",
      description: "Use Volatility 3 to inspect system info, processes, command lines and network connections and to dump files, with notes on Volatility 2 differences.",
      lead: "Memory forensics challenges give you a RAM image of several gigabytes holding the programs, commands and files in use at the time. Volatility is the standard analyzer. Version 3 runs on Python 3 and no longer needs a manual profile.",
      sections: [
        {
          heading: "Install and run the first command",
          body: ["After installing with pip the command is `vol`. The first Windows analysis downloads symbol tables, which needs network access."],
          code: "pip install volatility3\nvol -f memory.raw windows.info     # confirm the OS version",
        },
        {
          heading: "A standard order for Windows images",
          body: ["Run these plugins in order and most challenge clues surface."],
          code: "vol -f memory.raw windows.pslist        # process list\nvol -f memory.raw windows.pstree        # parent and child processes\nvol -f memory.raw windows.cmdline       # command-line arguments\nvol -f memory.raw windows.netscan       # network connections\nvol -f memory.raw windows.filescan | grep -i flag   # find files\nvol -f memory.raw windows.hashdump      # local account NTLM hashes",
          list: ["Suspicious signs: misspelled system process names, programs running from Temp, children of `cmd.exe` or `powershell.exe`"],
        },
        {
          heading: "Getting files and process memory out",
          body: ["Once filescan gives a file's address you can dump it. You can also dump a process's memory and search it with strings."],
          code: "vol -f memory.raw -o out windows.dumpfiles --virtaddr 0xfa8001234567\nvol -f memory.raw -o out windows.memmap --pid 1234 --dump\nstrings -el out/pid.1234.dmp | grep -i flag    # -el finds UTF-16LE strings",
        },
        {
          heading: "Common pitfalls",
          body: ["Volatility 3 is incompatible with the many Volatility 2 tutorials online."],
          list: [
            "Volatility 2's `--profile=Win7SP1x64` and `imageinfo` do not exist in version 3; use `windows.info`",
            "Linux and macOS images need a symbol table (ISF) for the exact kernel, or analysis fails",
            "Many Windows strings are UTF-16LE, which plain `strings` misses. Add `-el`",
            "Notepad or console contents may exist only in process memory, not in any file",
          ],
        },
        {
          heading: "Related tools",
          body: ["Convert process and file times with the timestamp decoder, check dumped hashes with the hash identifier, and decode any encoded strings you find."],
          tools: ["timestamp-decoder", "hash-identifier", "string-extractor", "base64-codec"],
        },
      ],
      faq: [
        { question: "Is Volatility 2 still usable?", answer: "Yes; some older challenges and niche plugins exist only for version 2. It needs Python 2 and a profile, so prefer version 3 for new challenges." },
        { question: "The image is huge and slow. Any tips?", answer: "Start with lightweight plugins such as pslist and cmdline to narrow the scope, and save filescan output to a file so you can grep it without rerunning." },
      ],
    },
  },
];
