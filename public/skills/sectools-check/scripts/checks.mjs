// These functions are shared by the browser and the offline CLI. Reports never include input values.
export const maxFileBytes = 10_000_000;
export const maxFlagBytes = 4096;
export const prefixPattern = /^[A-Za-z0-9_.-]{1,64}$/;
const encode = new TextEncoder();

/** @param {string} text @param {string} prefix */
export function checkFlag(text, prefix = "flag") {
  if (!prefixPattern.test(prefix)) throw new Error("PREFIX");
  if (text.length > maxFlagBytes || encode.encode(text).length > maxFlagBytes) throw new Error("SIZE");
  const chars = Array.from(text);
  const issues = [];
  const trimmed = text.trim();
  const left = trimmed.indexOf("{");
  if (left < 1 || !trimmed.endsWith("}") || /[{}]/.test(trimmed.slice(left + 1, -1))) issues.push("braces");
  if (left >= 0 && trimmed.slice(0, left) !== prefix) issues.push("prefix");
  if (left >= 0 && !trimmed.slice(left + 1, -1).trim()) issues.push("empty");
  if (text !== trimmed) issues.push("outer-space");
  const positions = [];
  let byte = 0;
  for (const [i, char] of chars.entries()) {
    const kind = /[\p{Cf}\p{Cc}\p{Zl}\p{Zp}\u034F\uFE00-\uFE0F]/u.test(char)
      ? "invisible" : /\s/u.test(char) ? "space" : char.charCodeAt(0) > 127 ? "non-ascii" : null;
    if (kind) {
      if (!issues.includes(kind)) issues.push(kind);
      positions.push({ index: i, byteOffset: byte, kind });
    }
    byte += encode.encode(char).length;
  }
  return {
    check: "flag-format", bytes: byte, codePoints: chars.length, issues,
    positions: positions.slice(0, 32), flaggedCharacters: positions.length,
    scope: "Format only. Correctness unknown.",
  };
}

/** Compare at fixed offsets, including the longer file's tail. endExclusive is never a valid byte in the range.
 * @param {Uint8Array} a @param {Uint8Array} b */
export function compareBytes(a, b) {
  const size = Math.max(a.length, b.length);
  if (size > maxFileBytes) throw new Error("SIZE");
  let changedBytes = 0;
  let rangeCount = 0;
  let start = -1;
  let lastOffset = null;
  const ranges = [];
  for (let i = 0; i <= size; i++) {
    if (i < size && a[i] !== b[i]) {
      if (start < 0) start = i;
      lastOffset = i;
      changedBytes++;
    } else if (start >= 0) {
      if (ranges.length < 64) ranges.push({ start, endExclusive: i });
      rangeCount++;
      start = -1;
    }
  }
  return {
    check: "fixed-offset-diff", bytesA: a.length, bytesB: b.length, changedBytes,
    firstOffset: ranges[0]?.start ?? null, lastOffset, rangeCount, ranges,
    truncated: rangeCount > ranges.length,
  };
}
