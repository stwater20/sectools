import { open } from "node:fs/promises";
import { checkFlag, compareBytes, maxFileBytes, maxFlagBytes } from "./checks.mjs";

async function readLimited(stream, limit) {
  const chunks = [];
  let size = 0;
  for await (const chunk of stream) {
    size += chunk.length;
    if (size > limit) throw new Error("SIZE");
    chunks.push(chunk);
  }
  return Buffer.concat(chunks, size);
}

async function readFile(path) {
  const file = await open(path, "r");
  try {
    const stat = await file.stat();
    if (!stat.isFile() || stat.size > maxFileBytes) throw new Error("SIZE");
    return await readLimited(file.createReadStream({ autoClose: false }), maxFileBytes);
  } finally {
    await file.close();
  }
}

const [mode, ...args] = process.argv.slice(2);
try {
  let result;
  if (mode === "flag" && args.length <= 1) {
    const bytes = await readLimited(process.stdin, maxFlagBytes);
    const text = new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
    result = checkFlag(text, args[0]);
  } else if (mode === "diff" && args.length === 2) {
    result = compareBytes(await readFile(args[0]), await readFile(args[1]));
  } else {
    throw new Error("USAGE");
  }
  console.log(JSON.stringify(result));
} catch (error) {
  const errors = {
    SIZE: "Use regular files up to 10 MB each or a flag up to 4096 UTF-8 bytes.",
    PREFIX: "Use 1 to 64 ASCII letters, digits, dots, underscores or hyphens for the prefix.",
    USAGE: "Usage: node scripts/run.mjs flag [prefix] < candidate.txt | node scripts/run.mjs diff fileA fileB",
  };
  console.error(errors[error.message] ?? "Cannot read input. Check file permissions and UTF-8 encoding.");
  process.exitCode = 1;
}
