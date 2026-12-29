# SecTools

[Open the English site](https://tools.sectools.tw/en/) · [繁體中文文件](README.md)

82 free browser tools for security analysis, CTF practice and everyday tasks. Traditional Chinese and English pages include localized controls, instructions, metadata and language alternates.

## Local checks for AI assistants

The [Agent Skill](https://tools.sectools.tw/en/ai/) runs the same flag format check and fixed-offset file comparison as the browser using Node.js 22+. Review the metadata before sharing. Check the event rules on AI use. The [catalog](https://tools.sectools.tw/tools.json) identifies supported entries via \`localCheck\`.

## Recipe workspace

[Open workspace](https://tools.sectools.tw/en/recipe-chain/) · [Browse 8 tutorials](https://tools.sectools.tw/en/recipes/) · [CyberChef comparison](https://tools.sectools.tw/en/cyberchef-alternative/)

Chain 65 operations for encoding, hashes, HMAC, encryption, decompression, text, JSON, JWT, indicators and binary data. The operation count is separate from the 65 standalone tools.

- Automatic/manual execution, step forward, breakpoints, disabled steps, drag or button reordering, intermediate outputs.
- Cancellable Web Worker execution with a 15-second timeout.
- UTF-8, hex, Base64 and raw file input; download the complete binary output.
- Limits: 10 MiB input, 100 steps, 20 MiB per output, 64 MiB retained results. Previews show the first 64 KiB. Device performance varies.
- Save up to 50 named recipes locally; import/export recipe JSON and share step-only links. Some CyberChef JSON operations are supported; unsupported operations or parameters reject the entire import. Full compatibility is not claimed.
- Mobile navigation expands vertically. Categories wrap, packet tables become cards and the workspace presents input, operations, steps and output in reading order. Touch buttons support reordering without dragging.

Recipes save names, steps and parameters only when requested. They never save input files or input text. Parameters can contain keys: review them before saving or sharing. Saved recipes can be deleted in the workspace.

## Tools and learning

The toolkit includes encoding, cryptography, network and forensic analysis, image/audio inspection, four original CTF lessons, guides and task-based workflows. Everyday tools include a fullscreen exam countdown, stopwatch, random draws/team generation and dice/coin flips. Timers default to silent operation and provide fullscreen controls.

The orange and deep-blue glass interface supports light and dark themes. Every page links to the responsible-use policy.

## Brand and copy

The orange and deep-blue S mark shares its vector geometry across the header, favicon, app icons and share cards through `lib/brand.ts`. The logo returns to the tool homepage in the current language. A separate footer promotion links to [SecTools.tw](https://sectools.tw/) for security articles, practical guides and browser games. Its fixed UTM parameters identify the referral; they contain no tool input and add no tracking script.

All 82 tools have individual introductions and three specific instructions in both languages. See the [editorial guidelines](docs/VOICE.md) when adding content.

After installing Playwright Chromium, regenerate icons with `node scripts/brand-assets.mjs`. Regenerate the 146 homepage, tool and guide share cards with `FONT_DIR=/path/to/fonts node scripts/og-images.mjs` (append a slug or `home` to render one item). The font directory needs `noto-sans-tc-chinese-traditional-{500,900}-normal.woff2` and `inter-latin-wght-normal.woff2`.

## Development and self-hosting

Use Node.js 22.13 or later:

```sh
npm ci
npm run dev
npm run check
npx playwright install chromium
npm run test:e2e
```

`npm run build` exports static files to `out/`. Serve the entire directory, including `_next/` assets and worker bundles, over HTTP on localhost or HTTPS on your own host. Opening HTML directly with `file://` is not supported. For disconnected environments, build and copy all assets to an internal static server. On the hosted site, load a tool and run it once before disconnecting so its worker resources are available.

Tests cover operation vectors, recipe validation and limits, bilingual tools, persistence, cancellation, binary downloads and page layouts at 320–1280px. See [feature scope](docs/FEATURE_PARITY.md) and [growth plan](docs/GROWTH.md).

## Privacy and responsible use

Tool calculations run locally; the tool code does not upload inputs. Source code includes no advertising, analytics or remote fonts. The production domain currently adds AdSense and analytics through Cloudflare Zaraz, configured outside this repository. Self-hosting does not include these services.

Preferences, favorite/recent tool IDs and completed lesson IDs use localStorage. Explicitly saved recipes also use localStorage. Countdown state uses the current tab’s sessionStorage for reload recovery. Other everyday tool inputs and results remain in memory.

Use security tools only for education, CTFs, research and explicitly authorized testing. Do not use them for unauthorized access, data theft, disruption, fraud or other unlawful acts. Results are provided as is; independently verify them and take responsibility for your actions. See the [full responsible-use policy](https://tools.sectools.tw/en/about/#responsible-use).
