import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import test from "node:test";
import { analyzeDmarc, analyzeSpf, binaryToText, decodeHtmlEntities, encodeHtmlEntities, formatJson, hexToText, inspectUuid, md5, minifyJson, rot13, textToBinary, textToHex, uuidV4, uuidV7 } from "../lib/dev-utils.ts";

test("MD5 matches RFC 1321 vectors and Node for multi-block and UTF-8 input", () => {
  assert.equal(md5(""), "d41d8cd98f00b204e9800998ecf8427e");
  assert.equal(md5("abc"), "900150983cd24fb0d6963f7d28e17f72");
  assert.equal(md5("message digest"), "f96b697d7cb7938d525a2f31aaf161d0");
  for (const sample of ["a".repeat(55), "a".repeat(56), "a".repeat(64), "資安工具".repeat(40)]) {
    assert.equal(md5(sample), createHash("md5").update(sample).digest("hex"));
  }
});

test("hex, binary and ROT13 round-trip UTF-8 text and reject malformed input", () => {
  assert.equal(textToHex("hi 資"), "68 69 20 e8 b3 87");
  assert.equal(hexToText("0x68 0x69"), "hi");
  assert.equal(hexToText(textToHex("SecTools 資安", "")), "SecTools 資安");
  assert.throws(() => hexToText("abc"), /偶數/);
  assert.equal(textToBinary("A"), "01000001");
  assert.equal(binaryToText(textToBinary("flag{資}")), "flag{資}");
  assert.throws(() => binaryToText("0100000"), /8 的倍數/);
  assert.equal(rot13("synt{Uryyb}"), "flag{Hello}");
  assert.equal(rot13(rot13("Round trip 123!")), "Round trip 123!");
});

test("HTML entities escape markup and decode named, decimal and hex forms", () => {
  assert.equal(encodeHtmlEntities(`<a href="x">'&'</a>`), "&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  assert.equal(encodeHtmlEntities("資", true), "&#36039;");
  assert.equal(decodeHtmlEntities("&lt;b&gt; &#36039;&#x5B89; &copy; &unknown;"), "<b> 資安 © &unknown;");
});

test("SPF analysis counts lookups and flags dangerous qualifiers", () => {
  const good = analyzeSpf("v=spf1 ip4:203.0.113.0/24 include:_spf.google.com -all");
  assert.equal(good.lookups, 1);
  assert.equal(good.terms[2].qualifier, "Fail");
  assert.ok(good.findings.every((item) => item.level === "ok"));
  assert.ok(analyzeSpf("v=spf1 +all").findings.some((item) => item.level === "bad"));
  const many = analyzeSpf(`v=spf1 ${Array.from({ length: 11 }, (_, index) => `include:s${index}.example.com`).join(" ")} ~all`);
  assert.equal(many.lookups, 11);
  assert.ok(many.findings.some((item) => /PermError/.test(item.message.zh)));
  assert.throws(() => analyzeSpf("include:example.com"), /v=spf1/);
});

test("DMARC analysis explains policy, reporting and alignment", () => {
  const strong = analyzeDmarc("v=DMARC1; p=reject; rua=mailto:dmarc@example.com; adkim=s");
  assert.equal(strong.policy, "reject");
  assert.ok(strong.findings.every((item) => item.level === "ok"));
  const weak = analyzeDmarc("v=DMARC1; p=none; pct=50; rua=dmarc@example.com");
  assert.ok(weak.findings.some((item) => /p=none/.test(item.message.zh)));
  assert.ok(weak.findings.some((item) => /pct=50/.test(item.message.zh)));
  assert.ok(weak.findings.some((item) => /mailto/.test(item.message.zh)));
  assert.throws(() => analyzeDmarc("p=reject"), /DMARC1/);
});

test("UUID v4 and v7 set version and variant bits; v7 encodes its timestamp", () => {
  const v4 = inspectUuid(uuidV4());
  assert.equal(v4.version, 4);
  assert.equal(v4.variant.en, "RFC 9562");
  const v7 = inspectUuid(uuidV7(Date.UTC(2025, 0, 1)));
  assert.equal(v7.version, 7);
  assert.equal(v7.time, "2025-01-01T00:00:00.000Z");
  assert.equal(inspectUuid("c232ab00-9414-11ec-b3c8-9f6bdeced846").time, "2022-02-22T19:22:22.000Z");
  assert.throws(() => inspectUuid("not-a-uuid"), /UUID/);
});

test("JSON formatting sorts keys on request and reports error positions", () => {
  assert.equal(formatJson('{"b":1,"a":[1,2]}', 2, true), '{\n  "a": [\n    1,\n    2\n  ],\n  "b": 1\n}');
  assert.equal(minifyJson('{ "a" : 1 }'), '{"a":1}');
  assert.throws(() => formatJson('{\n  "a": 1,\n}'), /第 3 行第 1 個/);
  assert.throws(() => formatJson('[1,]'), /第 1 行第 4 個/);
  assert.throws(() => formatJson("{'a': 1}"), /第 1 行第 2 個/);
  assert.throws(() => formatJson('{"a": tru}'), /第 1 行第 7 個/);
});
