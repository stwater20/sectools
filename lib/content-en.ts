// English page content for tools and categories. Tool names come from `englishName` in the catalog.

type Guide = { intro: string; steps: [string, string, string]; useCases: [string, string, string] };
type ToolCopy = { description: string } & Guide;

export const categoriesEn: Record<string, { name: string; title: string; summary: string; intro: string; useCase: string }> = {
  everyday: {
  "name": "Everyday",
  "title": "Everyday, Classroom & Activity Tools",
  "summary": "Timers, a stopwatch, random draws, teams and dice.",
  "intro": "Use fullscreen timing for exams and presentations, or organize a list into draws and teams. Each tool explains its controls and what it saves.",
  "useCase": "Time exams and presentations, organize classroom activities and play games."
},
  encoding: {
    name: "Encoding & Hashing",
    title: "Encoding & Hashing Tools",
    summary: "Text encodings, hashes, HMAC and SRI.",
    intro: "Encodings represent data, hashes help compare contents, and HMAC also uses a key. Choose the source format before checking the output.",
    useCase: "Handle the formats you meet in APIs, file verification, data encoding and malware analysis.",
  },
  "threat-intel": {
    name: "Threat Intel",
    title: "Threat Intelligence & Incident Response Tools",
    summary: "Organize indicators and inspect URLs and email headers.",
    intro: "Analysis uses the data you supply and does not query live reputation services. Results provide leads to investigate, not a verdict on maliciousness.",
    useCase: "Organize incident investigations, SOC alerts, phishing emails and threat intelligence.",
  },
  network: {
    name: "Network & Web",
    title: "Network, Web Security & Risk Tools",
    summary: "Subnet calculations, HTTP/DNS parsing and security configuration checks.",
    intro: "Calculate address ranges, merge CIDRs, parse messages or inspect supplied headers. These tools do not connect to or scan a target.",
    useCase: "Support network configuration, vulnerability management, web security checks and risk communication.",
  },
  auth: {
    name: "Auth & Passwords",
    title: "Password, JWT & Authentication Tools",
    summary: "JWT decoding and verification, passwords and one-time codes.",
    intro: "Decoding, signature verification and authorization are separate steps. Select the appropriate tool and check the key, algorithm and time settings.",
    useCase: "Inspect authentication flows, tokens, passwords and multi-factor setups.",
  },
  forensics: {
    name: "Forensics",
    title: "Digital Forensics & File Analysis Tools",
    summary: "Inspect file structures, image data, packets and timestamps.",
    intro: "Identify the format before choosing a view. Keep the original when extracting or modifying data; summaries are not a complete forensic examination.",
    useCase: "Triage files, timestamps and binary evidence quickly before formal forensic analysis.",
  },
  ctf: {
    name: "CTF",
    title: "CTF Solving Tools",
    summary: "Classical ciphers, RSA, XOR, serialization and layered encodings.",
    intro: "Choose tools from the challenge clues and keep intermediate results. New to CTFs? The learning section has four introductory exercises.",
    useCase: "Solve crypto, pwn, web and encoding CTF challenges.",
  },
  developer: {
    name: "Developer",
    title: "Developer Tools: JSON, Regex & UUID",
    summary: "JSON formatting, regex testing and UUID generation.",
    intro: "Small tools for coding, reading logs and writing detection rules. Everything runs in your browser, so pasted API responses and configs are never uploaded.",
    useCase: "Read API responses, write matching rules and create test data.",
  },
};

