// Turn an AgentLint report into Markdown, a plain-text summary or an SVG badge.

const ICON = { pass: "✅", fail: "❌", warn: "⚠️", info: "ℹ️", skip: "⏭️" };

/**
 * Escape text for a Markdown table cell.
 */
function cell(text) {
  return String(text || "").replace(/\|/g, "\\|").replace(/\n/g, " ");
}

/**
 * Render a report as Markdown, for an issue, a pull request or a README.
 *
 * :param report: The result of lintSite().
 * :return: The Markdown text.
 */
export function toMarkdown(report) {
  const s = report.summary;
  const lines = [];
  lines.push(`## AgentLint report: ${report.networkUrl || report.target || report.input}`);
  lines.push("");
  lines.push(`**${s.verdict}** · score ${s.score}/100 · ${s.pass} passed, ${s.fail} failed, ${s.warn} warnings · checked ${report.checkedAt} from ${report.origin} (${report.env})`);
  lines.push("");
  lines.push("| | Check | Level | Result |");
  lines.push("|---|---|---|---|");
  for (const c of report.checks) {
    lines.push(`| ${ICON[c.status]} | ${c.id} ${cell(c.title)} | ${c.level.toUpperCase()} | ${cell(c.detail)} |`);
  }
  const fixes = report.checks.filter((c) => c.fix);
  if (fixes.length) {
    lines.push("");
    lines.push("### How to fix");
    for (const c of fixes) {
      lines.push(`- **${c.id} ${c.title}** (spec ${c.spec}): ${c.fix}`);
      for (const e of c.evidence || []) {
        lines.push(`  - ${e}`);
      }
    }
  }
  lines.push("");
  lines.push("_Checked against the [Minimum Viable Specification for a Worldwide Agentic Web](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md), Profile 0.2._");
  return lines.join("\n");
}

/**
 * Render a short plain-text report for a terminal.
 *
 * :param report: The result of lintSite().
 * :return: The text.
 */
export function toText(report) {
  const s = report.summary;
  const lines = [`AgentLint · ${report.networkUrl || report.target || report.input}`, `${s.verdict} · score ${s.score}/100 · ${s.pass} pass, ${s.fail} fail, ${s.warn} warn, ${s.skip} skipped`, ""];
  for (const c of report.checks) {
    lines.push(`${c.status.toUpperCase().padEnd(4)} ${c.id.padEnd(6)} [${c.level}] ${c.title}`);
    if (c.status !== "pass") {
      lines.push(`       ${c.detail}`);
    }
    for (const e of c.evidence || []) {
      lines.push(`       - ${e}`);
    }
    if (c.fix) {
      lines.push(`       fix: ${c.fix}`);
    }
  }
  return lines.join("\n");
}

/**
 * Render a shields-style SVG badge.
 *
 * :param report: The result of lintSite().
 * :return: The SVG text.
 */
export function toBadge(report) {
  const s = report.summary;
  const label = "agentic web";
  const value = s.conformant ? (s.warn ? `conforms · ${s.score}` : `conforms · ${s.score}`) : `fails · ${s.fail} must`;
  const color = s.conformant ? (s.warn ? "#c28a00" : "#1f883d") : "#cf222e";
  const lw = 8 + label.length * 6.6;
  const vw = 8 + value.length * 6.6;
  const w = Math.round(lw + vw);
  const esc = (t) => t.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="20" role="img" aria-label="${esc(label)}: ${esc(value)}"><title>${esc(label)}: ${esc(value)}</title><rect width="${Math.round(lw)}" height="20" fill="#555"/><rect x="${Math.round(lw)}" width="${Math.round(vw)}" height="20" fill="${color}"/><g fill="#fff" font-family="Verdana,DejaVu Sans,sans-serif" font-size="11"><text x="${Math.round(lw / 2)}" y="14" text-anchor="middle">${esc(label)}</text><text x="${Math.round(lw + vw / 2)}" y="14" text-anchor="middle">${esc(value)}</text></g></svg>`;
}

/**
 * Keep only what an agent needs from a report, so tool results stay small.
 *
 * :param report: The result of lintSite().
 * :return: A compact copy: summary, URLs and the checks that did not pass, with fixes.
 */
export function compactReport(report) {
  if (!report) {
    return null;
  }
  return {
    networkUrl: report.networkUrl,
    target: report.target,
    checkedAt: report.checkedAt,
    checkedFrom: `${report.origin} (${report.env})`,
    summary: report.summary,
    otherNetworks: (report.networks || []).map((n) => n.name),
    notPassed: report.checks.filter((c) => c.status !== "pass").map((c) => ({
      id: c.id, level: c.level, status: c.status, title: c.title, detail: c.detail, fix: c.fix, spec: c.spec, evidence: (c.evidence || []).slice(0, 5),
    })),
    passed: report.checks.filter((c) => c.status === "pass").map((c) => c.id),
  };
}
