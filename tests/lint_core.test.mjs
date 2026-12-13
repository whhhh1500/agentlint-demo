// Unit tests for the AgentLint checker. No network: a FakeWeb serves the fixtures.
import assert from "node:assert/strict";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { findSecrets, lintSite, parseTarget } from "../lint/core.mjs";
import { RULES } from "../lint/rules.mjs";
import { compactReport, toBadge, toMarkdown } from "../lint/report.mjs";
import { FakeWeb } from "./fake_web.mjs";

const FIX = (name) => fileURLToPath(new URL(`../fixtures/${name}`, import.meta.url));
const SELF = fileURLToPath(new URL("..", import.meta.url));

async function web() {
  const w = new FakeWeb();
  await w.mount("https://good.test/agents", FIX("good_peer"));
  await w.mount("https://broken.test", FIX("broken_peer"));
  await w.mount("https://nocors.test", FIX("good_peer"), false);
  return w;
}

const byId = (report) => Object.fromEntries(report.checks.map((c) => [c.id, c]));

test("a conforming network passes every MUST check", async () => {
  const w = await web();
  const r = await lintSite("https://good.test/agents/harbor_library", { env: "node", fetchImpl: w.fetch });
  assert.equal(r.summary.conformant, true, JSON.stringify(r.checks.filter((c) => c.status === "fail")));
  assert.equal(r.networkUrl, "https://good.test/agents/harbor_library");
  assert.equal(r.summary.fail, 0);
  // Every rule is reported exactly once.
  assert.deepEqual(r.checks.map((c) => c.id).sort(), Object.keys(RULES).sort());
});

test("only GET requests, with no credentials, and an Origin header in Node", async () => {
  const w = await web();
  await lintSite("https://good.test/agents/harbor_library", { env: "node", fetchImpl: w.fetch, origin: "https://me.test" });
  assert.ok(w.requests.length >= 3);
  for (const req of w.requests) {
    assert.equal(req.init.method, "GET");
    assert.equal(req.init.credentials, "omit");
    assert.equal(req.init.headers.Origin, "https://me.test");
    assert.ok(req.url.startsWith("https://good.test/"), req.url);
  }
});

test("the broken fixture fails the expected checks", async () => {
  const w = await web();
  const r = byId(await lintSite("https://broken.test/broken_bakery", { env: "node", fetchImpl: w.fetch }));
  for (const id of ["NET-03", "NET-05", "NET-06", "SEC-01"]) {
    assert.equal(r[id].status, "fail", `${id}: ${r[id].detail}`);
  }
  for (const id of ["MAN-08", "NET-07", "NET-11", "NET-13", "LNK-01"]) {
    assert.equal(r[id].status, "warn", `${id}: ${r[id].detail}`);
  }
  assert.match(r["NET-03"].detail, /include/);
  assert.match(r["NET-05"].detail, /bakery_bot/);
});

test("secrets are reported masked, never in full", async () => {
  const w = await web();
  const report = await lintSite("https://broken.test/broken_bakery", { env: "node", fetchImpl: w.fetch });
  const text = JSON.stringify(report) + toMarkdown(report);
  assert.ok(!text.includes("sk-demoFAKEFAKEFAKEFAKEFAKE0000"));
  assert.match(text, /sk-d… \(31 chars\)/);
  assert.equal(findSecrets('{"api_key": "<your key>", "token": ""}').length, 0);
  assert.equal(findSecrets('{"apiKey": "abcd1234efgh5678"}').length, 1);
  assert.equal(findSecrets("AIza" + "A".repeat(35)).length, 1);
});

test("missing CORS fails MAN-02 and NET-02 from Node", async () => {
  const w = await web();
  const r = byId(await lintSite("https://nocors.test/harbor_library", { env: "node", fetchImpl: w.fetch }));
  assert.equal(r["MAN-01"].status, "pass");
  assert.equal(r["MAN-02"].status, "fail");
  assert.equal(r["NET-02"].status, "fail");
});

test("missing CORS fails MAN-02 from a browser on another origin", async () => {
  const w = await web();
  w.browser = true;
  const report = await lintSite("https://nocors.test/harbor_library", { env: "browser", origin: w.origin, fetchImpl: w.fetch });
  const r = byId(report);
  assert.equal(r["MAN-02"].status, "fail");
  assert.equal(report.summary.conformant, false);
});

test("a browser on the same origin cannot see CORS and says so", async () => {
  const w = await web();
  w.browser = true;
  w.origin = "https://good.test";
  const r = byId(await lintSite("https://good.test/agents/harbor_library", { env: "browser", origin: "https://good.test", fetchImpl: w.fetch }));
  assert.equal(r["MAN-02"].status, "skip");
  assert.match(r["MAN-02"].detail, /same origin/);
});

