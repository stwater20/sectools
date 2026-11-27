// English page content for tools and categories. Tool names come from `englishName` in the catalog.

type Guide = { intro: string; steps: [string, string, string]; useCases: [string, string, string] };
type ToolCopy = { description: string } & Guide;

export const categoriesEn: Record<string, { name: string; title: string; summary: string; intro: string; useCase: string }> = {
  everyday: {
  "name": "Everyday",
  "title": "Everyday, Classroom & Activity Tools",
  "summary": "Fullscreen timers, a stopwatch, random draws, teams and dice for exams, study and games.",
  "intro": "Project the remaining exam time, record rehearsal splits, draw classroom names or create teams. These everyday tools run in your browser without an account. Lists stay on your device, with fullscreen displays for shared rooms.",
  "useCase": "Time exams and presentations, organize classroom activities and play games."
},
  encoding: {
    name: "Encoding & Hashing",
    title: "Encoding & Hashing Tools",
    summary: "Base64, URL, Base32/58/85/91, hashes, HMAC and SRI for everyday data formats and integrity checks.",
    intro: "From API debugging to file verification and front-end integrity, encoding and hashing are the basics of security work. These tools use the browser's Web Crypto API, handle UTF-8 correctly, and give you output ready to paste into reports or config files.",
    useCase: "Handle the formats you meet in APIs, file verification, data encoding and malware analysis.",
  },
  "threat-intel": {
    name: "Threat Intel",
    title: "Threat Intelligence & Incident Response Tools",
    summary: "IOC extraction, URL defanging, email header analysis and secret scanning to speed up SOC triage.",
    intro: "SOC analysts deal with alerts, phishing emails and threat reports every day. These tools pull IOCs out of messy text, defang malicious links for safe sharing, check email authentication results and catch leaked keys before code or logs go out.",
    useCase: "Organize incident investigations, SOC alerts, phishing emails and threat intelligence.",
  },
  network: {
    name: "Network & Web",
    title: "Network, Web Security & Risk Tools",
    summary: "CIDR, IPv6, HTTP, DNS, CSP, security headers and CVSS — from network config to vulnerability scoring.",
    intro: "From subnet math for firewall rules and parsing HTTP and DNS messages to checking security headers, CSP and CVSS v3.1 scores, these tools help network and web security engineers check configurations and communicate risk quickly.",
    useCase: "Support network configuration, vulnerability management, web security checks and risk communication.",
  },
  auth: {
    name: "Auth & Passwords",
    title: "Password, JWT & Authentication Tools",
    summary: "JWT decoding and verification, password generation and strength checks, and TOTP/HOTP codes.",
    intro: "Authentication is the front door attackers try first. Decode and verify JWT signatures, generate strong passwords, estimate password strength and compute TOTP/HOTP codes — all locally, so sensitive values never leave your browser.",
    useCase: "Inspect authentication flows, tokens, passwords and multi-factor setups.",
  },
  forensics: {
    name: "Forensics",
    title: "Digital Forensics & File Analysis Tools",
    summary: "File signatures, embedded-file scanning, LSB steganography, PCAP summaries, strings and hex views.",
    intro: "Forensics starts with fast triage: is this file really what it claims? Which hosts are in this capture? What's hidden inside this image? These tools read files in your browser without uploading evidence, so they work during live incident response.",
    useCase: "Triage files, timestamps and binary evidence quickly before formal forensic analysis.",
  },
  ctf: {
    name: "CTF",
    title: "CTF Solving Tools",
    summary: "RSA solver, Vigenère cracker, classical ciphers, Morse, XOR, QR and layered decoding for CTF players.",
    intro: "Crypto, pwn, web and misc challenges all involve converting data again and again. Inspired by CyberChef, dCode and RsaCtfTool, this toolkit brings together an RSA auto-solver, Vigenère and classical cipher cracking, frequency analysis, Morse, XOR, JWT forging, Brainfuck and QR decoding — so you can focus on the challenge instead of one-off scripts.",
    useCase: "Solve crypto, pwn, web and encoding CTF challenges.",
  },
};

const generic = (verb: string): Pick<Guide, "steps"> => ({
  steps: [`Paste your input into the workbench above. Mask production credentials or personal data first.`, `Adjust the options you need and ${verb}.`, "Review and copy the result, then cross-check important conclusions against the original evidence."],
});

