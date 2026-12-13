import test from "node:test";
import assert from "node:assert/strict";
import { regionalBaseUrl } from "../runtime/llm.js";

test("regionalBaseUrl follows Otari 421 region hint", () => {
  const body = '{"detail":"This API key belongs to eu.api.otari.ai. Send the request there instead."}';
  assert.equal(regionalBaseUrl("https://api.otari.ai/api/v1", body), "https://eu.api.otari.ai/api/v1");
});

test("regionalBaseUrl ignores non-Otari hosts and unrelated bodies", () => {
  assert.equal(regionalBaseUrl("https://api.openai.com/v1", "belongs to eu.api.otari.ai"), null);
  assert.equal(regionalBaseUrl("https://api.otari.ai/api/v1", '{"detail":"bad key"}'), null);
  assert.equal(regionalBaseUrl("https://eu.api.otari.ai/api/v1", "belongs to eu.api.otari.ai"), null);
  assert.equal(regionalBaseUrl("https://api.otari.ai/api/v1", "belongs to evil.example.com"), null);
});
