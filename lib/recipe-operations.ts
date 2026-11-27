import type { RecipeOperation, RecipeArg } from "./recipe-utils.ts";
import { crc32 } from "./archive-utils.ts";
import { blockCipherTransform, formatBytes, parseBytes, type CipherAlgorithm, type CipherMode } from "./crypto-utils.ts";
import { defang, refang, extractIocs, encodeEscapedText, type EscapeFormat } from "./tool-utils.ts";

const text = (bytes: Uint8Array) => new TextDecoder().decode(bytes);
const bytes = (value: string) => new TextEncoder().encode(value);
const field = (name: string, label: string, value = "", type: RecipeArg["type"] = "text"): RecipeArg => ({ name, label, value, type });
const choice = (name: string, label: string, options: string[], value = options[0]): RecipeArg => ({ name, label, type: "select", value, options: options.map((item) => [item, item]) });
const lines = (input: Uint8Array) => text(input).split(/\r?\n/);
function integer(value: string, min: number, max: number) { const n = Number(value); if (!Number.isSafeInteger(n) || n < min || n > max) throw new Error(`Expected an integer between ${min} and ${max}.`); return n; }
const op = (id: string, label: string, group: string, run: RecipeOperation["run"], args: RecipeArg[] = []): RecipeOperation => ({ id, label, group, args, run });

