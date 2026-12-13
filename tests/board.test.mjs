// Unit tests for the conformance board data helpers and the published snapshot.
import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { FILTERS, boardRows, findingCounts, normalizeSnapshot, safeUrl, siteStatus, summarizeBoard } from "../lint/board.mjs";

const SITES = [
  { name: "Clean Co", url: "https://clean.example/net", score: 100, must_fail: [], should_fail: [] },
  { name: "Warn Ltd", url: "https://warn.example/net", score: 96, must_fail: [], should_fail: ["NET-12", "NET-10"] },
  { name: "Must Fail", url: "https://must.example/net", score: 88, must_fail: ["NET-04"], should_fail: ["NET-12"] },
  { name: "Worse", url: "https://worse.example/net", score: 0, must_fail: ["MAN-01", "MAN-02"], should_fail: [] },
  { name: "Down", url: "https://down.example/net", error: "TimeoutError" },
];

test("site status follows MUST failures, then warnings, then errors", () => {
  assert.deepEqual(SITES.map(siteStatus), ["clean", "issues", "must", "must", "error"]);
  assert.equal(siteStatus(null), "error");
});

test("board summary counts each status once", () => {
  assert.deepEqual(summarizeBoard(SITES), { total: 5, ok: 4, must: 2, issues: 1, clean: 1, error: 1 });
});

test("rows sort MUST failures first (lowest score first) and unreachable last", () => {
  assert.deepEqual(boardRows(SITES).map((r) => r.name), ["Worse", "Must Fail", "Warn Ltd", "Clean Co", "Down"]);
  assert.deepEqual(boardRows(SITES, "must").map((r) => r.name), ["Worse", "Must Fail"]);
  assert.deepEqual(boardRows(SITES, "clean").map((r) => r.name), ["Clean Co"]);
  assert.deepEqual(boardRows(SITES, "error").map((r) => r.name), ["Down"]);
  assert.deepEqual(boardRows(SITES, "all", "WARN").map((r) => r.name), ["Warn Ltd"]);
  assert.deepEqual(boardRows(SITES, "all", "must.example").map((r) => r.name), ["Must Fail"]);
  assert.deepEqual(Object.keys(FILTERS), ["all", "must", "issues", "clean", "error"]);
});

test("finding counts count a check once per site", () => {
  const dup = [{ name: "x", url: "https://x.example", score: 90, must_fail: ["NET-04"], should_fail: ["NET-04"] }];
  assert.deepEqual(findingCounts(dup), [["NET-04", 1]]);
  assert.deepEqual(findingCounts(SITES), [["NET-12", 2], ["MAN-01", 1], ["MAN-02", 1], ["NET-04", 1], ["NET-10", 1]]);
});

test("snapshot accepts board.json and bare survey.json, rejects junk", () => {
  const b = normalizeSnapshot({ generated: "t", titles: { "NET-12": "x" }, sites: SITES });
  assert.equal(b.generated, "t");
  assert.equal(b.titles["NET-12"], "x");
  assert.equal(normalizeSnapshot(SITES).sites.length, 5);
  assert.throws(() => normalizeSnapshot({ nope: 1 }));
});

test("only http(s) URLs are used as links", () => {
  assert.equal(safeUrl("https://a.example/x"), "https://a.example/x");
  assert.equal(safeUrl("javascript:alert(1)"), null);
  assert.equal(safeUrl("not a url"), null);
});

test("the published board snapshot is consistent with its summary", () => {
  const snap = normalizeSnapshot(JSON.parse(readFileSync(new URL("../docs/survey/board.json", import.meta.url), "utf8")));
  const raw = JSON.parse(readFileSync(new URL("../docs/survey/survey.json", import.meta.url), "utf8"));
  assert.equal(snap.sites.length, raw.length);
  const s = summarizeBoard(snap.sites);
  const data = JSON.parse(readFileSync(new URL("../docs/survey/board.json", import.meta.url), "utf8"));
  assert.deepEqual(data.summary, { listed: s.total, ok: s.ok, must_fail: s.must, clean: s.clean });
  for (const site of snap.sites) assert.ok(safeUrl(site.url), `unsafe url for ${site.name}`);
  for (const [id] of findingCounts(snap.sites, 99)) assert.ok(snap.titles[id], `missing title for ${id}`);
});
