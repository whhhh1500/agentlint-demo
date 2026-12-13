#!/usr/bin/env node
// Post or update an AgentLint report as a comment on the pull request that triggered the workflow.
//
// Usage:
//   node scripts/pr_comment.mjs <report.json> [--mode auto|true|false]
//
// Reads GITHUB_EVENT_NAME, GITHUB_EVENT_PATH, GITHUB_REPOSITORY and GITHUB_TOKEN (GITHUB_API_URL optional).
// In "auto" mode it does nothing outside pull_request / pull_request_target events.
// One comment per checked URL is kept: it carries a hidden marker and is updated on later runs.
// Commenting never changes the check result: problems are reported as workflow warnings and the script exits 0.

import { readFile } from "node:fs/promises";
import { pathToFileURL } from "node:url";
import { toMarkdown } from "../lint/report.mjs";

const MAX_BODY = 60000;

/**
 * Find the pull request number for this workflow run, if any.
 *
 * :param env: Environment variables.
 * :param event: Parsed event payload.
 * :return: The PR number, or null when this run is not for a pull request.
 */
export function pullRequestNumber(env, event) {
  const name = env.GITHUB_EVENT_NAME || "";
  if ((name === "pull_request" || name === "pull_request_target") && event?.pull_request?.number) {
    return event.pull_request.number;
  }
  if (name === "issue_comment" && event?.issue?.pull_request && event.issue.number) {
    return event.issue.number;
  }
  return null;
}

/**
 * Hidden marker that identifies the AgentLint comment for one checked URL.
 */
export function markerFor(report) {
  const url = String(report.networkUrl || report.target || report.input || "").replace(/--/g, "-");
  return `<!-- agentlint-report: ${url} -->`;
}

/**
 * Build the comment body from a JSON report.
 */
export function commentBody(report) {
  let md = toMarkdown(report);
  if (md.length > MAX_BODY) {
    md = md.slice(0, MAX_BODY) + "\n\n_Report truncated; see the job summary for the full table._";
  }
  return `${markerFor(report)}\n${md}\n`;
}

async function api(env, method, route, body) {
  const base = (env.GITHUB_API_URL || "https://api.github.com").replace(/\/$/, "");
  const res = await fetch(base + route, {
    method,
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "content-type": "application/json",
      "user-agent": "agentlint-pr-comment",
      "x-github-api-version": "2022-11-28",
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const text = await res.text();
  let data = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = null;
  }
  return { ok: res.ok, status: res.status, data };
}

/**
 * Create or update the AgentLint comment on a pull request.
 *
 * :return: {action: "created"|"updated"|"unchanged", url}.
 */
export async function upsertComment(env, repo, pr, report) {
  const marker = markerFor(report);
  const body = commentBody(report);
  let existing = null;
  for (let page = 1; page <= 10 && !existing; page += 1) {
    const r = await api(env, "GET", `/repos/${repo}/issues/${pr}/comments?per_page=100&page=${page}`);
    if (!r.ok) {
      throw new Error(`listing comments failed with HTTP ${r.status}${r.data?.message ? ": " + r.data.message : ""}`);
    }
    const list = Array.isArray(r.data) ? r.data : [];
    existing = list.find((c) => typeof c.body === "string" && c.body.includes(marker)) || null;
    if (list.length < 100) break;
  }
  if (existing) {
    if (existing.body === body) {
      return { action: "unchanged", url: existing.html_url };
    }
    const r = await api(env, "PATCH", `/repos/${repo}/issues/comments/${existing.id}`, { body });
    if (!r.ok) {
      throw new Error(`updating comment failed with HTTP ${r.status}${r.data?.message ? ": " + r.data.message : ""}`);
    }
    return { action: "updated", url: r.data?.html_url };
  }
  const r = await api(env, "POST", `/repos/${repo}/issues/${pr}/comments`, { body });
  if (!r.ok) {
    throw new Error(`creating comment failed with HTTP ${r.status}${r.data?.message ? ": " + r.data.message : ""}`);
  }
  return { action: "created", url: r.data?.html_url };
}

async function main() {
  const argv = process.argv.slice(2);
  const env = process.env;
  let mode = "auto";
  let file = null;
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === "--mode") mode = String(argv[++i] || "auto").toLowerCase();
    else if (!file) file = argv[i];
  }
  const warn = (msg) => console.log(`::warning title=AgentLint PR comment::${msg}`);
  if (mode === "false" || mode === "never" || mode === "off") {
    console.log("AgentLint: PR comment disabled.");
    return;
  }
  if (!file) {
    warn("no report file given; skipping comment.");
    return;
  }
  let event = {};
  try {
    event = JSON.parse(await readFile(env.GITHUB_EVENT_PATH, "utf8"));
  } catch {
    event = {};
  }
  const pr = pullRequestNumber(env, event);
  if (!pr) {
    if (mode === "true" || mode === "always") {
      warn(`comment requested, but this run (${env.GITHUB_EVENT_NAME || "unknown event"}) is not for a pull request.`);
    } else {
      console.log("AgentLint: not a pull request run; no comment.");
    }
    return;
  }
  if (!env.GITHUB_TOKEN || !env.GITHUB_REPOSITORY) {
    warn("GITHUB_TOKEN or GITHUB_REPOSITORY is missing; skipping comment. Give the workflow 'pull-requests: write'.");
    return;
  }
  let report;
  try {
    report = JSON.parse(await readFile(file, "utf8"));
  } catch (e) {
    warn(`could not read the JSON report (${e.message}); skipping comment.`);
    return;
  }
  try {
    const r = await upsertComment(env, env.GITHUB_REPOSITORY, pr, report);
    console.log(`AgentLint: PR #${pr} comment ${r.action}${r.url ? " " + r.url : ""}`);
  } catch (e) {
    warn(`${e.message}. Check that the workflow grants 'pull-requests: write'. The check result is unchanged.`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