export const extendedRecipeOperations: RecipeOperation[] = [
  op("to-binary", "轉 Binary", "編碼", (input) => bytes(Array.from(input, (byte) => byte.toString(2).padStart(8, "0")).join(" "))),
  op("to-charcode", "轉 Charcode", "編碼", (input, args) => bytes(Array.from(text(input), (c) => c.codePointAt(0)!.toString(Number(args.base))).join(" ")), [choice("base", "進位", ["10", "16", "8"])]),
  op("escape", "編碼跳脫序列", "編碼", (input, args) => bytes(encodeEscapedText(text(input), args.format as EscapeFormat)), [choice("format", "格式", ["javascript", "html-numeric", "codepoints"])]),
  op("to-base64url", "Base64URL 編碼", "編碼", (input) => bytes(formatBytes(input, "base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""))),
  op("from-base64url", "Base64URL 解碼", "編碼", (input) => parseBytes(text(input), "base64")),
  op("text-encoding", "字元編碼轉 UTF-8", "編碼", (input, args) => bytes(new TextDecoder(args.encoding, { fatal: true }).decode(input)), [choice("encoding", "來源字元編碼", ["utf-8", "utf-16le", "utf-16be", "big5", "shift_jis", "gb18030", "windows-1252", "iso-8859-1"])]),
  ...["SHA-1", "SHA-256", "SHA-384", "SHA-512"].map((algorithm) => op(algorithm.toLowerCase(), algorithm, "雜湊", async (input) => bytes(formatBytes(new Uint8Array(await crypto.subtle.digest(algorithm, Uint8Array.from(input))), "hex")))),
  op("crc32", "CRC-32", "雜湊", (input) => bytes(crc32(input).toString(16).padStart(8, "0"))),
  op("hmac", "HMAC", "雜湊", async (input, args) => { const key = await crypto.subtle.importKey("raw", Uint8Array.from(parseBytes(args.key, args.format as "text" | "hex")), { name: "HMAC", hash: args.algorithm }, false, ["sign"]); return bytes(formatBytes(new Uint8Array(await crypto.subtle.sign("HMAC", key, Uint8Array.from(input))), "hex")); }, [choice("algorithm", "演算法", ["SHA-256", "SHA-384", "SHA-512", "SHA-1"]), field("key", "Key"), choice("format", "Key 格式", ["text", "hex"])]),
  op("block-encrypt", "AES／DES 加密", "密碼", (input, args) => blockCipherTransform(input, { algorithm: args.algorithm as CipherAlgorithm, mode: args.mode as CipherMode, key: parseBytes(args.key, "hex"), iv: args.mode === "ecb" ? undefined : parseBytes(args.iv, "hex"), padding: args.mode !== "ctr" }, false), [choice("algorithm", "演算法", ["aes", "des", "3des"]), choice("mode", "模式", ["cbc", "ecb", "ctr"]), field("key", "Key（Hex）"), field("iv", "IV（Hex）")]),
  op("trim", "移除頭尾空白", "文字", (input) => bytes(text(input).trim())),
  op("reverse-text", "反轉文字", "文字", (input) => bytes(Array.from(text(input)).reverse().join(""))),
  op("sort-lines", "排序每行", "文字", (input, args) => { const sorted = lines(input).sort(); return bytes((args.order === "descending" ? sorted.reverse() : sorted).join("\n")); }, [choice("order", "排序方式", ["ascending", "descending"])]),
  op("unique-lines", "移除重複行", "文字", (input) => bytes([...new Set(lines(input))].join("\n"))),
  op("remove-empty-lines", "移除空白行", "文字", (input) => bytes(lines(input).filter((line) => line.trim()).join("\n"))),
  op("number-lines", "加入行號", "文字", (input) => bytes(lines(input).map((line, i) => `${i + 1}\t${line}`).join("\n"))),
  op("reverse-lines", "反轉行序", "文字", (input) => bytes(lines(input).reverse().join("\n"))),
  op("split", "分隔文字", "文字", (input, args) => bytes(text(input).split(args.delimiter).join("\n")), [field("delimiter", "分隔符號", ",")]),
  op("join", "合併每行", "文字", (input, args) => bytes(lines(input).join(args.delimiter)), [field("delimiter", "分隔符號", ",")]),
  op("replace", "取代文字", "文字", (input, args) => bytes(text(input).split(args.find).join(args.replacement)), [field("find", "尋找文字"), field("replacement", "取代為")]),
  op("regex-replace", "Regex 取代", "文字", (input, args) => bytes(text(input).replace(new RegExp(args.pattern, args.flags), args.replacement)), [field("pattern", "Regex", "\\s+"), field("flags", "Flags", "g"), field("replacement", "取代為", " ")]),
  op("filter-lines", "Regex 篩選行", "文字", (input, args) => { const pattern = new RegExp(args.pattern, "i"); return bytes(lines(input).filter((line) => pattern.test(line)).join("\n")); }, [field("pattern", "Regex", "error|warning")]),
  op("json-format", "JSON 格式化", "結構化資料", (input) => bytes(JSON.stringify(JSON.parse(text(input)), null, 2))),
  op("json-minify", "JSON 壓縮", "結構化資料", (input) => bytes(JSON.stringify(JSON.parse(text(input))))),
  op("json-pointer", "JSON Pointer 擷取", "結構化資料", (input, args) => { let value: unknown = JSON.parse(text(input)); if (args.path && !args.path.startsWith("/")) throw new Error("JSON Pointer must be empty or start with /."); for (const key of args.path ? args.path.slice(1).split("/").map((part) => part.replace(/~1/g, "/").replace(/~0/g, "~")) : []) { if (value === null || typeof value !== "object" || !Object.hasOwn(value, key)) throw new Error("JSON Pointer does not exist."); value = (value as Record<string, unknown>)[key]; } return bytes(typeof value === "string" ? value : JSON.stringify(value)); }, [field("path", "JSON Pointer", "/user/name")]),
  op("jwt-header", "JWT Header", "結構化資料", (input) => bytes(JSON.stringify(JSON.parse(text(parseBytes(text(input).trim().split(".")[0], "base64"))), null, 2))),
  op("jwt-payload", "JWT Payload", "結構化資料", (input) => { const part = text(input).trim().split(".")[1]; if (!part) throw new Error("Expected a JWT with a payload. Decoding does not verify its signature."); return bytes(JSON.stringify(JSON.parse(text(parseBytes(part, "base64"))), null, 2)); }),
  op("defang", "URL Defang", "威脅分析", (input) => bytes(defang(text(input)))),
  op("refang", "URL Refang", "威脅分析", (input) => bytes(refang(text(input)))),
  op("extract-urls", "擷取網址", "威脅分析", (input) => bytes(extractIocs(text(input)).urls.join("\n"))),
  op("extract-ips", "擷取 IPv4", "威脅分析", (input) => bytes(extractIocs(text(input)).ips.join("\n"))),
  op("extract-emails", "擷取 Email", "威脅分析", (input) => bytes(extractIocs(text(input)).emails.join("\n"))),
  op("extract-hashes", "擷取雜湊", "威脅分析", (input) => bytes(extractIocs(text(input)).hashes.join("\n"))),
  op("slice-bytes", "擷取 bytes", "位元組", (input, args) => input.slice(integer(args.start, 0, input.length), args.end === "" ? undefined : integer(args.end, 0, input.length)), [field("start", "起始 offset", "0", "number"), field("end", "結束 offset（不含）", "", "number")]),
  op("swap-endian", "交換位元組序", "位元組", (input, args) => { const size = integer(args.size, 2, 8); if (input.length % size) throw new Error("Input length must be divisible by the word size."); const output = input.slice(); for (let i = 0; i < output.length; i += size) output.set(input.slice(i, i + size).reverse(), i); return output; }, [choice("size", "Word bytes", ["2", "4", "8"])]),
  op("bit-not", "NOT", "位元組", (input) => input.map((value) => ~value & 255)),
  op("byte-add", "位元組加法", "位元組", (input, args) => input.map((value) => (value + integer(args.amount, -255, 255) + 256) % 256), [field("amount", "位移", "1", "number")]),
  op("byte-length", "位元組長度", "位元組", (input) => bytes(String(input.length))),
  op("hex-dump", "Hex Dump", "位元組", (input) => { const output: string[] = []; for (let i = 0; i < input.length; i += 16) { const row = input.subarray(i, i + 16); output.push(`${i.toString(16).padStart(8, "0")}  ${Array.from(row, (v) => v.toString(16).padStart(2, "0")).join(" ").padEnd(47)}  ${Array.from(row, (v) => v >= 32 && v <= 126 ? String.fromCharCode(v) : ".").join("")}`); } return bytes(output.join("\n")); }),
];
