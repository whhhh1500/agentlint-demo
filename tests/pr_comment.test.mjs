// Pull request comment helper: marker, PR detection, create/update against a mock GitHub API.
import test from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { mkdtemp, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { commentBody, markerFor, pullRequestNumber, upsertComment } from "../scripts/pr_comment.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const report = {
  input: "https://site.test",
  networkUrl: "https://site.test/agents/demo",
  checkedAt: "2026-12-13T00:00:00Z",
  origin: "https://caller.test",
  env: "node",
  summary: { verdict: "FAIL", score: 70, pass: 20, fail: 1, warn: 1, skip: 0, conformant: false },
  checks: [
    { id: "NET-04", title: "Runtime validation", level: "must", status: "fail", detail: "rejected", spec: "3.1", fix: "Define every referenced agent." },
    { id: "SEC-02", title: "CORS", level: "should", status: "warn", detail: "no header" },
  ],
};

function mockGitHub(initial = [], opts = {}) {
  const comments = initial.map((c, i) => ({ id: i + 1, body: c, html_url: `https://gh.test/c/${i + 1}` }));
  const calls = [];
  const server = http.createServer((req, res) => {
    let raw = "";
    req.on("data", (d) => (raw += d));
    req.on("end", () => {
      calls.push({ method: req.method, url: req.url, auth: req.headers.authorization });
      const send = (status, data) => {
        res.writeHead(status, { "content-type": "application/json" });
        res.end(JSON.stringify(data));
      };
      if (opts.status) return send(opts.status, { message: "Resource not accessible by integration" });
      const u = new URL(req.url, "http://x");
      if (req.method === "GET" && /\/issues\/\d+\/comments$/.test(u.pathname)) {
        const page = Number(u.searchParams.get("page") || 1);
        const size = Number(u.searchParams.get("per_page") || 30);
        return send(200, comments.slice((page - 1) * size, page * size));
      }
      if (req.method === "POST" && /\/issues\/\d+\/comments$/.test(u.pathname)) {
        const c = { id: comments.length + 1, body: JSON.parse(raw).body, html_url: `https://gh.test/c/${comments.length + 1}` };
        comments.push(c);
        return send(201, c);
      }
      const m = req.method === "PATCH" && u.pathname.match(/\/issues\/comments\/(\d+)$/);
      if (m) {
        const c = comments.find((x) => x.id === Number(m[1]));
        c.body = JSON.parse(raw).body;
        return send(200, c);
      }
      return send(404, { message: "not found" });
    });
  });
  return new Promise((resolve) => {
    server.listen(0, "127.0.0.1", () => {
      const env = { GITHUB_API_URL: `http://127.0.0.1:${server.address().port}`, GITHUB_TOKEN: "t0ken" };
      resolve({ server, comments, calls, env });
    });
  });
}

test("pullRequestNumber only resolves pull request events", () => {
  assert.equal(pullRequestNumber({ GITHUB_EVENT_NAME: "pull_request" }, { pull_request: { number: 7 } }), 7);
  assert.equal(pullRequestNumber({ GITHUB_EVENT_NAME: "pull_request_target" }, { pull_request: { number: 8 } }), 8);
  assert.equal(pullRequestNumber({ GITHUB_EVENT_NAME: "issue_comment" }, { issue: { number: 9, pull_request: {} } }), 9);
  assert.equal(pullRequestNumber({ GITHUB_EVENT_NAME: "issue_comment" }, { issue: { number: 9 } }), null);
  assert.equal(pullRequestNumber({ GITHUB_EVENT_NAME: "push" }, { pull_request: { number: 7 } }), null);
});

