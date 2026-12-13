// Conformance board: turns a survey snapshot (docs/survey/board.json, written by
// scripts/survey.py) into summary numbers and table rows. DOM-free, so the browser
// page and the node tests share it.

export const FILTERS = {
  all: "All sites",
  must: "MUST failures",
  issues: "Warnings only",
  clean: "Clean",
  error: "Unreachable",
};

/**
 * Status of one surveyed site.
 *
 * :param site: A survey row: {score, must_fail, should_fail} or {error}.
 * :return: "error" | "must" | "issues" | "clean".
 */
export function siteStatus(site) {
  if (!site || site.error) return "error";
  if ((site.must_fail || []).length) return "must";
  if ((site.should_fail || []).length) return "issues";
  return "clean";
}

/**
 * Accept both snapshot shapes: {generated, sites: [...]} (board.json) and a bare list
 * (survey.json).
 *
 * :param data: Parsed JSON.
 * :return: {generated, source, previous, titles, sites}.
 */
export function normalizeSnapshot(data) {
  if (Array.isArray(data)) return { generated: null, source: null, previous: null, titles: {}, sites: data };
  if (!data || !Array.isArray(data.sites)) throw new Error("board data has no sites list");
  return { generated: data.generated || null, source: data.source || null, previous: data.previous || null, titles: data.titles || {}, sites: data.sites };
}

/**
 * Count sites by status.
 *
 * :param sites: Survey rows.
 * :return: {total, ok, must, issues, clean, error}.
 */
export function summarizeBoard(sites) {
  const out = { total: sites.length, ok: 0, must: 0, issues: 0, clean: 0, error: 0 };
  for (const s of sites) {
    const st = siteStatus(s);
    out[st] += 1;
    if (st !== "error") out.ok += 1;
  }
  return out;
}

/**
 * How many sites have each check as a finding, most common first.
 *
 * :param sites: Survey rows.
 * :param limit: Maximum number of checks to return.
 * :return: [[checkId, count], ...].
 */
export function findingCounts(sites, limit = 8) {
  const counts = new Map();
  for (const s of sites) {
    if (s.error) continue;
    for (const id of new Set([...(s.must_fail || []), ...(s.should_fail || [])])) {
      counts.set(id, (counts.get(id) || 0) + 1);
    }
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, limit);
}

/**
 * Filter and sort rows for the table. Order: MUST failures first (lowest score first),
 * then warnings, clean sites, and unreachable sites last.
 *
 * :param sites: Survey rows.
 * :param filter: A key of FILTERS.
 * :param query: Case-insensitive text matched against the site name and URL.
 * :return: Rows with a `status` field added.
 */
export function boardRows(sites, filter = "all", query = "") {
  const rank = { must: 0, issues: 1, clean: 2, error: 3 };
  const q = String(query || "").trim().toLowerCase();
  return sites
    .map((s) => ({ ...s, status: siteStatus(s) }))
    .filter((s) => filter === "all" || s.status === filter)
    .filter((s) => !q || `${s.name || ""} ${s.url || ""}`.toLowerCase().includes(q))
    .sort((a, b) => rank[a.status] - rank[b.status]
      || (a.score ?? 101) - (b.score ?? 101)
      || String(a.name || "").localeCompare(String(b.name || "")));
}

/**
 * Only http(s) URLs may become links or check targets.
 *
 * :param url: Candidate URL.
 * :return: The URL if it is http(s), otherwise null.
 */
export function safeUrl(url) {
  try {
    const u = new URL(String(url));
    return u.protocol === "https:" || u.protocol === "http:" ? u.href : null;
  } catch {
    return null;
  }
}