export const toolsEn: Record<string, ToolCopy> = {
  "flag-checker": {
    description: "Check a CTF flag for the expected prefix, braces, zero-width characters and trailing newlines.",
    intro: "Inspect a candidate before submission. Locate formatting issues by code point and UTF-8 byte offset. Only the event platform can validate the answer.",
    steps: ["Enter the expected prefix without braces.", "Paste the full candidate and review each highlighted character.", "Check the rules before sharing the summary. It omits the candidate."],
    useCases: ["Locate a newline copied from a terminal.", "Spot invisible characters inserted by a chat client.", "Verify the capitalization of a custom prefix."],
  },
  "file-diff": {
    description: "Compare two files byte by byte and inspect changed ranges, offsets and hex previews locally.",
    intro: "Check exactly which bytes a conversion changed. Each file can be up to 10 MB. The comparison uses fixed offsets and includes any extra bytes at the end.",
    steps: ["Choose the original A and the comparison file B.", "Read the first changed offset and inspect both previews.", "Review the JSON report before sharing the sizes, counts and offsets."],
    useCases: ["Check a file header for changes.", "Locate data appended to the end of a file.", "Verify a round trip preserved every byte."],
  },
"countdown-timer": {
  "description": "Set an exam or activity timer with a fullscreen display.",
  "intro": "Set a duration or an end time today. Sound is off by default. Keep the device and screen awake during use.",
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
  "description": "Record elapsed time and split times with a fullscreen display.",
  "intro": "Start, pause, resume or record up to 100 laps. Copy the results before reloading if you need to keep them.",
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
  "description": "Draw from a list or divide it into a chosen number of random groups.",
  "intro": "Enter one name per line. Identical names count as one entry, so add an identifier when needed. Team sizes differ by at most one.",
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
  "description": "Roll dice or flip coins, with totals and the last ten results.",
  "intro": "Choose the die type and count, or switch to coins. Each result is independent of previous rolls.",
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
    description: "Calculate SHA-1, SHA-256, SHA-384 and SHA-512 hashes of text.",
    intro: "Text is hashed as UTF-8 bytes. Spaces and line endings affect the digest, so check them when comparing results.",
    useCases: ["Compare two text inputs.","Check hash examples in API documentation.","Observe how line endings and encoding affect a digest."],
    steps: [
      "Paste the text, preserving spaces and line endings.",
      "Calculate the hashes and inspect each algorithm's result.",
      "Copy the digest and compare it with a reference using the same algorithm.",
    ],
  },
  "base64-codec": {
    description: "Convert text to Base64 or decode Base64 as UTF-8 text.",
    intro: "Base64 represents data; it does not keep it secret. Use this tool for text, or the recipe workspace to download decoded binary data.",
    useCases: ["Inspect Base64 fields in APIs.","Decode text in CTF challenges.","Test UTF-8 conversion of Chinese text."],
    steps: [
      "Paste text or a Base64 string.",
      "Choose encode or decode.",
      "Inspect the output. Use the recipe workspace for binary results.",
    ],
  },
  "url-codec": {
    description: "Encode or decode percent escapes in URLs and parameters.",
    intro: "Paste the part you want to convert, such as a query parameter value. Check slashes, question marks and equals signs before reusing the result in a URL.",
    useCases: ["Read percent-encoded parameters in logs.","Encode special characters in parameter values.","Inspect encoded URL fragments in challenges."],
    steps: [
      "Paste a URL fragment or parameter value.",
      "Choose encode or decode.",
      "Check special characters before putting the result back into its parameter.",
    ],
  },
  "hmac-generator": {
    description: "Compute HMAC-SHA256, SHA384 or SHA512 with a supplied key.",
    intro: "HMAC depends on both the message and the key. When checking API signatures, match the encoding, field order and line endings used by the sender.",
    useCases: ["Compare API request signatures.","Check examples with a known shared key.","Investigate encoding or line-ending mismatches."],
    steps: [
      "Enter the message and shared key.",
      "Select an algorithm and calculate the HMAC.",
      "Compare the result in the same format as the receiver or reference signature.",
    ],
  },
  "sri-generator": {
    description: "Generate a SHA-384 integrity attribute from resource contents.",
    intro: "Paste the complete script or stylesheet, not its URL. Recalculate the SRI value whenever the file contents change.",
    useCases: ["Prepare an integrity attribute for a script or stylesheet.","Recalculate integrity after changing resource contents.","Compare SRI values in deployment settings."],
    steps: [
      "Paste the complete resource contents.",
      "Calculate the SHA-384 integrity value.",
      "Use the result in the resource's script or link integrity attribute.",
    ],
  },
  "jwt-decoder": {
    description: "Read a JWT's header, payload and expiration time.",
    intro: "Decoding shows what a token contains, not who signed it. Use the JWT signature verifier to check its signature.",
    useCases: ["Inspect claims while debugging an API.","Read token timestamps.","Find values in CTF JWT challenges."],
    steps: [
      "Paste the complete JWT, including its separators.",
      "Decode it and inspect the header, payload and time claims.",
      "Use the signature verifier when you need to check the signature.",
    ],
  },
  "jwt-signature-verifier": {
    description: "Verify HS, RS, PS and ES JWT signatures with a secret or JWK.",
    intro: "Choose the expected algorithm and supply the matching key. A valid signature still needs application checks for expiry, issuer, audience and permissions.",
    useCases: ["Confirm that a service signs tokens with the expected key.", "Test whether a guessed weak HMAC secret is correct in a CTF.", "Debug signature failures between identity providers and APIs."],
    steps: [
      "Paste the JWT and select the expected algorithm.",
      "Provide the shared secret or public JWK, then verify.",
      "Read the signature result separately from expiry and claim checks.",
    ],
  },
  "password-generator": {
    description: "Generate random passwords with a chosen length and character set.",
    intro: "Choose the length and character types required by the service. Use a different password for each account and store it in a password manager.",
    useCases: ["Generate a password for an account.","Create a random secret for testing.","Compare length and character-set options."],
    steps: [
      "Set the length and allowed character types.",
      "Generate a password, adjusting the rules if the service requires it.",
      "Copy it into your password manager.",
    ],
  },
  "password-strength": {
    description: "Check password length, repeated characters and common patterns.",
    intro: "The score is an estimate based on the string. It does not query breach databases or guarantee resistance to guessing.",
    useCases: ["Check length and repeated patterns.","Compare candidate passwords.","Demonstrate common password weaknesses."],
    steps: [
      "Enter the string to assess.",
      "Read the length, entropy estimate and pattern findings.",
      "Increase its length or use a randomly generated password as appropriate.",
    ],
  },
  "otp-generator": {
    description: "Calculate TOTP or HOTP codes from a shared secret.",
    intro: "TOTP uses the current time; HOTP uses a counter. If codes differ, compare the secret, algorithm, digits and time or counter settings.",
    useCases: ["Debug MFA enrollment and clock-drift issues.", "Generate codes for test accounts in automated QA.", "Solve CTF challenges that hand you a TOTP secret."],
    steps: [
      "Enter the shared secret and choose TOTP or HOTP.",
      "Set the hash algorithm, digits, and period or counter.",
      "Generate a code and compare it with a client using the same settings.",
    ],
  },
  "ioc-extractor": {
    description: "Extract IPs, domains, URLs, email addresses and hashes from text.",
    intro: "Paste logs or incident notes and copy the grouped results. Matching a format does not establish that an item is malicious.",
    useCases: ["Extract indicators from a report.","Organize addresses and domains from logs.","Prepare a list for further investigation."],
    steps: [
      "Paste logs, a report or other text.",
      "Extract indicators and inspect each group.",
      "Remove irrelevant matches before copying the list.",
    ],
  },
  "url-defanger": {
    description: "Defang URLs with hxxps and [.] notation, or restore their original form.",
    intro: "Defang links before putting them in reports or chat to reduce accidental clicks. This does not make the destination safe or inspect its contents.",
    useCases: ["Reduce accidental clicks when sharing indicators.","Restore a defanged indicator for analysis.","Use a consistent format in reports."],
    steps: [
      "Paste URLs or an indicator list.",
      "Choose defang or refang.",
      "Review the result before using it in a report or analysis tool.",
    ],
  },
  "entropy-calculator": {
    description: "Calculate Shannon entropy and inspect character distribution.",
    intro: "Compressed, encrypted and random data can all have high entropy. Read the result alongside the file format and other evidence.",
    useCases: ["Compare character distributions.","Explore encoding and compression clues.","Observe how sample length affects the estimate."],
    steps: [
      "Paste the content to analyze.",
      "Calculate entropy and inspect the distribution.",
      "Interpret it alongside the data length and source format.",
    ],
  },
  "cidr-calculator": {
    description: "Find an IPv4 subnet's range, mask and usable host count.",
    intro: "Enter an IPv4 address and prefix, such as 192.168.1.10/24. The result separates the network address, broadcast address and host range.",
    useCases: ["Calculate IPv4 subnet boundaries.","Review network ranges in firewall rules.","Practice CIDR notation."],
    steps: [
      "Enter an IPv4 address and prefix.",
      "Calculate the subnet details.",
      "Check the range, mask and host count before using them in configuration.",
    ],
  },
  "ip-address-converter": {
    description: "Convert IPv4 and IPv6 addresses to integers, hex, binary and reverse DNS names.",
    intro: "This converts address notation without querying DNS or connecting to the IP. IPv6 results include compressed and expanded forms.",
    useCases: ["Decode integer or hex IPs used to obfuscate URLs.", "Normalize IPv6 addresses for log correlation.", "Build PTR names for reverse DNS lookups."],
    steps: [
      "Enter an IPv4 or IPv6 address.",
      "Parse the address to see its normalized representations.",
      "Copy the integer, hex, binary or reverse DNS form you need.",
    ],
  },
  "ipv6-cidr-calculator": {
    description: "Calculate IPv6 subnet ranges, address counts and reverse DNS zones.",
    intro: "Enter an IPv6 address and prefix. IPv6 has no IPv4-style broadcast address; assess allocation against your network configuration.",
    useCases: ["Plan IPv6 allocations and delegations.", "Write IPv6 firewall rules with correct boundaries.", "Set up reverse DNS zones for IPv6 prefixes."],
    steps: [
      "Enter an IPv6 address with a prefix length.",
      "Calculate the network and address range.",
      "Review the address count and reverse DNS zone.",
    ],
  },
  "ipv4-cidr-aggregator": {
    description: "Merge IPv4 addresses and subnets into an equivalent CIDR list.",
    intro: "Enter one IP or CIDR per line. Overlapping and mergeable adjacent ranges are combined without adding addresses outside the original list.",
    useCases: ["Shrink blocklists and allowlists for firewalls.", "Clean up cloud provider IP ranges.", "De-duplicate indicators from several feeds."],
    steps: [
      "Enter one IPv4 address or CIDR per line.",
      "Aggregate the ranges.",
      "Compare the resulting coverage with the original list before using it.",
    ],
  },
  "cvss-calculator": {
    description: "Calculate CVSS v3.1 base scores and vector strings.",
    intro: "Select metrics that describe the vulnerability. This is a base score; it does not include asset value or other environmental factors.",
    useCases: ["Calculate a CVSS v3.1 base score.","Compare metric choices.","Record a score with its vector."],
    steps: [
      "Select each base metric from the vulnerability conditions.",
      "Read the resulting score and severity.",
      "Copy the vector and record the reasoning behind your choices.",
    ],
  },
  "security-headers-analyzer": {
    description: "Check pasted HTTP response headers for common security settings.",
    intro: "Copy response headers from browser developer tools or curl. This tool does not scan a URL or inspect responses you have not supplied.",
    useCases: ["Review copied response headers.","Compare settings before and after deployment.","Collect configuration checks for a review."],
    steps: [
      "Obtain the full HTTP response headers.",
      "Paste them and run the analysis.",
      "Review findings and recheck actual responses after changes.",
    ],
  },
  "csp-policy-analyzer": {
    description: "Inspect CSP directives, allowed sources and permissive settings.",
    intro: "Paste the Content-Security-Policy value. Review flagged settings and test the policy against the site's scripts, styles and embedded content.",
    useCases: ["Harden a CSP before enforcing it.", "Review CSPs in web application security assessments.", "Find XSS bypass opportunities in CTFs."],
    steps: [
      "Paste the Content-Security-Policy header value.",
      "Analyze the directives and allowed sources.",
      "Review findings against the resources the site actually needs.",
    ],
  },
  "http-message-parser": {
    description: "Parse headers, parameters, cookies and forms in raw HTTP messages.",
    intro: "Paste a raw request or response, keeping the blank line between headers and body. Parsing does not send the request.",
    useCases: ["Read raw traffic captured during web testing.", "Spot Content-Length / Transfer-Encoding conflicts.", "Find credentials and cookies before sharing captures."],
    steps: [
      "Paste a raw HTTP request or response.",
      "Parse the message while preserving the blank line before the body.",
      "Inspect headers, parameters, cookies and any ambiguity warnings.",
    ],
  },
  "dns-message-decoder": {
    description: "Decode hex or Base64 DNS messages into headers, questions and records.",
    intro: "This parses DNS wire messages rather than looking up domains. Supply the message bytes and inspect fields by record type.",
    useCases: ["Inspect DNS-over-HTTPS payloads.", "Investigate suspicious DNS traffic and tunneling.", "Decode DNS packets in network forensics challenges."],
    steps: [
      "Paste a DNS wire message in hex or Base64.",
      "Select the matching input format and decode.",
      "Read header flags, questions and supported resource records.",
    ],
  },
  "email-header-analyzer": {
    description: "Read email relay hops and SPF, DKIM and DMARC results.",
    intro: "Use the complete raw headers from your mail client. Authentication-Results can be forged; prioritize records added by your trusted mail gateway.",
    useCases: ["Review a reported phishing email.","Compare sender and reply-to fields.","Read authentication records from a trusted mail gateway."],
    steps: [
      "Open the raw message or full headers in your mail client.",
      "Paste the headers and analyze them.",
      "Compare sender addresses, relay hops and results from trusted gateways.",
    ],
  },
  "file-signature-checker": {
    description: "Compare a file's magic bytes with its extension.",
    intro: "Extensions can be renamed; leading bytes provide a separate clue to the format. A matching signature does not prove that a file is intact or safe.",
    useCases: ["Compare a file header with its extension.","Identify candidate formats for an unknown file.","Choose a parser for a CTF file."],
    steps: [
      "Choose a file.",
      "Inspect its leading bytes and candidate formats.",
      "Compare the extension and continue with a format-specific tool if needed.",
    ],
  },
  "pcap-summary-analyzer": {
    description: "Read classic PCAP files and list protocols, endpoints and the first 200 packets.",
    intro: "Use the summary to see which hosts and protocols appear in a capture. For stream reassembly and detailed protocol analysis, use a full packet analyzer such as Wireshark.",
    useCases: ["Triage captures during incident response.", "Find the main hosts and ports in a capture.", "Get oriented in network forensics CTF challenges."],
    steps: [
      "Choose a classic PCAP file.",
      "Inspect the protocol and endpoint summary.",
      "Review packet rows and use a full packet analyzer for deeper investigation.",
    ],
  },
  "string-extractor": {
    description: "Extract printable ASCII strings from a binary file.",
    intro: "Set a minimum length and look for URLs, paths or other text. Missing content may use another encoding, be compressed or contain no text.",
    useCases: ["Locate readable strings in binary data.","Inspect URLs or paths in a file.","Search for text clues in CTF files."],
    steps: [
      "Choose a binary file.",
      "Set the minimum string length and extract.",
      "Search or copy URLs, paths and other text from the results.",
    ],
  },
  "timestamp-decoder": {
    description: "Convert Unix, FILETIME and WebKit timestamps.",
    intro: "Check the unit and epoch first. Mixing seconds with milliseconds produces the wrong date; also check the display timezone when comparing systems.",
    useCases: ["Compare timestamp formats in logs.","Check seconds versus milliseconds.","Read times in forensic exercises."],
    steps: [
      "Paste a timestamp.",
      "Choose its format or inspect the detected candidates.",
      "Check the resulting date, time and display timezone.",
    ],
  },
  "secret-scanner": {
    description: "Find possible private keys, tokens and cloud credentials in text.",
    intro: "The scanner looks for candidate values by pattern and does not validate them with providers. No matches does not prove the absence of secrets. Revoke or rotate confirmed leaks.",
    useCases: ["Review snippets before sharing them.","Check logs for credential-like values.","Inspect candidate secret matches in configuration text."],
    steps: [
      "Paste code, configuration or logs.",
      "Scan and review candidate values and patterns.",
      "Check for false positives and revoke or rotate confirmed leaked credentials.",
    ],
  },
  "hash-identifier": {
    description: "List possible hash types from a value's length and format.",
    intro: "Several algorithms can share the same format, and some values are just identifiers. Candidates narrow the search; they do not identify an algorithm conclusively or recover the input.",
    useCases: ["List candidate algorithms for a hash-like string.","Narrow formats in a CTF challenge.","Compare digest lengths and character rules."],
    steps: [
      "Paste the complete hash string.",
      "Inspect candidates that match its characters, length and format.",
      "Use the source and known prefixes to narrow the possibilities.",
    ],
  },
  "hex-viewer": {
    description: "Inspect the first 64 KB of a file as offsets, hex and ASCII.",
    intro: "Offsets show byte positions in the file. The ASCII column displays printable characters only; other bytes are still present in the hex column.",
    useCases: ["Read file headers.","Inspect bytes at an offset.","Compare text and hexadecimal views."],
    steps: [
      "Choose a file.",
      "Compare the offset, hex and ASCII columns.",
      "Record offsets that need a closer look in a format-specific tool.",
    ],
  },
  "url-risk-analyzer": {
    description: "Inspect URL hosts, ports, user information and encoding.",
    intro: "Inspect a link without visiting it. Results do not include redirect destinations, live reputation data or page contents.",
    useCases: ["Inspect the hostname of a suspicious URL.","Read encoded URL components.","Explain misleading URL structures."],
    steps: [
      "Paste the complete URL without opening it.",
      "Inspect the host, port, user information and encoding.",
      "Review findings against the source message and investigate further in an isolated environment if needed.",
    ],
  },
  "chmod-calculator": {
    description: "Convert between rwx permissions and octal chmod modes.",
    intro: "Set owner, group and other permissions, then review special bits. The calculated mode is not applied to any files.",
    useCases: ["Check Linux file permission modes.","Read octal chmod notation.","Inspect SUID, SGID and writable permissions."],
    steps: [
      "Select read, write and execute permissions or enter a mode.",
      "Review the rwx and octal forms.",
      "Check special bits and findings before applying the mode yourself.",
    ],
  },
  "xor-tool": {
    description: "Apply a text or hex XOR key, or inspect single-byte XOR candidates.",
    intro: "Repeating-key XOR cycles through the key bytes. Brute-force rankings use readability; confirm candidates against the challenge format or known content.",
    useCases: ["Decode repeating-key XOR.","Inspect single-byte XOR candidates.","Compare text and hex key representations."],
    steps: [
      "Choose an input format and paste the data.",
      "Supply a key or try single-byte brute force.",
      "Inspect text or hex output and compare it with a known format.",
    ],
  },
  "caesar-bruteforce": {
    description: "List all 26 Caesar cipher shifts.",
    intro: "Inspect each shifted result for plausible plaintext. ROT13 is the shift of 13; digits and punctuation are left unchanged.",
    useCases: ["Recognize ROT13 strings.","Practice Caesar substitution.","Compare shifts and letter distributions."],
    steps: [
      "Paste the ciphertext.",
      "List all shifts.",
      "Inspect plausible plaintext and record its shift.",
    ],
  },
  "base-ascii-converter": {
    description: "Convert binary, octal, decimal, hex and ASCII bytes.",
    intro: "Choose the input base before pasting byte values. ASCII conversion works on bytes and is not a general Unicode encoding converter.",
    useCases: ["Read hexadecimal bytes.","Convert strings represented as numeric byte values.","Compare binary and decimal representations."],
    steps: [
      "Choose the input base or text format.",
      "Paste the data and convert it.",
      "Compare the other bases and ASCII representation.",
    ],
  },
  "integer-packer": {
    description: "Pack 16-, 32- or 64-bit integers into bytes, or unpack them.",
    intro: "Width and byte order both affect the output. Check the target architecture before choosing little or big endian for an address.",
    useCases: ["Prepare address bytes for CTF tests.","Read integers from binary files.","Compare little-endian and big-endian representations."],
    steps: [
      "Choose packing or unpacking and enter an integer or hex.",
      "Select 16, 32 or 64 bits and the byte order.",
      "Copy the output and check its byte length against the target.",
    ],
  },
  "rsa-math-helper": {
    description: "Calculate GCDs, modular inverses and modular powers.",
    intro: "Choose an operation and enter integers. A modular inverse exists only when the value and modulus are coprime. Use these calculations to check RSA working steps.",
    useCases: ["Check number-theory calculations in RSA exercises.","Determine whether two integers are coprime.","Practice modular arithmetic."],
    steps: [
      "Choose GCD, modular inverse or modular power.",
      "Enter the integers and modulus where required.",
      "Calculate and check the result; review the parameters if no inverse exists.",
    ],
  },
  "unicode-escape-codec": {
    description: "Convert JavaScript escapes, Unicode code points and numeric HTML entities.",
    intro: "Choose the matching format before encoding or decoding. The tool converts characters without executing JavaScript or rendering supplied HTML.",
    steps: ["Choose JavaScript escapes, Unicode code points or HTML numeric entities.", "Paste escaped text and click Decode, or paste plain text and click Encode.", "Inspect the plain-text result and continue with the URL or Base64 tools if needed."],
    useCases: ["Decode \\u, \\x and \\u{...} obfuscated JavaScript strings.", "Convert U+XXXX code points to spot lookalike characters.", "Analyze HTML-entity-encoded XSS payloads and phishing content."],
  },
  "layered-decoder": {
    description: "Try common encoding layers and inspect each decoded result.",
    intro: "Detection suggests possible transformations rather than proving a format. Once the order makes sense, record it in the recipe workspace.",
    steps: ["Paste a string you suspect is encoded several times and choose the maximum layers.", "Review each step's detected format and length change.", "Copy the final text, or continue with a single-format tool if another layer remains."],
    useCases: ["Unwrap URL-encoded Base64 or hex CTF payloads.", "Trace obfuscation layers in malicious JavaScript or PowerShell.", "Analyze unknown strings with depth and output limits."],
  },
  "path-traversal-analyzer": {
    description: "Decode paths and flag parent directories, null bytes and separator differences.",
    intro: "Supply a path or parameter value. The findings concern its text; exploitability depends on the server's decoding and path resolution.",
    steps: ["Paste a URL path, Windows path or suspicious parameter and choose the decoding depth.", "Review each decoding layer, the normalized path and parent-directory segments.", "Use the findings to verify canonicalization, base directories and allowlists in the app."],
    useCases: ["Analyze ../, %2e%2e and double-encoded payloads in logs and WAF alerts.", "Compare how mixed Windows and POSIX separators are parsed.", "Spot null bytes, absolute paths and base-directory escapes."],
  },
  "vigenere-cipher": {
    description: "Encrypt or decrypt Vigenère, or estimate a key from letter frequencies.",
    intro: "Use the key directly when known. Key estimation works best on longer English ciphertext and may be unreliable for short text or other languages.",
    steps: ["Paste the ciphertext, keeping spaces and punctuation to improve scoring.", "Click Crack the key and review the top-ranked keys and plaintexts.", "If a few letters are off, fix the key by hand and click Decrypt with key."],
    useCases: ["Solve CTF Vigenère challenges that only give ciphertext.", "Encrypt or decrypt messages with a known key.", "Demonstrate Kasiski/Friedman analysis in class."],
  },
  "classic-ciphers": {
    description: "Work with Atbash, ROT47, Affine, Rail Fence and Bacon ciphers.",
    intro: "Choose a cipher and set its key or rail count. Affine and Rail Fence also offer candidate lists for manual inspection.",
    steps: ["Pick the cipher above, or click Load example to see a sample ciphertext.", "Decrypt directly if you know the parameters; otherwise click Brute force.", "Start from the top-ranked candidate and copy it once it reads correctly."],
    useCases: ["Recognize and reverse Atbash or ROT47 obfuscation.", "Try all 312 Affine keys and every rail count automatically.", "Turn AABAB-style Bacon ciphertext back into letters."],
  },
  "morse-code": {
    description: "Translate Morse code, letters, numbers and punctuation.",
    intro: "Dots and dashes form characters; separators distinguish letters from words. Check spaces, slashes and line breaks if the output looks wrong.",
    useCases: ["Read messages encoded with dots and dashes.","Convert text to Morse code.","Check separator rules in a challenge."],
    steps: [
      "Paste text or Morse code.",
      "Choose the conversion direction.",
      "Check word separators and copy the result.",
    ],
  },
  "base-family-codec": {
    description: "Encode and decode Base32, Base58, Base62, Ascii85 and Base91.",
    intro: "Different alphabets can represent the same bytes. Detection provides candidates; select the variant used by the source, such as Bitcoin Base58.",
    steps: ["Paste the suspicious string and click Auto-detect to see which Base decodes to readable text.", "Select that encoding and click Decode to see the text and raw bytes.", "If the result is still encoded, continue with the layered decoder."],
    useCases: ["Decode Base58 and Base91 strings in CTF challenges.", "Recognize Base32 (A–Z and 2–7), common in TOTP secrets.", "Handle Ascii85 data from PDF and PostScript files."],
  },
  "frequency-analysis": {
    description: "Measure letter frequencies, index of coincidence and common bigrams.",
    intro: "Compare the distribution with English reference values to choose an analysis method. Short samples and non-English text can give misleading results.",
    useCases: ["Compare ciphertext frequencies with English.","Look for clues of monoalphabetic substitution.","Explore the effect of Vigenère key lengths."],
    steps: [
      "Paste the letter sequence to analyze.",
      "Inspect frequencies, index of coincidence and bigrams.",
      "Compare English references before choosing substitution or Vigenère analysis.",
    ],
  },
  "rsa-solver": {
    description: "Try small-e roots, Fermat, Wiener and Pollard rho on RSA challenge values.",
    intro: "Supply n, e and c from the challenge. These methods target particular weak parameters, not arbitrary RSA ciphertext. Revisit the clues if none succeeds.",
    steps: ["Enter n, e and c in decimal or 0x-prefixed hex.", "Add p, q or d if you already know them, then click Solve.", "Read the steps and plaintext. If n can't be factored, look it up on factordb and fill in p and q."],
    useCases: ["Solve challenges with tiny moduli or primes that are too close.", "Handle e = 3 when the message wasn't reduced by the modulus.", "Compute φ(n), d and the plaintext from known factors."],
  },
  "brainfuck-interpreter": {
    description: "Run Brainfuck or Ook! and inspect the output and execution status.",
    intro: "Paste a program and provide standard input if needed. Execution stops at five million steps; reaching that limit does not prove an infinite loop.",
    useCases: ["Run esoteric-language programs from CTF challenges.","Check program inputs and outputs.","Practice Brainfuck instructions."],
    steps: [
      "Paste a Brainfuck or Ook! program.",
      "Provide standard input if required, then run it.",
      "Read the output and status; inspect a smaller program if it reaches the step limit.",
    ],
  },
  "jwt-forger": {
    description: "Edit a test JWT and produce alg=none or HMAC-signed versions.",
    intro: "Use this for CTFs or authorized signature-validation tests. Producing a token grants no server access; acceptance depends on server-side checks.",
    steps: ["Paste the JWT and click Load header & payload.", "Edit the payload, choose none or HS256, and enter a secret if needed.", "Generate the new token and send it to the challenge or test environment."],
    useCases: ["Test whether a server wrongly accepts unsigned alg=none tokens.", "Re-sign escalated tokens with a cracked weak key.", "Reproduce JWT verification flaws in pentest reports."],
  },
  "lsb-steganography": {
    description: "Inspect image bit planes and extract data from pixel low bits.",
    intro: "Choose channels, bits and reading order. Confirm extracted bytes against file signatures or a known format, rather than relying on visual patterns alone.",
    steps: ["Drop a PNG or BMP image, or paste a screenshot with Ctrl + V.", "Switch between channels and bits 0–7 to look for text or shapes in the bit planes.", "Choose channels and bit order to extract data, then copy the text or download the bytes."],
    useCases: ["Find flags hidden in a PNG's least significant bits.", "Spot QR codes or text drawn into a bit plane.", "Extract embedded files, then analyze them with the hidden data scanner."],
  },
  "qr-code-decoder": {
    description: "Read QR code contents from an image or screenshot.",
    intro: "Choose or paste an image containing a QR code. Decoded links are not opened automatically; inspect the destination first.",
    useCases: ["Read a QR code from a screenshot.","Inspect the text stored in a QR code.","Analyze inverted QR codes."],
    steps: [
      "Choose an image or paste a screenshot.",
      "Read the decoded text.",
      "If it is a URL, inspect the destination before opening it.",
    ],
  },
  "hidden-data-scanner": {
    description: "Look for embedded file signatures, image comments and trailing data.",
    intro: "Results list candidate formats and offsets. Signatures can occur by chance; verify the structure of anything you extract.",
    steps: ["Choose or drop a file (up to 10 MB). It never leaves your browser.", "Review the file signatures, offsets and PNG/JPEG structure clues.", "Click Extract to save an embedded file and analyze it with the matching tool."],
    useCases: ["Find ZIP or RAR archives appended to JPEG or PNG files.", "Read hints in PNG tEXt chunks and JPEG COM comments.", "Search a file for flag{...} strings quickly."],
  },
  "symmetric-cipher": {
    description: "Encrypt or decrypt text and bytes with AES, DES, 3DES or RC4.",
    intro: "Match the source algorithm, mode, key, IV and padding. DES, 3DES and RC4 are provided for legacy analysis and exercises, not new system design.",
    steps: ["Pick the algorithm and mode (ECB, CBC or CTR), then enter the key and IV and set their formats.", "Paste the ciphertext, choose its format and click Decrypt — or paste plaintext and click Encrypt.", "Switch the output format to inspect the result. On a padding error, check the key and IV or turn off PKCS#7 padding."],
    useCases: ["Decrypt AES-CBC or ECB strings after finding the key while reversing a binary.", "Verify the RC4 or DES keys used in a malware configuration.", "Check your own encryption code against a reference implementation."],
  },
  "cyclic-pattern": {
    description: "Generate cyclic patterns or find an offset from a crash value.",
    intro: "Generation and offset lookup must use the same alphabet and subsequence length. Check endianness when entering a register value.",
    steps: ["Choose 32- or 64-bit, set a length and generate the pattern, then feed it to the program to crash it.", "In gdb, read EIP/RIP or the 8 bytes RSP points to and copy the value.", "Paste it on the right and click Find offset to get the padding length for your exploit."],
    useCases: ["Find the offset that overwrites the saved return address in a stack overflow.", "Replace pattern_create/pattern_offset where pwntools or Metasploit isn't installed.", "Locate which part of your input ended up on RSP in a 64-bit binary."],
  },
  "compression-codec": {
    description: "Compress or decompress gzip, zlib and raw deflate data.",
    intro: "Use a file, hex or Base64 input. Select the source format if detection fails; decompressed data may be binary rather than text.",
    steps: ["Paste Base64 or hex compressed data and choose its format, or drop a .gz file.", "Leave Auto-detect selected and click Decompress; the tool chooses gzip, zlib or raw deflate.", "Switch the output format to inspect the result, or download the bytes for other tools."],
    useCases: ["Decode Base64 strings that start with eJ (zlib) or H4sI (gzip).", "Unpack PowerShell payloads compressed with DeflateStream or GzipStream.", "Compress text as zlib or gzip for payload testing and comparison."],
  },
  "zip-inspector": {
    description: "Inspect ZIP entries and CRCs, check encryption flags or test a ZipCrypto wordlist.",
    intro: "Inspect entries and encryption flags before choosing repair or a wordlist test. Fixing false flags does not remove real encryption, and wordlists test only their listed candidates.",
    steps: ["Drop a ZIP file (or an image with a ZIP appended) to see the entries, comment and CRC32s.", "If an entry shows Pseudo-encrypted, preview it directly or download the repaired ZIP.", "For real encryption, enter the password or paste a custom wordlist and click Dictionary attack."],
    useCases: ["Beat CTF pseudo-encryption where only the encryption flag was set.", "Recover ZipCrypto passwords with common weak passwords and custom wordlists.", "Read ZIP comments and check for data hidden before or after the archive."],
  },
  "png-crc-fixer": {
    description: "Check PNG chunk CRCs and test candidate image dimensions.",
    intro: "Keep the original and inspect which chunks fail CRC checks. Dimension search handles particular forms of damage; it cannot restore missing pixel data.",
    steps: ["Drop a PNG to see its IHDR size and whether each chunk CRC is valid.", "If the IHDR CRC is wrong, the size found by brute force is filled in for you; you can also adjust it by hand.", "Click Repair and preview to check the full image, then download the repaired PNG."],
    useCases: ["Recover flags hidden below a PNG whose height was reduced.", "Fix PNGs that image viewers refuse to open because of bad chunk CRCs.", "Catch tampering where the CRC was recomputed by comparing the IDAT data size."],
  },
  "exif-viewer": {
    description: "Read image EXIF, GPS and comments, or remove JPEG metadata.",
    intro: "Metadata can record location, time or equipment, but may have been removed or edited. Reinspect the exported JPEG before sharing it.",
    steps: ["Drop a photo or image file. It never leaves your browser.", "Review the GPS coordinates, camera model, capture time and fields like UserComment and XMP.", "Before sharing a photo, download a JPEG copy with the metadata removed."],
    useCases: ["Find where a photo was taken from its GPS tags in OSINT challenges.", "Find flags hidden in ImageDescription, UserComment or XMP.", "Check and remove location-leaking metadata before sharing photos."],
  },
  "audio-spectrogram": {
    description: "Display an audio spectrogram and detect DTMF dial tones.",
    intro: "A spectrogram plots audio energy over time and frequency. Text patterns and dial tones are only some possibilities; compare findings with the original audio.",
    steps: ["Drop a WAV, MP3, OGG or FLAC file (up to 10 MB and 10 minutes).", "Look for text or shapes in the spectrogram; adjust the FFT size and the maximum frequency shown.", "If there are dial tones, the decoded DTMF keys appear right away, ready to copy."],
    useCases: ["Find flag text drawn into a CTF audio file's spectrogram.", "Turn phone dial tones back into the keys pressed.", "Quickly check an audio file's dominant frequency and sample rate."],
  },
  "recipe-chain": {
    description: "Arrange decoding, hashing and text operations into reusable recipes.",
    intro: "Each step receives the previous step's bytes. Inspect intermediate results, set breakpoints or disable steps. Shared links include parameters but exclude input data.",
    steps: ["Paste your input and add the first operation from the menu or the quick buttons.", "Add more operations and tweak their arguments, watching each step's preview and errors.", "Copy or download the final output, or copy a share link (steps only, never your input)."],
    useCases: ["Peel layered encodings like hex → Base64 → zlib → XOR one step at a time.", "Share your solving steps with teammates as a link.", "Reproduce how malware decodes its configuration."],
  },
  "php-unserialize": {
    description: "Inspect and edit PHP serialized data with recalculated string lengths.",
    intro: "Data is converted to a typed JSON structure for editing, then serialized again. The tool does not execute PHP or load object classes.",
    steps: ["Paste a serialize() string, or a URL- or Base64-encoded cookie value, and click Parse.", "Edit values in the JSON on the right — for example, set isAdmin to true.", "Click Re-serialize and copy the raw, URL-encoded or Base64 version back into your test."],
    useCases: ["Modify serialized user objects in cookies to test authorization logic.", "See which classes a PHP payload contains to assess POP gadget risk.", "Fix hand-edited data that no longer unserializes because of wrong lengths."],
  },
  "pickle-analyzer": {
    description: "Disassemble Python Pickle and inspect import and call references.",
    intro: "Analysis reads opcodes without calling pickle.load. High-risk references help inspection; the absence of warnings does not prove a file safe to load.",
    steps: ["Drop a .pkl or .pt file, or paste Base64 or hex data.", "Read the summary and import list; record high-risk references as leads to verify.", "For details, read the disassembly and follow REDUCE calls by offset."],
    useCases: ["Inspect opcodes and references in an unfamiliar pickle file.","Analyze CTF deserialization examples.","Record suspicious references for further isolated analysis."],
  },
  "md5-generator": {"description": "Calculate the MD5 of text or a file, updated as you type.", "intro": "MD5 is broken for passwords and signatures, but it is still common for download checksums, legacy data and CTF challenges. Text and files are both supported.", "steps": ["Type text in the input; the MD5 appears immediately.", "To hash a file, drop it into the area below.", "Copy the result and compare it with the published value or the challenge hash."], "useCases": ["Check a download against its published MD5.", "Compare MD5 columns in legacy systems or databases.", "Compute or compare MD5 values in CTF challenges."]},
  "sha256-generator": {"description": "Calculate the SHA-256 of text or a file to verify downloads and data integrity.", "intro": "SHA-256 is the most widely used hash today, appearing on download pages and in Git, certificates and blockchains. Text is hashed as UTF-8; files are hashed as raw bytes.", "steps": ["Type text; the SHA-256 updates immediately.", "To verify a file, drop it into the area below.", "Compare every character with the published value; one difference means a different file."], "useCases": ["Check that an installer has not been tampered with.", "Confirm two files or texts are identical.", "Fingerprint data for a report or forensic record."]},
  "base32-codec": {"description": "Encode text as Base32 or decode Base32 back to text.", "intro": "Base32 uses only A–Z and 2–7, often padded with =. It appears in TOTP secrets, some DNS exfiltration and CTF challenges. Output that is not text is shown as hex bytes.", "steps": ["Paste text or a Base32 string.", "Click Encode or Decode.", "Check the result; if it is still encoded, pass it to the layered decoder."], "useCases": ["See the raw bytes behind a TOTP secret.", "Decode Base32 exfiltrated in DNS subdomains.", "Recover Base32 strings in CTF challenges."]},
  "base58-codec": {"description": "Encode or decode Base58 with the Bitcoin alphabet.", "intro": "Base58 drops the easily confused 0, O, I and l and is used in Bitcoin addresses, IPFS and some short links. This tool uses the Bitcoin alphabet and does not verify Base58Check checksums.", "steps": ["Paste text or a Base58 string.", "Click Encode or Decode.", "Non-text output is shown as hex so you can pass it to another tool."], "useCases": ["See the raw data behind a Base58 string.", "Decode Base58 in CTF challenges.", "Create identifiers without confusable characters."]},
  "hex-codec": {"description": "Convert text to hexadecimal or decode hex back to UTF-8 text.", "intro": "Each byte becomes two hex characters; Chinese characters take three bytes in UTF-8. When decoding you can mix spaces, colons, commas or 0x prefixes; they are removed automatically.", "steps": ["Paste text or hex such as 66 6c 61 67.", "Click Encode or Decode.", "Copy the result; if decoding fails, make sure the hex length is even."], "useCases": ["Turn hex from packets or memory into text.", "Prepare bytes for code or a payload.", "Decode hex strings in CTF challenges."]},
  "binary-text-converter": {"description": "Convert text to 8-bit binary groups or turn 0s and 1s back into text.", "intro": "Each byte is written as eight 0s or 1s. Spaces are optional when decoding, but the total length must be a multiple of 8; a missing leading zero shifts everything.", "steps": ["Paste text or a binary string such as 01100110.", "Click Encode or Decode.", "If decoding fails, check for a missing leading zero."], "useCases": ["Turn long runs of 0s and 1s into a CTF flag.", "Show how characters are stored in a computer.", "Inspect data at the bit level."]},
  "html-entity-codec": {"description": "Convert characters such as < > & to HTML entities, or decode entities back to text.", "intro": "Encoding converts the five special characters <, >, &, \" and ', and can optionally turn non-ASCII characters into &#number;. Decoding understands &lt;, &#36039; and &#x8CC7;. Output is shown as plain text and never executed.", "steps": ["Paste text or HTML entities.", "Click Encode or Decode; tick the option to convert non-ASCII characters too.", "Copy the result back into code or a report."], "useCases": ["Display user input or code samples safely in a page.", "Decode encoded characters in XSS payloads.", "Read escaped HTML source."]},
  "rot13": {"description": "Shift every Latin letter by 13; the same step encrypts and decrypts.", "intro": "ROT13 is a Caesar cipher with a shift of 13. With 26 letters, applying it twice returns the original. Digits, punctuation and other scripts are unchanged; for other shifts use the Caesar brute-forcer.", "steps": ["Paste English text or ciphertext.", "Click Convert ROT13.", "If the result does not read well, try the Caesar brute-forcer."], "useCases": ["Turn synt{...} into flag{...} in CTF challenges.", "Hide spoilers or puzzle answers in forums.", "Demonstrate the simplest substitution cipher."]},
  "spf-record-analyzer": {"description": "Explain each SPF term, count DNS lookups and flag dangerous settings.", "intro": "SPF decides which servers may send mail for your domain. Paste the TXT record to see each mechanism explained, the lookup count (limit 10) and problems such as +all or ptr. No DNS queries are made; records behind include need checking separately.", "steps": ["Get the record starting v=spf1 with dig TXT example.com.", "Paste it and click Analyze SPF.", "Fix the warnings and paste the updated record to confirm."], "useCases": ["Configure the sending sources for your domain.", "Judge how well a sender domain is protected while investigating phishing.", "Troubleshoot SPF PermError or too many lookups."]},
  "dmarc-record-analyzer": {"description": "Explain DMARC policy, reporting and alignment, and spot where spoofing is still possible.", "intro": "DMARC tells receivers what to do when SPF and DKIM fail and where to send reports. Each tag is explained, with warnings for common issues such as p=none, pct below 100 or a missing rua.", "steps": ["Get the record with dig TXT _dmarc.example.com.", "Paste it and click Analyze DMARC.", "Move the policy from none to quarantine or reject step by step."], "useCases": ["Plan policy and reporting when rolling out DMARC.", "Check whether a domain effectively blocks spoofed senders.", "Understand a sender domain's setup while investigating phishing."]},
  "json-formatter": {"description": "Format, minify and validate JSON, with the line and column of any syntax error.", "intro": "Paste a one-line API response or config to make it readable, minify it again, or sort keys alphabetically to compare files. It is parsed in your browser, never executed and never uploaded.", "steps": ["Paste JSON.", "Click Format or Minify; adjust indentation and key sorting if needed.", "If there is an error, fix it at the reported line, such as a trailing comma or missing quote."], "useCases": ["Read API responses, logs and config files.", "Find where JSON is malformed.", "Sort keys to compare two JSON documents."]},
  "regex-tester": {"description": "Test JavaScript regular expressions live, with every match and capture group highlighted.", "intro": "Enter a pattern and flags to highlight matches in your test text and list each position and group. Matching runs in a separate worker and stops after one second, so catastrophic backtracking (ReDoS) cannot freeze the page.", "steps": ["Enter a pattern such as flag\\{([^}]+)\\}.", "Set flags (g all, i case-insensitive, m multiline) and paste test text.", "Review highlights and groups, and refine until only what you want matches."], "useCases": ["Test log searches, WAF or detection rules before deploying.", "Extract flags, emails or IPs from large text.", "Check a pattern for ReDoS risk."]},
  "uuid-generator": {"description": "Generate UUID v4 or time-ordered v7, and inspect a UUID's version and timestamp.", "intro": "v4 is fully random and the most common; v7 starts with its creation time, so sorting gives time order, which suits database keys. Paste any UUID on the right to see its version, variant and the time inside v1 and v7 values.", "steps": ["Choose a version and count, then click Generate UUID.", "Switch to uppercase or remove hyphens if needed, then copy.", "Paste an existing UUID on the right to inspect it."], "useCases": ["Create test data or database keys.", "Recover creation times from UUID v1 or v7 values in logs.", "Check that a system generates the expected UUID version."]},
  "bitcoin-address-validator": {"description": "Check a Bitcoin address's format and checksum, and tell 1, 3, bc1q and bc1p addresses apart.", "intro": "Paste an address before sending to confirm it is a valid Bitcoin address, see its type and whether it is mainnet or testnet. Addresses carry a checksum, so a single typo is usually caught. Only the address is needed; never enter a seed phrase or private key here or anywhere else.", "steps": ["Paste one or more Bitcoin addresses, one per line.", "Click Validate addresses to see the type, network and checksum result.", "Before sending, confirm the start and end of the address with the recipient through another channel."], "useCases": ["Check an address for typos or tampering before sending.", "Tell Legacy, SegWit and Taproot addresses apart.", "Learn how Base58Check and Bech32 work."]},
  "bitcoin-hash-calculator": {"description": "Calculate SHA-256, double SHA-256, RIPEMD-160 and HASH160 to understand Bitcoin's hashes.", "intro": "Bitcoin relies on two hash combinations: double SHA-256 for block and transaction IDs, and HASH160 (SHA-256 then RIPEMD-160) for addresses. Enter text, or switch to hex to hash bytes such as public keys or transaction data.", "steps": ["Type text, or tick Hex and paste bytes.", "All four hashes update immediately.", "Copy the results and compare them with a block explorer or course material."], "useCases": ["Learn how a public key becomes a Bitcoin address.", "Verify hashes of transaction or block data.", "Compute RIPEMD-160 for CTFs or cryptography coursework."]},
};
