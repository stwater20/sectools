import assert from "node:assert/strict";
import test from "node:test";
import { countdownRemaining, formatElapsed, makeGroups, parseNames, randomBelow, shuffled } from "../lib/daily-utils.ts";

test("countdown uses the deadline after a suspended tab and freezes while paused", () => {
  assert.equal(countdownRemaining(61000, 60000, 1000), 60000);
  assert.equal(countdownRemaining(61000, 60000, 51000), 10000);
  assert.equal(countdownRemaining(61000, 60000, 99000), 0);
  assert.equal(countdownRemaining(null, 12345, 999999), 12345);
});

test("clock formatting carries minutes and hours without rounding laps up", () => {
  assert.equal(formatElapsed(59999, true), "00:00:59.99");
  assert.equal(formatElapsed(3600000), "01:00:00");
  assert.equal(formatElapsed(86400000), "24:00:00");
  assert.equal(formatElapsed(-1), "00:00:00");
});

test("uniform random sampling rejects the biased upper range", () => {
  const samples = [0xffffffff, 17];
  assert.equal(randomBelow(6, (buffer) => { buffer[0] = samples.shift(); return buffer; }), 5);
  assert.equal(samples.length, 0);
  for (const limit of [0, -1, 1.5, NaN]) assert.throws(() => randomBelow(limit), RangeError);
});

test("draws keep distinct entries and balanced groups cover everyone exactly once", () => {
  assert.deepEqual(parseNames(" Alice \r\nBob\nAlice\n\n"), ["Alice", "Bob"]);
  const names = Array.from({ length: 17 }, (_, index) => String(index));
  const mixed = shuffled(names, () => 0);
  assert.equal(new Set(mixed).size, 17);
  assert.deepEqual([...mixed].sort(), [...names].sort());
  assert.notDeepEqual(mixed, names);
  const groups = makeGroups(names, 4, () => 0);
  assert.deepEqual(groups.map((group) => group.length), [5, 4, 4, 4]);
  assert.equal(new Set(groups.flat()).size, 17);
  assert.deepEqual(names, Array.from({ length: 17 }, (_, index) => String(index)));
  assert.throws(() => makeGroups(names, 18), RangeError);
});
