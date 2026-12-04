// Bitcoin address parsing and hashing. Everything is local: no keys, seeds or network lookups.
// Base58Check and Bech32/Bech32m follow BIP 13, BIP 173 and BIP 350; tests use their vectors.

export type Bilingual = { zh: string; en: string };
const say = (zh: string, en: string): Bilingual => ({ zh, en });

const hex = (bytes: Uint8Array) => Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");

export async function sha256(bytes: Uint8Array) {
  return new Uint8Array(await crypto.subtle.digest("SHA-256", bytes as BufferSource));
}

export async function sha256d(bytes: Uint8Array) {
  return sha256(await sha256(bytes));
}

/* ---------- RIPEMD-160 ---------- */

const rl = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 7, 4, 13, 1, 10, 6, 15, 3, 12, 0, 9, 5, 2, 14, 11, 8, 3, 10, 14, 4, 9, 15, 8, 1, 2, 7, 0, 6, 13, 11, 5, 12, 1, 9, 11, 10, 0, 8, 12, 4, 13, 3, 7, 15, 14, 5, 6, 2, 4, 0, 5, 9, 7, 12, 2, 10, 14, 1, 3, 8, 11, 6, 15, 13];
const rr = [5, 14, 7, 0, 9, 2, 11, 4, 13, 6, 15, 8, 1, 10, 3, 12, 6, 11, 3, 7, 0, 13, 5, 10, 14, 15, 8, 12, 4, 9, 1, 2, 15, 5, 1, 3, 7, 14, 6, 9, 11, 8, 12, 2, 10, 0, 4, 13, 8, 6, 4, 1, 3, 11, 15, 0, 5, 12, 2, 13, 9, 7, 10, 14, 12, 15, 10, 4, 1, 5, 8, 7, 6, 2, 13, 14, 0, 3, 9, 11];
const sl = [11, 14, 15, 12, 5, 8, 7, 9, 11, 13, 14, 15, 6, 7, 9, 8, 7, 6, 8, 13, 11, 9, 7, 15, 7, 12, 15, 9, 11, 7, 13, 12, 11, 13, 6, 7, 14, 9, 13, 15, 14, 8, 13, 6, 5, 12, 7, 5, 11, 12, 14, 15, 14, 15, 9, 8, 9, 14, 5, 6, 8, 6, 5, 12, 9, 15, 5, 11, 6, 8, 13, 12, 5, 12, 13, 14, 11, 8, 5, 6];
const sr = [8, 9, 9, 11, 13, 15, 15, 5, 7, 7, 8, 11, 14, 14, 12, 6, 9, 13, 15, 7, 12, 8, 9, 11, 7, 7, 12, 7, 6, 15, 13, 11, 9, 7, 15, 11, 8, 6, 6, 14, 12, 13, 5, 14, 13, 13, 7, 5, 15, 5, 8, 11, 14, 14, 6, 14, 6, 9, 12, 9, 12, 5, 15, 8, 8, 5, 12, 9, 12, 5, 14, 6, 8, 13, 6, 5, 15, 13, 11, 11];
const kl = [0x00000000, 0x5a827999, 0x6ed9eba1, 0x8f1bbcdc, 0xa953fd4e];
const kr = [0x50a28be6, 0x5c4dd124, 0x6d703ef3, 0x7a6d76e9, 0x00000000];

function f(round: number, x: number, y: number, z: number) {
  switch (round) {
    case 0: return x ^ y ^ z;
    case 1: return (x & y) | (~x & z);
    case 2: return (x | ~y) ^ z;
    case 3: return (x & z) | (y & ~z);
    default: return x ^ (y | ~z);
  }
}

const rotl = (value: number, shift: number) => (value << shift) | (value >>> (32 - shift));

/** RIPEMD-160 digest; browsers have no built-in implementation. */
export function ripemd160(data: Uint8Array) {
  const padded = new Uint8Array((((data.length + 8) >> 6) + 1) * 64);
  padded.set(data);
  padded[data.length] = 0x80;
  const view = new DataView(padded.buffer);
  const bits = data.length * 8;
  view.setUint32(padded.length - 8, bits >>> 0, true);
  view.setUint32(padded.length - 4, Math.floor(bits / 2 ** 32), true);
  let h0 = 0x67452301, h1 = 0xefcdab89, h2 = 0x98badcfe, h3 = 0x10325476, h4 = 0xc3d2e1f0;
  for (let offset = 0; offset < padded.length; offset += 64) {
    const x = Array.from({ length: 16 }, (_, index) => view.getUint32(offset + index * 4, true));
    let al = h0, bl = h1, cl = h2, dl = h3, el = h4;
    let ar = h0, br = h1, cr = h2, dr = h3, er = h4;
    for (let j = 0; j < 80; j++) {
      const round = j >> 4;
      let t = (rotl((al + f(round, bl, cl, dl) + x[rl[j]] + kl[round]) | 0, sl[j]) + el) | 0;
      al = el; el = dl; dl = rotl(cl, 10); cl = bl; bl = t;
      t = (rotl((ar + f(4 - round, br, cr, dr) + x[rr[j]] + kr[round]) | 0, sr[j]) + er) | 0;
      ar = er; er = dr; dr = rotl(cr, 10); cr = br; br = t;
    }
    const t = (h1 + cl + dr) | 0;
    h1 = (h2 + dl + er) | 0; h2 = (h3 + el + ar) | 0; h3 = (h4 + al + br) | 0; h4 = (h0 + bl + cr) | 0; h0 = t;
  }
  const out = new DataView(new ArrayBuffer(20));
  [h0, h1, h2, h3, h4].forEach((word, index) => out.setUint32(index * 4, word >>> 0, true));
  return new Uint8Array(out.buffer);
}

