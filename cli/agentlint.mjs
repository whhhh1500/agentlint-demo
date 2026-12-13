#!/usr/bin/env node
// AgentLint CLI: check an open agentic website against the MVP spec from a terminal or CI.
//
// Usage:
//   node cli/agentlint.mjs <network or site URL> [--origin https://caller.example] [--json | --markdown | --badge] [--strict]
//
// Exit code 1 when a MUST check fails (or, with --strict, when any SHOULD check warns).

import { lintSite } from "../lint/core.mjs";
import { toBadge, toMarkdown, toText } from "../lint/report.mjs";

const USAGE = "Usage: node cli/agentlint.mjs <network or site URL> [--origin <caller origin>] [--json | --markdown | --badge] [--strict]";

/**
 * Parse argv into options.
 *
 * :param argv: process.argv.slice(2).
 * :return: {url, origin, format, strict}.
 */
export function parseArgs(argv) {
  const opts = { url: null, origin: undefined, format: "text", strict: false };
  for (let i = 0; i < argv.length; i += 1) {
    const a = argv[i];
    if (a === "--origin") {
      opts.origin = argv[++i];
    } else if (a === "--json") {
      opts.format = "json";
    } else if (a === "--markdown") {
      opts.format = "markdown";
    } else if (a === "--badge") {
      opts.format = "badge";
    } else if (a === "--strict") {
      opts.strict = true;
    } else if (a === "-h" || a === "--help") {
      opts.help = true;
    } else if (!opts.url) {
      opts.url = a;
    } else {
      throw new Error(`Unexpected argument ${a}.\n${USAGE}`);
    }
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
if (opts.help || !opts.url) {
  console.log(USAGE);
  process.exit(opts.help ? 0 : 2);
}
const report = await lintSite(opts.url, { env: "node", origin: opts.origin });
const output = { json: () => JSON.stringify(report, null, 2), markdown: () => toMarkdown(report), badge: () => toBadge(report), text: () => toText(report) }[opts.format]();
console.log(output);
const failed = !report.summary.conformant || (opts.strict && report.summary.warn > 0);
process.exit(failed ? 1 : 0);