test("a wrong network name fails MAN-05 instead of picking another network", async () => {
  const w = await web();
  const r = byId(await lintSite("https://good.test/agents/harbor_librar", { env: "node", fetchImpl: w.fetch }));
  assert.equal(r["MAN-05"].status, "fail");
  assert.equal(r["NET-01"].status, "skip");
});

test("a site folder URL checks its first network", async () => {
  const w = await web();
  for (const input of ["https://good.test/agents/", "https://good.test/agents", "good.test/agents/agent-manifest.json"]) {
    const r = await lintSite(input, { env: "node", fetchImpl: w.fetch });
    assert.equal(r.networkUrl, "https://good.test/agents/harbor_library", input);
    assert.equal(r.summary.conformant, true, input);
  }
});

test("plain http is refused except on loopback", async () => {
  const w = new FakeWeb();
  await w.mount("http://plain.test", FIX("good_peer"));
  await w.mount("http://127.0.0.1:9", FIX("good_peer"));
  assert.equal(byId(await lintSite("http://plain.test/harbor_library", { env: "node", fetchImpl: w.fetch }))["URL-01"].status, "fail");
  assert.equal(byId(await lintSite("http://127.0.0.1:9/harbor_library", { env: "node", fetchImpl: w.fetch }))["URL-01"].status, "pass");
});

test("an unreachable site fails MAN-01 and skips the rest", async () => {
  const w = new FakeWeb();
  const r = await lintSite("https://nothing.test/x", { env: "node", fetchImpl: w.fetch });
  assert.equal(byId(r)["MAN-01"].status, "fail");
  assert.equal(r.summary.conformant, false);
});

test("a peer reference outside allowed_peers fails NET-09", async () => {
  const w = await web();
  const net = JSON.parse(w.files.get("https://good.test/agents/harbor_library.network.json").body);
  net.tools[0].tools.push("https://other.test/agents/helper");
  w.put("https://good.test/agents/harbor_library.network.json", JSON.stringify(net));
  const r = byId(await lintSite("https://good.test/agents/harbor_library", { env: "node", fetchImpl: w.fetch }));
  assert.equal(r["NET-09"].status, "fail");
  assert.match(r["NET-09"].detail, /other\.test/);
  const manifest = JSON.parse(w.files.get("https://good.test/agents/agent-manifest.json").body);
  manifest.allowed_peers = ["https://other.test"];
  w.put("https://good.test/agents/agent-manifest.json", JSON.stringify(manifest));
  assert.equal(byId(await lintSite("https://good.test/agents/harbor_library", { env: "node", fetchImpl: w.fetch }))["NET-09"].status, "pass");
});

test("a slow host times out", async () => {
  const hang = (url, init) => new Promise((resolve, reject) => init.signal.addEventListener("abort", () => reject(Object.assign(new Error("aborted"), { name: "AbortError" }))));
  const r = await lintSite("https://slow.test/x", { env: "node", fetchImpl: hang, timeoutMs: 50 });
  assert.match(byId(r)["MAN-01"].detail, /no answer within/);
});

test("AgentLint's own published network conforms", async () => {
  const w = new FakeWeb();
  await w.mount("https://agentlint.test", SELF);
  const r = await lintSite("https://agentlint.test/agentlint", { env: "node", fetchImpl: w.fetch });
  assert.equal(r.summary.conformant, true, JSON.stringify(r.checks.filter((c) => c.status === "fail")));
  assert.equal(r.summary.warn, 0, JSON.stringify(r.checks.filter((c) => c.status === "warn")));
});

test("parseTarget accepts bare hosts and rejects other schemes", () => {
  assert.equal(parseTarget("example.org/a/b").candidates[0].base, "https://example.org/a");
  assert.equal(parseTarget("https://example.org/a/b?x=1#y").candidates[0].name, "b");
  assert.throws(() => parseTarget("ftp://example.org/x"), /http/);
  assert.throws(() => parseTarget(""), /Enter/);
});

test("reports render as Markdown, a badge and a compact summary", async () => {
  const w = await web();
  const report = await lintSite("https://broken.test/broken_bakery", { env: "node", fetchImpl: w.fetch });
  assert.match(toMarkdown(report), /\| ❌ \| NET-05/);
  assert.match(toBadge(report), /^<svg[^>]+>.*fails · 4 must/);
  const compact = compactReport(report);
  assert.ok(compact.notPassed.every((c) => c.status !== "pass"));
  assert.ok(JSON.stringify(compact).length < 12000);
});