export async function hash160(bytes: Uint8Array) {
  return ripemd160(await sha256(bytes));
}

/** All Bitcoin-relevant digests of the input, as hex. */
export async function bitcoinHashes(bytes: Uint8Array) {
  const single = await sha256(bytes);
  return { sha256: hex(single), sha256d: hex(await sha256(single)), ripemd160: hex(ripemd160(bytes)), hash160: hex(ripemd160(single)) };
}

/* ---------- Base58Check ---------- */

const base58Alphabet = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

export function base58Decode(text: string) {
  let value = 0n;
  for (const character of text) {
    const digit = base58Alphabet.indexOf(character);
    if (digit < 0) throw new Error(`Base58 不允許字元「${character}」（0、O、I、l 都不在字元表內）。`);
    value = value * 58n + BigInt(digit);
  }
  const bytes: number[] = [];
  while (value > 0n) { bytes.unshift(Number(value % 256n)); value /= 256n; }
  for (const character of text) { if (character !== "1") break; bytes.unshift(0); }
  return new Uint8Array(bytes);
}

/* ---------- Bech32 / Bech32m ---------- */

const bech32Charset = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
const bech32Generator = [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3];
const BECH32_CONST = 1;
const BECH32M_CONST = 0x2bc830a3;

function polymod(values: number[]) {
  let checksum = 1;
  for (const value of values) {
    const top = checksum >>> 25;
    checksum = ((checksum & 0x1ffffff) << 5) ^ value;
    for (let index = 0; index < 5; index++) if ((top >>> index) & 1) checksum ^= bech32Generator[index];
  }
  return checksum >>> 0;
}

const hrpExpand = (hrp: string) => [...[...hrp].map((character) => character.charCodeAt(0) >> 5), 0, ...[...hrp].map((character) => character.charCodeAt(0) & 31)];

function convertBits(data: number[], from: number, to: number, pad: boolean) {
  let accumulator = 0, bits = 0;
  const result: number[] = [];
  const maxValue = (1 << to) - 1;
  const maxAccumulator = (1 << (from + to - 1)) - 1;
  for (const value of data) {
    accumulator = ((accumulator << from) | value) & maxAccumulator;
    bits += from;
    while (bits >= to) { bits -= to; result.push((accumulator >> bits) & maxValue); }
  }
  if (pad) { if (bits) result.push((accumulator << (to - bits)) & maxValue); }
  else if (bits >= from || ((accumulator << (to - bits)) & maxValue)) return null;
  return result;
}

export function bech32Decode(address: string) {
  if (address.length > 90) throw new Error("Bech32 地址最長 90 個字元。");
  if (address !== address.toLowerCase() && address !== address.toUpperCase()) throw new Error("Bech32 地址不能大小寫混用。");
  const lower = address.toLowerCase();
  const separator = lower.lastIndexOf("1");
  if (separator < 1 || separator + 7 > lower.length) throw new Error("找不到 Bech32 的分隔字元 1，或資料部分太短。");
  const hrp = lower.slice(0, separator);
  const data: number[] = [];
  for (const character of lower.slice(separator + 1)) {
    const value = bech32Charset.indexOf(character);
    if (value < 0) throw new Error(`Bech32 不允許字元「${character}」（b、i、o、1 都不在字元表內）。`);
    data.push(value);
  }
  const check = polymod([...hrpExpand(hrp), ...data]);
  const encoding = check === BECH32_CONST ? "bech32" : check === BECH32M_CONST ? "bech32m" : null;
  return { hrp, data: data.slice(0, -6), encoding };
}

/* ---------- Address analysis ---------- */

export type AddressInfo = {
  address: string;
  valid: boolean;
  type: string;
  network: Bilingual;
  encoding: string;
  payload: string;
  detail: Bilingual;
};

const base58Versions: Record<number, { type: string; network: Bilingual; detail: Bilingual }> = {
  0x00: { type: "P2PKH", network: say("主網", "Mainnet"), detail: say("傳統地址（Legacy），以公鑰的 HASH160 收款", "Legacy address paying to a public key's HASH160") },
  0x05: { type: "P2SH", network: say("主網", "Mainnet"), detail: say("腳本雜湊地址，常見於多重簽章或包裝過的 SegWit", "Script-hash address, common for multisig or wrapped SegWit") },
  0x6f: { type: "P2PKH", network: say("測試網", "Testnet"), detail: say("測試網的傳統地址", "Testnet legacy address") },
  0xc4: { type: "P2SH", network: say("測試網", "Testnet"), detail: say("測試網的腳本雜湊地址", "Testnet script-hash address") },
};

