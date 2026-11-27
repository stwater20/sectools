import assert from "node:assert/strict";
import test from "node:test";
import { createStep, recipeOperations, runRecipe, encodeRecipe, decodeRecipe } from "../lib/recipe-utils.ts";
import { recipePresets, presetSteps } from "../lib/recipe-presets.ts";
import { importRecipeJson, exportRecipeJson, readSavedRecipes } from "../lib/recipe-storage.ts";
const bytes = (s) => new TextEncoder().encode(s);
const text = (b) => new TextDecoder().decode(b);
const step = (op, args = {}) => ({ ...createStep(op), args: { ...createStep(op).args, ...args } });
async function run(input, steps) { const results = await runRecipe(typeof input === "string" ? bytes(input) : input, steps); assert.equal(results.find((result) => result.error)?.error, undefined); return results.at(-1).output; }

test("every published recipe reproduces its documented output in both languages", async () => {
  assert.equal(new Set(recipeOperations.map((op) => op.id)).size, recipeOperations.length);
  for (const preset of recipePresets) { assert.equal(text(await run(preset.input, presetSteps(preset))), preset.expected, preset.slug); for (const locale of ["zh", "en"]) assert.ok(preset[locale].notes.length >= 3); }
});
test("byte-oriented recipes preserve binary values, endian swaps and hash vectors", async () => {
  assert.deepEqual(await run(new Uint8Array([0, 255, 128, 1]), [step("to-base64url"), step("from-base64url")]), new Uint8Array([0, 255, 128, 1]));
  assert.deepEqual(await run(new Uint8Array([0, 255, 128, 1]), [step("swap-endian", { size: "2" })]), new Uint8Array([255, 0, 1, 128]));
  assert.equal(text(await run("123456789", [step("crc32")])), "cbf43926");
  assert.equal(text(await run("Hi There", [step("hmac", { key: "0b".repeat(20), format: "hex" })])), "b0344c61d8db38535ca8afceaf0bf12b881dc200c9833da726e9376c2e32cff7");
  assert.equal(text(await run("hello", [step("to-binary"), step("from-binary")])), "hello");
  assert.match((await runRecipe(bytes("01010101evil"), [step("from-binary")]))[0].error, /only 0/);
});
test("JSON Pointer uses own keys and preserves escaped path segments", async () => {
  assert.equal(text(await run('{"a/b":{"~name":"ok"}}', [step("json-pointer", { path: "/a~1b/~0name" })])), "ok");
  assert.match((await runRecipe(bytes('{}'), [step("json-pointer", { path: "/constructor" })]))[0].error, /does not exist/);
});
test("recipe JSON and links retain disabled steps and breakpoints without input", () => {
  const steps = [{ ...step("from-base64"), breakpoint: true }, { ...step("upper"), disabled: true }];
  assert.deepEqual(importRecipeJson(exportRecipeJson("example", steps)), steps);
  assert.deepEqual(decodeRecipe(encodeRecipe(steps)), steps);
  assert.throws(() => importRecipeJson('{"version":2,"steps":[]}'), /Unsupported/);
  assert.throws(() => importRecipeJson(JSON.stringify([{ op: "eval", args: {} }])));
});
test("CyberChef import is atomic and rejects unknown operations or unsupported options", () => {
  assert.deepEqual(importRecipeJson(JSON.stringify([{ op: "From Base64", args: ["A-Za-z0-9+/=", true, false] }, { op: "SHA2", args: [256] }])), [step("from-base64", { removeInvalid: "true" }), step("sha-256")]);
  assert.throws(() => importRecipeJson(JSON.stringify([{ op: "To Base64", args: ["A-Za-z0-9+/=", false] }])), /Unsupported arguments/);
  assert.throws(() => importRecipeJson(JSON.stringify([{ op: "From Base64", args: [] }, { op: "Fork", args: [] }])), /Unsupported CyberChef operation/);
  assert.throws(() => importRecipeJson(JSON.stringify([{ op: "From Base64", args: ["custom alphabet", true, false] }])), /Unsupported arguments/);
  assert.throws(() => importRecipeJson(JSON.stringify([{ op: "sha-256", args: { unexpected: "yes" } }])), /Invalid argument/);
  for (const op of ["URL Encode", "URL Decode", "Remove whitespace"]) assert.throws(() => importRecipeJson(JSON.stringify([{ op, args: [] }])), /Unsupported CyberChef operation/);
});
test("saved recipes recover valid entries while excluding malformed storage and input", () => {
  const item = { id: "1", name: "saved", updated: "2026-11-27", steps: [step("sha-256")], input: "should not persist" };
  const saved = readSavedRecipes(JSON.stringify([item, { id: "invalid", steps: [] }]));
  assert.equal(saved.length, 1); assert.equal("input" in saved[0], false);
  assert.deepEqual(readSavedRecipes("bad JSON"), []);
});
test("recipe resource limits reject oversized inputs and recipes", async () => {
  await assert.rejects(runRecipe(new Uint8Array(10 * 1024 * 1024 + 1), []), /10 MB/);
  await assert.rejects(runRecipe(bytes("x"), Array.from({ length: 101 }, () => step("upper"))), /100 steps/);
});

test("imported Base64 recipes retain their non-alphabet filtering setting", async () => {
  const imported = importRecipeJson(JSON.stringify([{ op: "From Base64", args: ["A-Za-z0-9+/=", true, false] }]));
  assert.equal(text(await run("SGVs!bG8=", imported)), "Hello");
  const strict = importRecipeJson(JSON.stringify([{ op: "From Base64", args: ["A-Za-z0-9+/=", false, false] }]));
  assert.ok((await runRecipe(bytes("SGVs!bG8="), strict))[0].error);
});