export const toolsEn: Record<string, ToolCopy> = {
"countdown-timer": {
  "description": "Timer for exams, study sessions and presentations, with a fullscreen display, end-time mode and optional sound.",
  "intro": "Set a duration or an end time today, then switch to a large fullscreen display. The timer is silent by default and restores after reloading the same tab. Keep the device awake for timely alerts.",
  "steps": [
    "Enter a title and choose a duration or an end time today.",
    "Press Start and enter fullscreen. Pause and resume as needed; reset before changing the duration.",
    "A visual message appears at zero. Keep the screen awake to avoid delayed sound alerts."
  ],
  "useCases": [
    "Project the remaining time during an exam.",
    "Time study sessions, breaks and focused work.",
    "Manage presentation and meeting time."
  ]
},
"stopwatch": {
  "description": "Measure elapsed time with fullscreen digits, pause and resume, and up to 100 copyable split times.",
  "intro": "View hours, minutes, seconds and hundredths. Each lap records both the total and the split duration. Records stay in memory and clear when this page reloads.",
  "steps": [
    "Press Start, then pause or resume when needed.",
    "Press Lap at the end of each segment to save total and split times.",
    "Use fullscreen for a shared display, copy the records, or reset for a new session."
  ],
  "useCases": [
    "Rehearse talks and oral exams.",
    "Compare the duration of practice tasks.",
    "Time classroom activities and games."
  ]
},
"random-picker": {
  "description": "Draw names, choose options or create balanced random teams. Exclude previous winners and copy results locally.",
  "intro": "Enter one name or option per line. Blank lines and exact duplicates are removed; add an identifier for people sharing a name. Teams differ in size by at most one member. Lists never leave your browser.",
  "steps": [
    "Enter one item per line and distinguish people with the same name.",
    "Choose the number of winners, or switch to teams and set the number of groups.",
    "Draw or create teams, then copy the result. Reset the draw to include everyone again."
  ],
  "useCases": [
    "Pick classroom speakers or presentation order.",
    "Create balanced teams for workshops.",
    "Choose a meal, destination or practice problem."
  ]
},
"dice-roller": {
  "description": "Roll D4, D6, D8, D10, D12, D20 or D100 dice, flip coins, and view totals with the last ten rolls.",
  "intro": "Roll 1–20 dice or coins using the browser’s cryptographic random generator. Dice show a total; coins show heads and tails counts. The last ten rolls are kept in memory until you reload.",
  "steps": [
    "Choose a die type or coin and a count from 1 to 20.",
    "Roll or flip to see each result and the total.",
    "Review the last ten rolls in the side panel; reloading clears the history."
  ],
  "useCases": [
    "Play board games and tabletop RPGs.",
    "Flip a coin to choose who goes first.",
    "Explore probability in classroom activities."
  ]
},
  "hash-generator": {
    description: "Calculate SHA-1, SHA-256, SHA-384 and SHA-512 hashes to compare files and incident evidence.",
    intro: "Hashes fingerprint data: change one byte and the hash changes completely. This generator computes SHA-1, SHA-256, SHA-384 and SHA-512 with the browser's Web Crypto API, so text you hash never leaves your device.",
    ...generic("click Calculate hash"),
    useCases: ["Verify downloads against a vendor's published SHA-256 checksum.", "Record evidence hashes in incident reports and chain-of-custody notes.", "Compare two strings or config snippets for exact equality."],
  },
  "base64-codec": {
    description: "Encode and decode Base64 with correct UTF-8 handling for non-English text.",
    intro: "Base64 turns bytes into ASCII so they can travel through JSON, email and URLs. Many quick decoders break on non-ASCII text; this one round-trips UTF-8 correctly, including Chinese, emoji and accented characters.",
    ...generic("choose Encode or Decode"),
    useCases: ["Decode Base64 blobs in API responses, cookies and config files.", "Inspect Base64-encoded payloads in phishing emails and malware.", "Prepare Basic auth headers or data URIs for testing."],
  },
  "url-codec": {
    description: "Percent-encode or decode query strings, paths and special characters safely.",
    intro: "URLs can only carry a limited character set, so everything else is percent-encoded. Use this codec to read obfuscated links, build safe query strings and understand exactly what a browser will send.",
    ...generic("choose Encode or Decode"),
    useCases: ["Read percent-encoded parameters in logs and WAF alerts.", "Build query strings with reserved characters for API testing.", "Unmask obfuscated redirect URLs in phishing links."],
  },
  "hmac-generator": {
    description: "Create HMAC-SHA256/384/512 message authentication codes locally with Web Crypto.",
    intro: "HMAC combines a secret key with a hash to prove a message wasn't altered. Webhooks, API request signing and many tokens rely on it. This tool computes HMACs locally, so the secret stays in your browser's memory.",
    ...generic("click Generate HMAC"),
    useCases: ["Verify webhook signatures from services like GitHub or Stripe.", "Debug API request-signing mismatches.", "Recompute HS256 JWT signatures during testing."],
  },
  "sri-generator": {
    description: "Generate Subresource Integrity sha384 values for front-end scripts and stylesheets.",
    intro: "Subresource Integrity lets browsers refuse a CDN script or stylesheet that's been tampered with. Paste the exact file contents to get a sha384 integrity value for your script or link tag.",
    ...generic("click Calculate SRI"),
    useCases: ["Add integrity attributes to third-party CDN scripts.", "Detect when a hosted library file has changed.", "Harden front-end supply-chain security."],
  },
  "jwt-decoder": {
    description: "Inspect a JWT's header, payload and expiry locally, with common security warnings.",
    intro: "JSON Web Tokens carry identity claims in a readable header and payload. This decoder shows both, converts the exp claim to a readable time and reminds you that decoding is not verification — all without sending the token anywhere.",
    ...generic("click Decode safely"),
    useCases: ["Check user, role and scope claims while debugging authentication.", "See whether a token has expired.", "Review tokens during authorized penetration tests and CTFs."],
  },
  "jwt-signature-verifier": {
    description: "Verify HS, RS, PS and ES JWT signatures locally with Web Crypto; keys never leave the browser.",
    intro: "A JWT is only trustworthy if its signature verifies. Paste the token with an HMAC secret or a public JWK to verify HS256/384/512, RS256, PS256 and ES256-family signatures locally. alg=none is always rejected.",
    ...generic("click Verify JWT signature"),
    useCases: ["Confirm that a service signs tokens with the expected key.", "Test whether a guessed weak HMAC secret is correct in a CTF.", "Debug signature failures between identity providers and APIs."],
  },
  "password-generator": {
    description: "Generate strong passwords with custom rules using a cryptographically secure RNG.",
    intro: "Strong passwords need real randomness. This generator uses crypto.getRandomValues() with rejection sampling to avoid bias, guarantees every character set you select appears, and never stores what it creates.",
    ...generic("click Generate password"),
    useCases: ["Create unique passwords for new accounts and service users.", "Generate random secrets for development environments.", "Produce passphrases that meet strict password policies."],
  },
  "password-strength": {
    description: "Estimate entropy and spot common words, repeated patterns and weak compositions.",
    intro: "Length and variety matter, but so do patterns attackers try first. This checker estimates entropy and flags short lengths, repeated characters, common sequences and dictionary words — entirely in your browser.",
    ...generic("type a password to check it live"),
    useCases: ["Show users why a password is weak during security awareness training.", "Sanity-check password policies.", "Evaluate generated secrets before use."],
  },
  "otp-generator": {
    description: "Compute TOTP and HOTP one-time codes locally per RFC 4226/6238 with SHA-1, SHA-256 or SHA-512.",
    intro: "Authenticator apps generate codes from a shared Base32 secret. This tool implements RFC 4226 (HOTP) and RFC 6238 (TOTP) with configurable digits, periods and hash algorithms, so you can debug MFA setups without a phone.",
    ...generic("click Generate"),
    useCases: ["Debug MFA enrollment and clock-drift issues.", "Generate codes for test accounts in automated QA.", "Solve CTF challenges that hand you a TOTP secret."],
  },
  "ioc-extractor": {
    description: "Extract IPs, domains, URLs, emails and hashes from incident reports or logs in one go.",
    intro: "Threat reports and logs bury indicators of compromise in prose. Paste any text to pull out IPv4 addresses, domains, URLs, email addresses and MD5/SHA hashes, de-duplicated and ready to copy into your SIEM or blocklist.",
    ...generic("click Extract IOCs"),
    useCases: ["Build blocklists from vendor threat reports.", "Pull indicators from phishing emails for investigation.", "Prepare IOC lists for threat-hunting queries."],
  },
  "url-defanger": {
    description: "Defang suspicious URLs and IPs for safe sharing, or refang them for analysis.",
    intro: "Defanging (hxxp, [.]) stops links from being clicked or auto-linked in tickets and chat. This tool defangs URLs, domains, IPs and emails, and refangs them when you need the real value back.",
    ...generic("choose Defang or Refang"),
    useCases: ["Share malicious URLs safely in tickets, email and chat.", "Refang indicators from reports before importing them into tools.", "Prepare threat intel write-ups."],
  },
  "entropy-calculator": {
    description: "Calculate Shannon entropy to help identify compressed, encrypted or obfuscated content.",
    intro: "Shannon entropy measures how random data looks. Plain text sits around 4–5 bits per symbol, while compressed or encrypted data approaches 8. Use it to spot packed malware, encoded payloads and secrets.",
    ...generic("paste content to calculate live"),
    useCases: ["Flag possibly encrypted or packed strings in malware analysis.", "Spot high-entropy secrets in config files.", "Tell encoded data from natural language in CTFs."],
  },
  "cidr-calculator": {
    description: "Calculate network and broadcast addresses, masks, usable hosts and IP ranges.",
    intro: "Enter an IPv4 address with a prefix length to see the network address, broadcast address, subnet mask, first and last usable host and total address count — handy for firewall rules and network planning.",
    ...generic("click Calculate subnet"),
    useCases: ["Plan subnets and VLAN address ranges.", "Write and review firewall and security group rules.", "Check whether an IP belongs to a given range during investigations."],
  },
  "ip-address-converter": {
    description: "Normalize IPv4/IPv6 and convert to expanded, integer, hex, binary and reverse DNS forms.",
    intro: "The same address can be written many ways, and attackers use that to evade filters. Normalize any IPv4 or IPv6 address and see it as expanded text, a decimal integer, hex, binary and its reverse DNS name.",
    ...generic("click Parse & convert"),
    useCases: ["Decode integer or hex IPs used to obfuscate URLs.", "Normalize IPv6 addresses for log correlation.", "Build PTR names for reverse DNS lookups."],
  },
  "ipv6-cidr-calculator": {
    description: "Calculate an IPv6 prefix's network, range, address count and reverse DNS zone in RFC 5952 form.",
    intro: "IPv6 prefixes are long and easy to get wrong. This calculator returns the canonical network, the first and last address, the total count and the ip6.arpa reverse zone when the prefix sits on a nibble boundary.",
    ...generic("click Calculate IPv6 prefix"),
    useCases: ["Plan IPv6 allocations and delegations.", "Write IPv6 firewall rules with correct boundaries.", "Set up reverse DNS zones for IPv6 prefixes."],
  },
  "ipv4-cidr-aggregator": {
    description: "Merge overlapping and adjacent IPv4 addresses or CIDRs into the smallest equivalent list.",
    intro: "Long IP lists from threat feeds or cloud providers often overlap. Paste addresses and CIDRs to get the minimal set that covers exactly the same addresses — nothing outside your input is ever added.",
    ...generic("click Aggregate CIDRs"),
    useCases: ["Shrink blocklists and allowlists for firewalls.", "Clean up cloud provider IP ranges.", "De-duplicate indicators from several feeds."],
  },
  "cvss-calculator": {
    description: "Calculate CVSS v3.1 base scores, severity and vector strings per the FIRST specification.",
    intro: "CVSS v3.1 is the common language for vulnerability severity. Pick each base metric to get the score, severity rating and vector string instantly, following the official FIRST formulas.",
    ...generic("select the base metrics"),
    useCases: ["Score findings for penetration test reports.", "Prioritize patching in vulnerability management.", "Explain severity to stakeholders with a standard vector."],
  },
  "security-headers-analyzer": {
    description: "Paste HTTP response headers to check CSP, HSTS, Referrer-Policy and other protections.",
    intro: "Security headers are cheap, effective hardening. Paste response headers from DevTools or curl -I to get a score and specific findings for CSP, HSTS, X-Content-Type-Options, Referrer-Policy, Permissions-Policy and clickjacking protection.",
    ...generic("click Analyze headers"),
    useCases: ["Review a site's hardening during web security assessments.", "Check headers after a deployment or CDN change.", "Write remediation guidance for missing protections."],
  },
  "csp-policy-analyzer": {
    description: "Audit a Content-Security-Policy directive by directive, including script-src, object-src and base-uri.",
    intro: "A CSP is only as strong as its weakest directive. This analyzer parses every directive and flags unsafe-inline, unsafe-eval, wildcards, data: scripts and missing object-src, base-uri, frame-ancestors and form-action.",
    ...generic("click Analyze CSP"),
    useCases: ["Harden a CSP before enforcing it.", "Review CSPs in web application security assessments.", "Find XSS bypass opportunities in CTFs."],
  },
  "http-message-parser": {
    description: "Parse raw HTTP requests and responses — headers, query, cookies and form bodies — and flag ambiguities.",
    intro: "Paste a raw request or response from Burp, a proxy or a log to see the start line, headers, query parameters, cookies and body broken down, with warnings for request-smuggling ambiguities and sensitive values.",
    ...generic("click Parse HTTP message"),
    useCases: ["Read raw traffic captured during web testing.", "Spot Content-Length / Transfer-Encoding conflicts.", "Find credentials and cookies before sharing captures."],
  },
  "dns-message-decoder": {
    description: "Decode hex or Base64 DNS wire messages offline into header, question and answer records.",
    intro: "DNS messages show up as raw bytes in packet captures, DoH logs and CTFs. Paste hex or Base64 to decode the header flags, questions and common resource records, with safety limits on compression pointers.",
    ...generic("click Decode DNS message"),
    useCases: ["Inspect DNS-over-HTTPS payloads.", "Investigate suspicious DNS traffic and tunneling.", "Decode DNS packets in network forensics challenges."],
  },
  "email-header-analyzer": {
    description: "Parse email headers, relay hops and SPF, DKIM and DMARC results to investigate phishing.",
    intro: "Email headers reveal where a message really came from. Paste the raw headers to see SPF, DKIM and DMARC results, the Received chain, and mismatches between From, Reply-To and Return-Path.",
    ...generic("click Analyze headers"),
    useCases: ["Investigate reported phishing emails.", "Check whether a sender passed email authentication.", "Spot spoofed senders and suspicious reply-to addresses."],
  },
  "file-signature-checker": {
    description: "Read a file's magic bytes to identify its real format and compare it with the extension.",
    intro: "File extensions lie; magic bytes rarely do. Choose a file to identify its true type from its first bytes and get a warning when the content doesn't match the extension. The file never leaves your browser.",
    ...generic("choose a file"),
    useCases: ["Catch executables disguised as documents or images.", "Identify unknown evidence files.", "Recover files with missing or wrong extensions in CTFs."],
  },
  "pcap-summary-analyzer": {
    description: "Read classic PCAP files locally and summarize protocols, endpoints and the first 200 packets.",
    intro: "Get a quick overview of a capture without installing Wireshark. This analyzer reads classic PCAP in your browser and summarizes link types, protocols, top endpoints and the first packets for Ethernet, IPv4/IPv6, TCP and UDP.",
    ...generic("choose a .pcap file"),
    useCases: ["Triage captures during incident response.", "Find the main hosts and ports in a capture.", "Get oriented in network forensics CTF challenges."],
  },
  "string-extractor": {
    description: "Extract printable ASCII strings from binaries to find URLs, paths and suspicious commands.",
    intro: "Like the Unix strings command, this tool pulls readable text out of binaries — often revealing URLs, file paths, commands, error messages and flags — without uploading the file.",
    ...generic("choose a file"),
    useCases: ["Find C2 URLs and commands in malware samples.", "Look for hard-coded credentials in firmware.", "Find flags hidden in binaries during CTFs."],
  },
  "timestamp-decoder": {
    description: "Decode Unix seconds/milliseconds, Windows FILETIME and WebKit times to UTC and local time.",
    intro: "Forensic artifacts store time in many formats. Convert Unix seconds or milliseconds, Windows FILETIME and Chrome/WebKit timestamps into ISO 8601 UTC, Taipei time and your browser's local time.",
    ...generic("click Decode time"),
    useCases: ["Build incident timelines from logs and artifacts.", "Read browser history and registry timestamps.", "Convert timestamps in CTF forensics challenges."],
  },
  "secret-scanner": {
    description: "Find private keys, JWTs, cloud keys and common tokens in code, config or logs before they leak.",
    intro: "Leaked secrets are one of the most common breach causes. Paste code, config or logs to find private keys, JWTs, AWS and cloud keys and common API tokens. Findings are masked and nothing is stored.",
    ...generic("paste content to scan it live"),
    useCases: ["Check code and config before committing or sharing.", "Review logs for accidentally logged credentials.", "Audit pasted snippets in code review."],
  },
  "hash-identifier": {
    description: "Identify likely MD5, SHA, bcrypt, Argon2, NTLM and other hash types from length and format.",
    intro: "Before cracking or comparing a hash you need to know its type. This identifier uses character set, length and prefixes to suggest candidates such as MD5, SHA-1/256/512, NTLM, bcrypt, Argon2 and crypt formats.",
    ...generic("enter a hash"),
    useCases: ["Identify hashes found in dumps during authorized assessments.", "Choose the right hashcat or John mode.", "Recognize hash formats in CTF challenges."],
  },
  "hex-viewer": {
    description: "View the first 64 KB of a local file as offset, hex and ASCII columns.",
    intro: "A hex view shows exactly what's in a file. See offsets, hex bytes and ASCII side by side for the first 64 KB of any file — useful for headers, embedded strings and file format analysis.",
    ...generic("choose a file"),
    useCases: ["Inspect file headers and structures.", "Look for embedded data and anomalies.", "Analyze unknown files in forensics CTFs."],
  },
  "url-risk-analyzer": {
    description: "Break down a URL and flag embedded credentials, Punycode, IP hosts, odd ports and obfuscation.",
    intro: "Phishing links hide their real destination with tricks like user@host, Punycode lookalikes, raw IPs and heavy encoding. This analyzer splits a URL into parts and flags each risk without ever visiting it.",
    ...generic("click Break down URL"),
    useCases: ["Triage suspicious links from users and email gateways.", "Explain phishing tricks in awareness training.", "Inspect URLs safely during investigations."],
  },
  "chmod-calculator": {
    description: "Convert between rwx permissions and octal modes, with warnings for world-writable, SUID and SGID.",
    intro: "Translate octal modes like 755 or 4755 into symbolic rwx permissions and back. The calculator also warns about world-writable files and SUID/SGID bits that can lead to privilege escalation.",
    ...generic("enter an octal mode"),
    useCases: ["Set correct permissions on servers and containers.", "Review risky permissions in Linux audits.", "Understand SUID binaries in privilege-escalation CTFs."],
  },
  "xor-tool": {
    description: "XOR with a text or hex key, and brute-force single-byte XOR ranked by readability.",
    intro: "XOR is everywhere in malware and CTFs. Apply a repeating text or hex key, or brute-force all 256 single-byte keys and get the most English-like results first, including flag{...} formats.",
    ...generic("run XOR or brute force"),
    useCases: ["Decode XOR-obfuscated strings in malware.", "Solve single-byte XOR crypto challenges.", "Test repeating-key XOR ciphertexts."],
  },
  "caesar-bruteforce": {
    description: "List all 26 Caesar shifts at once to spot ROT13 and classical cipher plaintext.",
    intro: "The Caesar cipher has only 26 keys, so the fastest attack is to try them all. Paste ciphertext to see every shift at once and spot the readable one — including ROT13.",
    ...generic("paste ciphertext"),
    useCases: ["Solve Caesar and ROT13 puzzles in CTFs.", "Decode ROT13 spoilers and obfuscated text.", "Teach classical cryptography."],
  },
  "base-ascii-converter": {
    description: "Convert between binary, octal, decimal, hex and ASCII bytes, with space-separated input.",
    intro: "CTF data often arrives as binary, octal, decimal or hex numbers. Convert space-separated values between bases, or straight to and from ASCII text.",
    ...generic("choose a conversion"),
    useCases: ["Decode binary or decimal byte strings into text.", "Convert values between bases while reversing.", "Prepare byte values for exploits."],
  },
  "integer-packer": {
    description: "Pack integers into p16/p32/p64 little- or big-endian bytes, or unpack hex back to numbers.",
    intro: "Exploit development constantly converts addresses to bytes and back. This tool mirrors pwntools' p16/p32/p64 and u16/u32/u64 with little- and big-endian options.",
    ...generic("click Pack or Unpack"),
    useCases: ["Build return addresses and ROP chain values.", "Read leaked addresses from memory dumps.", "Check endianness while debugging binaries."],
  },
  "rsa-math-helper": {
    description: "Compute GCD, modular inverses and modular exponentiation for RSA CTF math.",
    intro: "Many RSA challenges come down to a few number-theory operations. Compute GCDs, modular inverses and fast modular exponentiation on arbitrarily large integers with BigInt.",
    ...generic("choose an operation"),
    useCases: ["Compute d = e⁻¹ mod φ(n) by hand.", "Check for shared factors between moduli with GCD.", "Encrypt or decrypt with known keys."],
  },
  "unicode-escape-codec": {
    description: "Encode and decode JavaScript escapes, Unicode code points and HTML numeric entities safely.",
    intro: "Unicode and escape sequences hide strings in JavaScript, HTML, XSS payloads, malware configs and CTFs. This tool converts them to plain text without running scripts or parsing HTML tags.",
    steps: ["Choose JavaScript escapes, Unicode code points or HTML numeric entities.", "Paste escaped text and click Decode, or paste plain text and click Encode.", "Inspect the plain-text result and continue with the URL or Base64 tools if needed."],
    useCases: ["Decode \\u, \\x and \\u{...} obfuscated JavaScript strings.", "Convert U+XXXX code points to spot lookalike characters.", "Analyze HTML-entity-encoded XSS payloads and phishing content."],
  },
  "layered-decoder": {
    description: "Detect and peel off URL, Base64, hex, JavaScript escape and HTML entity layers step by step.",
    intro: "Malware strings, phishing links and CTF challenges often stack URL encoding, Base64, hex and Unicode escapes. This decoder identifies each layer within safe limits and shows every step.",
    steps: ["Paste a string you suspect is encoded several times and choose the maximum layers.", "Review each step's detected format and length change.", "Copy the final text, or continue with a single-format tool if another layer remains."],
    useCases: ["Unwrap URL-encoded Base64 or hex CTF payloads.", "Trace obfuscation layers in malicious JavaScript or PowerShell.", "Analyze unknown strings with depth and output limits."],
  },
  "path-traversal-analyzer": {
    description: "Decode percent-encoding layers, normalize separators and flag parent directories, null bytes and parser gaps.",
    intro: "Directory traversal and LFI payloads hide behind double encoding, backslashes and null bytes. This tool performs lexical analysis only — it never reads files or contacts any site.",
    steps: ["Paste a URL path, Windows path or suspicious parameter and choose the decoding depth.", "Review each decoding layer, the normalized path and parent-directory segments.", "Use the findings to verify canonicalization, base directories and allowlists in the app."],
    useCases: ["Analyze ../, %2e%2e and double-encoded payloads in logs and WAF alerts.", "Compare how mixed Windows and POSIX separators are parsed.", "Spot null bytes, absolute paths and base-directory escapes."],
  },
  "vigenere-cipher": {
    description: "Encrypt or decrypt Vigenère with a key, or crack an unknown key from ciphertext alone.",
    intro: "Vigenère is the classic polyalphabetic cipher in CTF crypto. Beyond encrypting and decrypting with a known key, this tool estimates the key length with the index of coincidence, solves each column by letter frequency, then refines the key against English word and n-gram scores.",
    steps: ["Paste the ciphertext, keeping spaces and punctuation to improve scoring.", "Click Crack the key and review the top-ranked keys and plaintexts.", "If a few letters are off, fix the key by hand and click Decrypt with key."],
    useCases: ["Solve CTF Vigenère challenges that only give ciphertext.", "Encrypt or decrypt messages with a known key.", "Demonstrate Kasiski/Friedman analysis in class."],
  },
  "classic-ciphers": {
    description: "Atbash, ROT47, Affine, Rail Fence and Bacon in one place, with brute force for Affine and Rail Fence.",
    intro: "Classical CTF puzzles often use Atbash, ROT47, the Affine cipher, Rail Fence transposition or Bacon's cipher. This toolkit handles all five, and brute-forces every Affine key and rail count, ranked by how English the output reads.",
    steps: ["Pick the cipher above, or click Load example to see a sample ciphertext.", "Decrypt directly if you know the parameters; otherwise click Brute force.", "Start from the top-ranked candidate and copy it once it reads correctly."],
    useCases: ["Recognize and reverse Atbash or ROT47 obfuscation.", "Try all 312 Affine keys and every rail count automatically.", "Turn AABAB-style Bacon ciphertext back into letters."],
  },
  "morse-code": {
    description: "Translate Morse code to and from letters, digits and punctuation, accepting several separators.",
    intro: "Morse code turns up in audio, images and text challenges. Convert in both directions; words can be separated by /, | or new lines, and symbols like · and — are accepted too.",
    ...generic("choose Decode Morse or Text to Morse"),
    useCases: ["Decode Morse from CTF misc challenges.", "Encode messages for puzzles and escape rooms.", "Check transcriptions of Morse audio."],
  },
  "base-family-codec": {
    description: "Encode and decode Base32, Base58 (Bitcoin), Base62, Ascii85 and Base91, with auto-detection.",
    intro: "CTFs love wrapping flags in Base32, Base58, Ascii85 or Base91 — they look like Base64 but ordinary decoders fail. This codec supports all five and can try every format at once to show which one produces readable text.",
    steps: ["Paste the suspicious string and click Auto-detect to see which Base decodes to readable text.", "Select that encoding and click Decode to see the text and raw bytes.", "If the result is still encoded, continue with the layered decoder."],
    useCases: ["Decode Base58 and Base91 strings in CTF challenges.", "Recognize Base32 (A–Z and 2–7), common in TOTP secrets.", "Handle Ascii85 data from PDF and PostScript files."],
  },
  "frequency-analysis": {
    description: "Analyze letter frequency, index of coincidence and bigrams against English to identify ciphers.",
    intro: "Frequency analysis is the first step in classical cryptanalysis. See letter frequencies against English averages, the index of coincidence that hints at mono- versus polyalphabetic ciphers, common bigrams and the most likely Caesar shift.",
    ...generic("paste ciphertext to analyze it live"),
    useCases: ["Decide whether a ciphertext is Caesar, substitution or Vigenère.", "Guide manual substitution cipher solving.", "Teach how frequency analysis breaks classical ciphers."],
  },
  "rsa-solver": {
    description: "Enter n, e and c to try small-e roots, trial division, Fermat, Wiener and Pollard's rho, then decrypt.",
    intro: "RSA is a CTF crypto staple. This solver tries known p/q/d, small-exponent roots, trial division, Fermat factorization for close primes, Wiener's attack for small d and Pollard's rho, then computes d and shows the plaintext with long_to_bytes.",
    steps: ["Enter n, e and c in decimal or 0x-prefixed hex.", "Add p, q or d if you already know them, then click Solve.", "Read the steps and plaintext. If n can't be factored, look it up on factordb and fill in p and q."],
    useCases: ["Solve challenges with tiny moduli or primes that are too close.", "Handle e = 3 when the message wasn't reduced by the modulus.", "Compute φ(n), d and the plaintext from known factors."],
  },
  "brainfuck-interpreter": {
    description: "Run Brainfuck or Ook! programs in the browser with a 5-million-step limit.",
    intro: "Esoteric languages are a CTF misc favorite. Paste Brainfuck or Ook! code to run it and see the output, with optional program input and a step limit so infinite loops can't freeze your tab.",
    ...generic("click Run"),
    useCases: ["Decode Brainfuck and Ook! puzzles.", "Test small Brainfuck programs.", "Explore esoteric languages for fun."],
  },
  "jwt-forger": {
    description: "Edit a JWT payload and re-sign it with alg=none or HS256/384/512 for CTFs and authorized testing.",
    intro: "Common web CTF bugs include servers that accept alg=none or use crackable HMAC keys. Load an existing token, change the payload (for example role → admin) and re-sign it with none or a chosen secret. Use only in CTFs and authorized tests.",
    steps: ["Paste the JWT and click Load header & payload.", "Edit the payload, choose none or HS256, and enter a secret if needed.", "Generate the new token and send it to the challenge or test environment."],
    useCases: ["Test whether a server wrongly accepts unsigned alg=none tokens.", "Re-sign escalated tokens with a cracked weak key.", "Reproduce JWT verification flaws in pentest reports."],
  },
  "lsb-steganography": {
    description: "Like Stegsolve: view R/G/B/A bit planes and extract text or files hidden in pixel LSBs.",
    intro: "Image steganography is a CTF forensics regular, and the most common trick hides data in each pixel's least significant bit. View every channel's bit planes and extract hidden bytes with any channel combination and bit order — images are never uploaded.",
    steps: ["Drop a PNG or BMP image, or paste a screenshot with Ctrl + V.", "Switch between channels and bits 0–7 to look for text or shapes in the bit planes.", "Choose channels and bit order to extract data, then copy the text or download the bytes."],
    useCases: ["Find flags hidden in a PNG's least significant bits.", "Spot QR codes or text drawn into a bit plane.", "Extract embedded files, then analyze them with the hidden data scanner."],
  },
  "qr-code-decoder": {
    description: "Read QR codes from images or screenshots, including inverted codes; paste with Ctrl + V.",
    intro: "QR codes appear in CTF misc challenges, phishing (quishing) emails and posters. Upload, drop or paste an image to read the code locally, including inverted QR codes. URLs are flagged so you can check them before opening.",
    ...generic("choose, drop or paste an image"),
    useCases: ["Decode QR codes in CTF challenges.", "Inspect QR phishing (quishing) emails safely.", "Read QR codes from screenshots without a phone."],
  },
  "hidden-data-scanner": {
    description: "Like binwalk: find embedded ZIP, PNG, PDF and other files, PNG text chunks, JPEG comments and trailing data.",
    intro: "Forensics challenges often append archives to images or hide flags in PNG text chunks and JPEG comments. This scanner checks every offset for magic bytes, lets you extract each embedded file, and flags data after the end of the image.",
    steps: ["Choose or drop a file (up to 10 MB). It never leaves your browser.", "Review the file signatures, offsets and PNG/JPEG structure clues.", "Click Extract to save an embedded file and analyze it with the matching tool."],
    useCases: ["Find ZIP or RAR archives appended to JPEG or PNG files.", "Read hints in PNG tEXt chunks and JPEG COM comments.", "Search a file for flag{...} strings quickly."],
  },
  "symmetric-cipher": {
    description: "Encrypt and decrypt AES, DES, 3DES and RC4 in your browser with ECB, CBC and CTR modes, PKCS#7 padding and text, hex or Base64 I/O.",
    intro: "CTF crypto and reversing challenges often hand you a key, an IV and a ciphertext and ask you to recover an AES-, DES- or RC4-encrypted flag. Web Crypto has no ECB, DES or RC4, so this tool implements them in plain JavaScript, and the key, IV and data each take text, hex or Base64.",
    steps: ["Pick the algorithm and mode (ECB, CBC or CTR), then enter the key and IV and set their formats.", "Paste the ciphertext, choose its format and click Decrypt — or paste plaintext and click Encrypt.", "Switch the output format to inspect the result. On a padding error, check the key and IV or turn off PKCS#7 padding."],
    useCases: ["Decrypt AES-CBC or ECB strings after finding the key while reversing a binary.", "Verify the RC4 or DES keys used in a malware configuration.", "Check your own encryption code against a reference implementation."],
  },
  "cyclic-pattern": {
    description: "Generate the same de Bruijn pattern as pwntools cyclic(), then paste the crashing EIP/RIP to get your buffer overflow offset.",
    intro: "The first step in most pwn challenges is finding how many bytes it takes to overwrite the return address. This tool generates exactly the same de Bruijn sequence as pwntools cyclic(); paste the EIP/RIP value after the crash and you get the offset immediately, with nothing to install.",
    steps: ["Choose 32- or 64-bit, set a length and generate the pattern, then feed it to the program to crash it.", "In gdb, read EIP/RIP or the 8 bytes RSP points to and copy the value.", "Paste it on the right and click Find offset to get the padding length for your exploit."],
    useCases: ["Find the offset that overwrites the saved return address in a stack overflow.", "Replace pattern_create/pattern_offset where pwntools or Metasploit isn't installed.", "Locate which part of your input ended up on RSP in a 64-bit binary."],
  },
  "compression-codec": {
    description: "Detect and decompress gzip, zlib and raw deflate data from Base64, hex or files — and compress text back.",
    intro: "In CTFs and malware analysis, Base64 that decodes to garbage is often zlib- or gzip-compressed data: PowerShell payloads, cookies or PDF streams. This tool reads the magic bytes to pick the format and decompresses it entirely in your browser.",
    steps: ["Paste Base64 or hex compressed data and choose its format, or drop a .gz file.", "Leave Auto-detect selected and click Decompress; the tool chooses gzip, zlib or raw deflate.", "Switch the output format to inspect the result, or download the bytes for other tools."],
    useCases: ["Decode Base64 strings that start with eJ (zlib) or H4sI (gzip).", "Unpack PowerShell payloads compressed with DeflateStream or GzipStream.", "Compress text as zlib or gzip for payload testing and comparison."],
  },
  "zip-inspector": {
    description: "List ZIP entries, comments and CRC32s, detect and fix pseudo-encryption, and crack ZipCrypto passwords with a wordlist.",
    intro: "ZIP files are CTF misc regulars: pseudo-encryption, hints in comments, archives glued to images and weak passwords. This tool parses the ZIP structure in your browser, tells real encryption from fake, and tries ZipCrypto passwords from a built-in list of common passwords or your own wordlist.",
    steps: ["Drop a ZIP file (or an image with a ZIP appended) to see the entries, comment and CRC32s.", "If an entry shows Pseudo-encrypted, preview it directly or download the repaired ZIP.", "For real encryption, enter the password or paste a custom wordlist and click Dictionary attack."],
    useCases: ["Beat CTF pseudo-encryption where only the encryption flag was set.", "Recover ZipCrypto passwords with common weak passwords and custom wordlists.", "Read ZIP comments and check for data hidden before or after the archive."],
  },
  "png-crc-fixer": {
    description: "Check every PNG chunk CRC, brute-force tampered width and height, cross-check IDAT size and export the repaired image.",
    intro: "A classic CTF misc image challenge: the PNG height has been shrunk so the flag is cropped off, but the IHDR CRC was still computed from the original size. This tool checks every chunk CRC, brute-forces the width and height that match it, cross-checks against the inflated IDAT size, and lets you preview and download the repaired image.",
    steps: ["Drop a PNG to see its IHDR size and whether each chunk CRC is valid.", "If the IHDR CRC is wrong, the size found by brute force is filled in for you; you can also adjust it by hand.", "Click Repair and preview to check the full image, then download the repaired PNG."],
    useCases: ["Recover flags hidden below a PNG whose height was reduced.", "Fix PNGs that image viewers refuse to open because of bad chunk CRCs.", "Catch tampering where the CRC was recomputed by comparing the IDAT data size."],
  },
  "exif-viewer": {
    description: "Read EXIF, GPS coordinates, camera model, XMP and comments from JPEG, PNG, TIFF and WebP, and strip JPEG metadata.",
    intro: "Photo EXIF can record where and when a picture was taken, the camera and the software — key clues in OSINT and CTF forensics and a common privacy leak. This tool reads EXIF, GPS, XMP and comments from JPEG, PNG, TIFF and WebP in your browser and turns GPS into clickable map coordinates.",
    steps: ["Drop a photo or image file. It never leaves your browser.", "Review the GPS coordinates, camera model, capture time and fields like UserComment and XMP.", "Before sharing a photo, download a JPEG copy with the metadata removed."],
    useCases: ["Find where a photo was taken from its GPS tags in OSINT challenges.", "Find flags hidden in ImageDescription, UserComment or XMP.", "Check and remove location-leaking metadata before sharing photos."],
  },
  "audio-spectrogram": {
    description: "Draw spectrograms of WAV, MP3 and other audio in your browser to reveal hidden text, and decode DTMF phone tones automatically.",
    intro: "Audio steganography is a CTF misc classic: text drawn into the spectrogram, or digits sent as phone dial tones (DTMF). Like Audacity or Sonic Visualiser, this tool computes a spectrogram in your browser and recognizes DTMF keys with the Goertzel algorithm — your audio is never uploaded.",
    steps: ["Drop a WAV, MP3, OGG or FLAC file (up to 10 MB and 10 minutes).", "Look for text or shapes in the spectrogram; adjust the FFT size and the maximum frequency shown.", "If there are dial tones, the decoded DTMF keys appear right away, ready to copy."],
    useCases: ["Find flag text drawn into a CTF audio file's spectrogram.", "Turn phone dial tones back into the keys pressed.", "Quickly check an audio file's dominant frequency and sample rate."],
  },
  "recipe-chain": {
    description: "Chain Base64, hex, URL, XOR, AES, decompression and more into a CyberChef-style recipe, with every intermediate result shown and a shareable link.",
    intro: "CTF data often comes in layers: Base64 inside hex, zlib inside Base64, then XOR on top. Like CyberChef, this tool lets you line operations up in order and shows each step's result live, so you can see exactly which layer fails — and save the recipe as a shareable link.",
    steps: ["Paste your input and add the first operation from the menu or the quick buttons.", "Add more operations and tweak their arguments, watching each step's preview and errors.", "Copy or download the final output, or copy a share link (steps only, never your input)."],
    useCases: ["Peel layered encodings like hex → Base64 → zlib → XOR one step at a time.", "Share your solving steps with teammates as a link.", "Reproduce how malware decodes its configuration."],
  },
  "php-unserialize": {
    description: "Turn PHP serialize() data into editable JSON and re-serialize it with string lengths recomputed; handles URL- and Base64-encoded cookies.",
    intro: "PHP deserialization bugs are a staple of web CTFs and penetration tests, and cookies or parameters often carry data like O:4:\"User\":…. Editing it by hand makes it easy to get the s: lengths wrong. This tool converts the data to order-preserving JSON, recomputes every length in UTF-8 bytes after you edit, and outputs URL- and Base64-encoded versions.",
    steps: ["Paste a serialize() string, or a URL- or Base64-encoded cookie value, and click Parse.", "Edit values in the JSON on the right — for example, set isAdmin to true.", "Click Re-serialize and copy the raw, URL-encoded or Base64 version back into your test."],
    useCases: ["Modify serialized user objects in cookies to test authorization logic.", "See which classes a PHP payload contains to assess POP gadget risk.", "Fix hand-edited data that no longer unserializes because of wrong lengths."],
  },
  "pickle-analyzer": {
    description: "Statically disassemble Python pickles without running them, listing the functions loading would import and call, with dangerous imports like os.system flagged.",
    intro: "pickle.load can call arbitrary functions while loading, so a malicious pickle, PyTorch model or cache file can run commands. Like pickletools.dis, this tool walks the opcodes one by one — without executing anything — and lists the modules and functions imported through GLOBAL/STACK_GLOBAL, flagging high-risk ones such as os, subprocess and eval.",
    steps: ["Drop a .pkl or .pt file, or paste Base64 or hex data.", "Read the verdict and the import list; high-risk entries are functions loading would call.", "For details, read the disassembly and follow REDUCE calls by offset."],
    useCases: ["Check untrusted machine learning models for embedded commands before loading them.", "Analyze pickle deserialization challenges in CTFs.", "Confirm what a suspicious pickle file would do during an incident investigation."],
  },
};
