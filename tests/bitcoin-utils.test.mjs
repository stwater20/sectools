import assert from "node:assert/strict";
import test from "node:test";
import { analyzeBitcoinAddress, bitcoinHashes, ripemd160 } from "../lib/bitcoin-utils.ts";

const hex = (bytes) => Buffer.from(bytes).toString("hex");

test("RIPEMD-160 matches the reference vectors", () => {
  assert.equal(hex(ripemd160(new Uint8Array())), "9c1185a5c5e9fc54612808977ee8f548b2258d31");
  assert.equal(hex(ripemd160(new TextEncoder().encode("abc"))), "8eb208f7e05d987a9b044a8e98c6b087f15a0bfc");
  assert.equal(hex(ripemd160(new TextEncoder().encode("message digest"))), "5d0689ef49d2fae572b881b123a85ffa21595f36");
  assert.equal(hex(ripemd160(new TextEncoder().encode("12345678901234567890123456789012345678901234567890123456789012345678901234567890"))), "9b752e45573d4b39f4dbd3323cab82bf63326bfb");
});

test("Bitcoin hashes chain SHA-256 and RIPEMD-160", async () => {
  const result = await bitcoinHashes(new TextEncoder().encode("hello"));
  assert.equal(result.sha256, "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824");
  assert.equal(result.sha256d, "9595c9df90075148eb06860365df33584b75bff782a510c6cd4883a419833d50");
  assert.equal(result.hash160, hex(ripemd160(Buffer.from(result.sha256, "hex"))));
});

test("Base58Check addresses decode with type, network and HASH160", async () => {
  const genesis = await analyzeBitcoinAddress("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa");
  assert.equal(genesis.valid, true);
  assert.equal(genesis.type, "P2PKH");
  assert.equal(genesis.payload, "62e907b15cbf27d5425399ebf6f0fb50ebb88f18");
  const p2sh = await analyzeBitcoinAddress("3J98t1WpEZ73CNmQviecrnyiWrnqRhWNLy");
  assert.equal(p2sh.type, "P2SH");
  assert.equal(p2sh.valid, true);
  const typo = await analyzeBitcoinAddress("1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNb");
  assert.equal(typo.valid, false);
  assert.match(typo.detail.zh, /校驗碼/);
  assert.equal((await analyzeBitcoinAddress("1A1zP1eP5QGefi2DMPTfTL5SLmv7Divf0a")).valid, false);
});

test("Bech32 and Bech32m follow BIP 173 and BIP 350", async () => {
  const p2wpkh = await analyzeBitcoinAddress("BC1QW508D6QEJXTDG4Y5R3ZARVARY0C5XW7KV8F3T4");
  assert.equal(p2wpkh.valid, true);
  assert.equal(p2wpkh.type, "P2WPKH");
  assert.equal(p2wpkh.payload, "751e76e8199196d454941c45d1b3a323f1433bd6");
  const p2wsh = await analyzeBitcoinAddress("tb1qrp33g0q5c5txsp9arysrx4k6zdkfs4nce4xj0gdcccefvpysxf3q0sl5k7");
  assert.equal(p2wsh.type, "P2WSH");
  assert.equal(p2wsh.network.en, "Testnet");
  const taproot = await analyzeBitcoinAddress("bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqzk5jj0");
  assert.equal(taproot.valid, true);
  assert.equal(taproot.type, "P2TR");
  assert.equal(taproot.encoding, "Bech32m (BIP 350)");
  // A v0 program encoded with Bech32m, and a v1 program with Bech32, are both invalid (BIP 350).
  assert.equal((await analyzeBitcoinAddress("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kemeawh")).valid, false);
  assert.equal((await analyzeBitcoinAddress("bc1p0xlxvlhemja6c4dqv22uapctqupfhlxm9h8z3k2e72q4k9hcz7vqh2y7hd")).valid, false);
  assert.equal((await analyzeBitcoinAddress("bc1qw508d6qejxtdg4y5r3zarvary0c5xw7kv8f3t5")).valid, false);
  assert.equal((await analyzeBitcoinAddress("0x52908400098527886E0F7030069857D2E4169EE7")).type, "Ethereum");
});
