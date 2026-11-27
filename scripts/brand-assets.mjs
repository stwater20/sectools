// Rebuild vector and app icons from lib/brand.ts. Requires the installed Playwright browser.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { brandSvg } from "../lib/brand.ts";

const publicDir = fileURLToPath(new URL("../public/", import.meta.url));
writeFileSync(`${publicDir}brand-mark.svg`, brandSvg());
writeFileSync(`${publicDir}favicon.svg`, brandSvg(true));
const browser = await chromium.launch(process.env.PLAYWRIGHT_CHROMIUM_PATH ? { executablePath: process.env.PLAYWRIGHT_CHROMIUM_PATH } : {});
const view = await browser.newPage();
for (const [file, size] of [["icon-192.png", 192], ["icon-512.png", 512], ["apple-touch-icon.png", 180]]) {
  await view.setViewportSize({ width: size, height: size });
  await view.setContent(`<html><head><style>*{box-sizing:border-box}body{margin:0;background:#fbfaf7}svg{display:block;width:100%;height:100%}</style></head><body>${brandSvg()}</body></html>`);
  writeFileSync(`${publicDir}${file}`, await view.screenshot({ type: "png" }));
}
await browser.close();
console.log("Rendered SVG, favicon and three app icons.");
