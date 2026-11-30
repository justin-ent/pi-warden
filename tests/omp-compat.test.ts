import assert from "node:assert/strict";
import { test } from "node:test";
import { Key, keyId, matchesKey, normalizeInput } from "../src/omp-compat.js";

test("keyId decodes legacy terminal sequences", () => {
  assert.equal(keyId("\x1b"), "escape");
  assert.equal(keyId("\r"), "enter");
  assert.equal(keyId("\x7f"), "backspace");
  assert.equal(keyId("\x03"), "ctrl+c");
  assert.equal(keyId("\x1b[A"), "up");
  assert.equal(keyId("\x1bOB"), "down");
  assert.equal(keyId("\x1b[5~"), "pageUp");
  assert.equal(keyId("\x1b[F"), "end");
  assert.equal(keyId("j"), undefined, "plain text is not a key id");
});

test("keyId decodes Kitty CSI-u presses and drops releases", () => {
  assert.equal(keyId("\x1b[27u"), "escape");
  assert.equal(keyId("\x1b[13;1:1u"), "enter");
  assert.equal(keyId("\x1b[99;5u"), "ctrl+c");
  assert.equal(keyId("\x1b[1;1:1A"), "up");
  assert.equal(keyId("\x1b[27;1:3u"), undefined, "a key release is not a press");
  assert.equal(keyId("\x1b[1;1:3A"), undefined);
  assert.equal(keyId("\x1b[27;2u"), undefined, "a modified key is not the bare key");
  assert.ok(matchesKey("\x1b[27u", Key.escape));
});

test("normalizeInput turns a Kitty printable press into its character", () => {
  assert.equal(normalizeInput("\x1b[113u"), "q");
  assert.equal(normalizeInput("\x1b[100;1:1u"), "d");
  assert.equal(normalizeInput("\x1b[113;1:3u"), "\x1b[113;1:3u", "a release stays as is");
  assert.equal(normalizeInput("\x1b[113;5u"), "\x1b[113;5u", "a modified key stays as is");
  assert.equal(normalizeInput("\x1b[27u"), "\x1b[27u", "a control code stays as is");
  assert.equal(normalizeInput("x"), "x");
});