const networks: Record<string, Bilingual> = { bc: say("主網", "Mainnet"), tb: say("測試網", "Testnet"), bcrt: say("Regtest 本機測試鏈", "Regtest") };

function invalid(address: string, reason: Bilingual, type = "—"): AddressInfo {
  return { address, valid: false, type, network: say("—", "—"), encoding: "—", payload: "", detail: reason };
}

export async function analyzeBitcoinAddress(input: string): Promise<AddressInfo> {
  const address = input.trim();
  if (!address) return invalid(address, say("空白", "Empty"));
  if (/^0x[0-9a-f]{40}$/i.test(address)) return invalid(address, say("這是以太坊（Ethereum）格式的地址，不是比特幣地址。", "This is an Ethereum-style address, not a Bitcoin address."), "Ethereum");
  if (/^(bc|tb|bcrt)1/i.test(address)) {
    let decoded;
    try { decoded = bech32Decode(address); } catch (cause) { return invalid(address, say(cause instanceof Error ? cause.message : "無法解析", "Cannot parse this Bech32 address.")); }
    if (!decoded.encoding) return invalid(address, say("校驗碼錯誤：地址可能打錯或被竄改，請勿轉帳。", "Checksum mismatch: the address may be mistyped or altered. Do not send funds."));
    const network = networks[decoded.hrp];
    if (!network) return invalid(address, say(`未知的網路前綴 ${decoded.hrp}`, `Unknown network prefix ${decoded.hrp}`));
    const version = decoded.data[0];
    const program = convertBits(decoded.data.slice(1), 5, 8, false);
    if (version === undefined || version > 16 || !program || program.length < 2 || program.length > 40) return invalid(address, say("見證程式（witness program）長度或版本不正確。", "Invalid witness version or program length."));
    if ((version === 0) !== (decoded.encoding === "bech32")) return invalid(address, say(version === 0 ? "SegWit v0 地址必須使用 Bech32，不是 Bech32m。" : "SegWit v1 以上的地址必須使用 Bech32m（BIP 350）。", version === 0 ? "SegWit v0 addresses must use Bech32, not Bech32m." : "SegWit v1+ addresses must use Bech32m (BIP 350)."));
    const programHex = hex(Uint8Array.from(program));
    if (version === 0 && program.length !== 20 && program.length !== 32) return invalid(address, say("SegWit v0 的見證程式必須是 20 或 32 個位元組。", "A SegWit v0 program must be 20 or 32 bytes."));
    const type = version === 0 ? (program.length === 20 ? "P2WPKH" : "P2WSH") : version === 1 && program.length === 32 ? "P2TR" : `SegWit v${version}`;
    const details: Record<string, Bilingual> = {
      P2WPKH: say("原生 SegWit（bc1q），以公鑰的 HASH160 收款，手續費較低", "Native SegWit (bc1q) paying to a public key's HASH160, with lower fees"),
      P2WSH: say("原生 SegWit 腳本地址，常用於多重簽章", "Native SegWit script address, common for multisig"),
      P2TR: say("Taproot（bc1p），使用 Schnorr 簽章，2021 年啟用", "Taproot (bc1p) using Schnorr signatures, activated in 2021"),
    };
    return { address, valid: true, type, network, encoding: decoded.encoding === "bech32" ? "Bech32 (BIP 173)" : "Bech32m (BIP 350)", payload: programHex, detail: details[type] ?? say("未來版本的 SegWit 地址", "A future SegWit version") };
  }
  let bytes: Uint8Array;
  try { bytes = base58Decode(address); } catch (cause) { return invalid(address, say(cause instanceof Error ? cause.message : "無法解析", "This contains characters outside the Base58 alphabet.")); }
  if (bytes.length !== 25) return invalid(address, say(`解碼後長度為 ${bytes.length} 個位元組，比特幣地址應為 25 個。`, `Decodes to ${bytes.length} bytes; a Bitcoin address has 25.`));
  const checksum = (await sha256d(bytes.slice(0, 21))).slice(0, 4);
  if (checksum.some((byte, index) => byte !== bytes[21 + index])) return invalid(address, say("校驗碼錯誤：地址可能打錯或被竄改，請勿轉帳。", "Checksum mismatch: the address may be mistyped or altered. Do not send funds."));
  const version = base58Versions[bytes[0]];
  if (!version) return invalid(address, say(`版本位元組 0x${bytes[0].toString(16).padStart(2, "0")} 不是比特幣地址（可能是其他幣種）。`, `Version byte 0x${bytes[0].toString(16).padStart(2, "0")} is not a Bitcoin address (possibly another coin).`));
  return { address, valid: true, type: version.type, network: version.network, encoding: "Base58Check", payload: hex(bytes.slice(1, 21)), detail: version.detail };
}
