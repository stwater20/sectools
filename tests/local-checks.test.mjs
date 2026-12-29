import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { checkFlag, compareBytes, maxFileBytes } from "../public/skills/sectools-check/scripts/checks.mjs";
import { detectInput } from "../lib/detect.ts";

test("format check locates invisible Unicode without exposing the candidate or prefix", () => {
  const result = checkFlag("demo{台\u200bprivate}\n", "demo");
  assert.equal(result.positions[1].index, 6);
  assert.equal(result.positions[1].byteOffset, 8);
  assert.ok(result.issues.includes("invisible"));
  assert.ok(result.issues.includes("outer-space"));
  assert.doesNotMatch(JSON.stringify(result), /demo|private/);
  assert.deepEqual(checkFlag("flag{test}").issues, []);
  assert.deepEqual(checkFlag("FLAG{}").issues, ["prefix", "empty"]);
  assert.ok(checkFlag("flag{{ab}}").issues.includes("braces"));
  assert.throws(() => checkFlag("flag{test}", "?"), /PREFIX/);
  assert.throws(() => checkFlag("台".repeat(1400)), /SIZE/);
  assert.equal(detectInput("TWCTF{test}")[0].slug, "flag-checker");
});

test("diff reports exclusive ends, bounded ranges and changes after EOF", () => {
  const result = compareBytes(Buffer.from("ABCD"), Buffer.from("AXCDE"));
  assert.deepEqual(result.ranges, [{ start: 1, endExclusive: 2 }, { start: 4, endExclusive: 5 }]);
  assert.equal(result.changedBytes, 2);
  assert.equal(compareBytes(Buffer.alloc(0), Buffer.alloc(2)).changedBytes, 2);
  assert.equal(compareBytes(Buffer.alloc(1), Buffer.alloc(1)).firstOffset, null);
  const many = compareBytes(Buffer.alloc(256), Buffer.from("A\0".repeat(128)));
  assert.equal(many.rangeCount, 128);
  assert.equal(many.ranges.length, 64);
  assert.equal(many.lastOffset, 254);
  assert.ok(many.truncated);
  assert.throws(() => compareBytes(Buffer.alloc(maxFileBytes + 1), Buffer.alloc(0)), /SIZE/);
});

test("offline skill package and CLI match the browser engine", () => {
  const dir = new URL("../public/skills/sectools-check/", import.meta.url);
  const archive = readFileSync(new URL("../sectools-check.zip", dir));
  for (const path of ["SKILL.md", "scripts/checks.mjs", "scripts/run.mjs"]) {
    assert.ok(archive.includes(readFileSync(new URL(path, dir))), "Refresh the stored ZIP for " + path);
  }
  const run = (args, input) => spawnSync(process.execPath, ["scripts/run.mjs", ...args], { cwd: fileURLToPath(dir), input, encoding: "utf8" });
  const flag = "\ufeffflag{demo}\n";
  assert.deepEqual(JSON.parse(run(["flag"], flag).stdout), checkFlag(flag));
  assert.equal(run(["flag"], Buffer.from([255])).status, 1);
  const paths = ["SKILL.md", "scripts/run.mjs"];
  assert.deepEqual(JSON.parse(run(["diff", ...paths]).stdout), compareBytes(...paths.map(path => readFileSync(new URL(path, dir)))));
  assert.equal(run(["diff", "missing-file", "SKILL.md"]).status, 1);
});