test("comment body carries the per-URL marker and the Markdown report", () => {
  const body = commentBody(report);
  assert.ok(body.startsWith("<!-- agentlint-report: https://site.test/agents/demo -->\n"));
  assert.match(body, /## AgentLint report/);
  assert.match(body, /NET-04/);
  assert.match(body, /Define every referenced agent/);
  assert.equal(markerFor({ input: "a--b" }), "<!-- agentlint-report: a-b -->");
});

test("creates a comment, then updates the same one on the next run", async () => {
  const gh = await mockGitHub(["unrelated comment"]);
  try {
    const first = await upsertComment(gh.env, "o/r", 3, report);
    assert.equal(first.action, "created");
    assert.equal(gh.comments.length, 2);
    const again = await upsertComment(gh.env, "o/r", 3, report);
    assert.equal(again.action, "unchanged");
    const better = { ...report, summary: { ...report.summary, verdict: "PASS", score: 100, fail: 0, conformant: true } };
    const third = await upsertComment(gh.env, "o/r", 3, better);
    assert.equal(third.action, "updated");
    assert.equal(gh.comments.length, 2);
    assert.match(gh.comments[1].body, /score 100\/100/);
    assert.equal(gh.calls[0].auth, "Bearer t0ken");
  } finally {
    gh.server.close();
  }
});

test("finds its earlier comment beyond the first page", async () => {
  const filler = Array.from({ length: 100 }, (_, i) => `comment ${i}`);
  const gh = await mockGitHub([...filler, commentBody(report)]);
  try {
    const r = await upsertComment(gh.env, "o/r", 3, report);
    assert.equal(r.action, "unchanged");
    assert.equal(gh.comments.length, 101);
  } finally {
    gh.server.close();
  }
});

test("a different checked URL gets its own comment", async () => {
  const gh = await mockGitHub([commentBody(report)]);
  try {
    const other = { ...report, networkUrl: "https://site.test/agents/other" };
    const r = await upsertComment(gh.env, "o/r", 3, other);
    assert.equal(r.action, "created");
    assert.equal(gh.comments.length, 2);
  } finally {
    gh.server.close();
  }
});

function runCli(args, env) {
  return new Promise((resolve) => {
    const p = spawn(process.execPath, [path.join(root, "scripts/pr_comment.mjs"), ...args], { env: { ...process.env, ...env } });
    let out = "";
    p.stdout.on("data", (d) => (out += d));
    p.stderr.on("data", (d) => (out += d));
    p.on("close", (code) => resolve({ code, out }));
  });
}

test("CLI comments on pull_request runs and never fails the job", async () => {
  const dir = await mkdtemp(path.join(os.tmpdir(), "al-pr-"));
  const reportFile = path.join(dir, "report.json");
  const eventFile = path.join(dir, "event.json");
  await writeFile(reportFile, JSON.stringify(report));
  await writeFile(eventFile, JSON.stringify({ pull_request: { number: 5 } }));
  const gh = await mockGitHub();
  try {
    const base = { ...gh.env, GITHUB_REPOSITORY: "o/r", GITHUB_EVENT_PATH: eventFile, GITHUB_EVENT_NAME: "pull_request" };
    let r = await runCli([reportFile, "--mode", "auto"], base);
    assert.equal(r.code, 0);
    assert.match(r.out, /comment created/);
    r = await runCli([reportFile, "--mode", "auto"], { ...base, GITHUB_EVENT_NAME: "push" });
    assert.equal(r.code, 0);
    assert.match(r.out, /not a pull request run/);
    r = await runCli([reportFile, "--mode", "false"], base);
    assert.match(r.out, /disabled/);
    assert.equal(gh.comments.length, 1);
  } finally {
    gh.server.close();
  }

  const denied = await mockGitHub([], { status: 403 });
  try {
    const r = await runCli([reportFile], { ...denied.env, GITHUB_REPOSITORY: "o/r", GITHUB_EVENT_PATH: eventFile, GITHUB_EVENT_NAME: "pull_request" });
    assert.equal(r.code, 0);
    assert.match(r.out, /::warning/);
    assert.match(r.out, /pull-requests: write/);
  } finally {
    denied.server.close();
  }
});
