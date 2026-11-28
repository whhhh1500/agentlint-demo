// AgentLint core: checks one published agent network (or a whole agent site) against
// the Minimum Viable Specification for a Worldwide Agentic Web, Profile 0.2.
//
// The same module runs in the browser (the AgentLint website) and in Node (the CLI and
// the tests). It only reads public files with GET and never sends credentials.
//
// In Node, fetch does not enforce CORS, so every request carries an Origin header and the
// check reads Access-Control-Allow-Origin itself. In a browser, a cross-origin read that
// succeeds proves the publisher allows it; one that throws is blocked by CORS or the
// network, which the browser does not tell apart.

import { parseHocon } from "../runtime/hocon.js";
import { AgentNetwork, isExternalAgent, isMcpTool, validateNetwork } from "../runtime/kernel.js";
import { RULES, RULE_ORDER } from "./rules.mjs";

/** Hosts that may use plain http, as in the spec's local-development exception. */
export const LOOPBACK_HOSTS = ["localhost", "127.0.0.1", "[::1]", "::1"];

/** The Origin header sent from Node when the caller does not pick one. */
export const ANY_ORIGIN = "https://agentlint-caller.example";

/** Patterns of provider credentials that must never appear in public artifacts. */
const SECRET_PATTERNS = [
  { name: "OpenAI-style key", re: /\bsk-(?:proj-|ant-|or-v1-|svcacct-)?[A-Za-z0-9_-]{20,}/g },
  { name: "Google API key", re: /\bAIza[0-9A-Za-z_-]{35}\b/g },
  { name: "Groq key", re: /\bgsk_[A-Za-z0-9]{20,}/g },
  { name: "xAI key", re: /\bxai-[A-Za-z0-9]{20,}/g },
  { name: "GitHub token", re: /\b(?:ghp|gho|ghs|github_pat)_[A-Za-z0-9_]{20,}/g },
  { name: "AWS access key id", re: /\bAKIA[0-9A-Z]{16}\b/g },
  { name: "Bearer token", re: /Bearer\s+[A-Za-z0-9._~+/-]{24,}/g },
];

/** JSON fields whose non-placeholder string value is treated as a credential. */
const SECRET_FIELD = /"(api[_-]?key|apikey|access[_-]?token|auth[_-]?token|secret|client[_-]?secret|password|authorization)"\s*:\s*"([^"]*)"/gi;

/** Values of SECRET_FIELD that are clearly not secrets. */
const PLACEHOLDER = /^(|demo|none|null|changeme|your[-_ ].*|<.*>|\$\{.*\}|x+|\*+|\.\.\.)$/i;

/**
 * Mask a secret so a report can name it without leaking it.
 *
 * :param value: The matched text.
 * :return: The first four characters and the length.
 */
export function maskSecret(value) {
  return `${value.slice(0, 4)}… (${value.length} chars)`;
}

/**
 * Find credential-looking strings in a published file.
 *
 * :param text: The file's text.
 * :return: A list of {kind, masked}.
 */
export function findSecrets(text) {
  const found = [];
  const seen = new Set();
  for (const { name, re } of SECRET_PATTERNS) {
    for (const match of String(text).matchAll(re)) {
      if (!seen.has(match[0])) {
        seen.add(match[0]);
        found.push({ kind: name, masked: maskSecret(match[0]) });
      }
    }
  }
  for (const match of String(text).matchAll(SECRET_FIELD)) {
    const value = match[2].trim();
    if (!PLACEHOLDER.test(value) && value.length >= 8 && !seen.has(value)) {
      seen.add(value);
      found.push({ kind: `"${match[1]}" field`, masked: maskSecret(value) });
    }
  }
  return found;
}

/**
 * Tell whether a URL may use plain http.
 *
 * :param url: A URL object.
 * :return: True for https, or http on a loopback host.
 */
export function transportAllowed(url) {
  return url.protocol === "https:" || (url.protocol === "http:" && LOOPBACK_HOSTS.includes(url.hostname));
}

/**
 * Turn what a visitor typed into candidate targets to check.
 *
 * A network URL is the folder that holds agent-manifest.json, then the network name. A
 * visitor may also give the site folder (ending in "/") or the manifest URL itself.
 *
 * :param input: The typed URL.
 * :return: {url, candidates: [{base, name}]}, tried in order. name is null for "any network".
 * :raises Error: When the input is not an http(s) URL.
 */
export function parseTarget(input) {
  let text = String(input || "").trim();
  if (!text) {
    throw new Error("Enter the URL of an agent network or agent site.");
  }
  if (!/^[a-z][a-z0-9+.-]*:\/\//i.test(text)) {
    text = `https://${text}`;
  }
  let url;
  try {
    url = new URL(text);
  } catch {
    throw new Error(`"${input}" is not a valid URL.`);
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Only http and https URLs can be checked.");
  }
  url.hash = "";
  url.search = "";
  const path = url.pathname;
  const origin = url.origin;
  if (path.endsWith("/agent-manifest.json")) {
    return { url, candidates: [{ base: origin + path.slice(0, -"/agent-manifest.json".length), name: null }] };
  }
  if (path.endsWith("/")) {
    return { url, candidates: [{ base: origin + path.replace(/\/+$/, ""), name: null }] };
  }
  const cut = path.lastIndexOf("/");
  const parent = origin + path.slice(0, cut);
  const name = decodeURIComponent(path.slice(cut + 1));
  return {
    url,
    candidates: [
      { base: parent, name: name },
      { base: origin + path, name: null },
    ],
  };
}

/**
 * Resolve a manifest path against the site base, as the reference runtime does.
 *
 * :param base: The site base without a trailing slash.
 * :param path: A relative path or an absolute http(s) URL.
 * :return: The absolute URL.
 */
export function resolveAgainst(base, path) {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }
  return new URL(path, `${base}/`).href;
}

/**
 * Reads public files the way a calling browser would, with a timeout and a size cap.
 */
export class PublicReader {
  /**
   * :param options: {fetchImpl, env: "browser" | "node", origin, timeoutMs, maxBytes}.
   */
  constructor(options = {}) {
    this.fetchImpl = options.fetchImpl || globalThis.fetch.bind(globalThis);
    this.env = options.env || (typeof window === "undefined" ? "node" : "browser");
    this.origin = options.origin || (this.env === "browser" && typeof location !== "undefined" ? location.origin : ANY_ORIGIN);
    this.timeoutMs = options.timeoutMs || 10000;
    this.maxBytes = options.maxBytes || 2_000_000;
    this.contacted = [];
  }

  /**
   * GET one public file.
   *
   * :param url: The absolute URL.
   * :return: {url, finalUrl, ok, status, text, cors, crossOrigin, error, redirectedOffOrigin}.
   *   cors is true when other origins may read it, false when they may not, and null when
   *   it cannot be told from here (a same-origin read in a browser).
   */
  async get(url) {
    const result = { url, finalUrl: url, ok: false, status: 0, text: "", cors: null, error: "", redirectedOffOrigin: false };
    const crossOrigin = new URL(url).origin !== this.origin;
    result.crossOrigin = crossOrigin;
    this.contacted.push(url);
    const controller = typeof AbortController === "function" ? new AbortController() : null;
    const timer = controller ? setTimeout(() => controller.abort(), this.timeoutMs) : null;
    try {
      const init = { method: "GET", credentials: "omit", cache: "no-store", redirect: "follow", signal: controller?.signal };
      if (this.env === "node") {
        init.headers = { Origin: this.origin, Accept: "application/json, text/plain, */*" };
      }
      const response = await this.fetchImpl(url, init);
      result.status = response.status;
      result.ok = response.ok;
      result.finalUrl = response.url || url;
      result.redirectedOffOrigin = new URL(result.finalUrl).origin !== new URL(url).origin;
      const text = await response.text();
      result.text = text.length > this.maxBytes ? text.slice(0, this.maxBytes) : text;
      if (this.env === "node") {
        const allow = response.headers.get("access-control-allow-origin");
        result.cors = allow === "*" || allow === this.origin;
      } else {
        result.cors = crossOrigin ? true : null;
      }
    } catch (error) {
      if (error && error.name === "AbortError") {
        result.error = `no answer within ${Math.round(this.timeoutMs / 1000)} s`;
      } else if (this.env === "browser") {
        result.error = "the browser blocked the read (CORS) or the host is unreachable";
        result.cors = crossOrigin ? false : null;
      } else {
        result.error = error && error.cause ? `${error.message}: ${error.cause.code || error.cause.message}` : String(error && error.message || error);
      }
    } finally {
      if (timer) {
        clearTimeout(timer);
      }
    }
    return result;
  }
}

/**
 * Collects check results for one report.
 */
class ReportBuilder {
  constructor() {
    this.results = new Map();
  }

  /**
   * Record a check outcome. A rule's level decides how a failure is shown.
   *
   * :param id: The rule id from RULES.
   * :param passed: true, false, or null for "not applicable / could not run".
   * :param detail: What was found, in one or two sentences.
   * :param extra: Optional {status, evidence}.
   */
  set(id, passed, detail, extra = {}) {
    const rule = RULES[id];
    let status = extra.status;
    if (!status) {
      if (passed === null) {
        status = "skip";
      } else if (passed) {
        status = "pass";
      } else {
        status = rule.level === "must" ? "fail" : rule.level === "should" ? "warn" : "info";
      }
    }
    this.results.set(id, {
      id,
      title: rule.title,
      level: rule.level,
      spec: rule.spec,
      status,
      detail,
      fix: passed === true || status === "pass" || status === "skip" ? "" : rule.fix,
      evidence: extra.evidence || [],
      blocking: extra.blocking !== false,
    });
  }

  /**
   * Mark every rule not yet recorded as skipped, because an earlier step failed.
   *
   * :param reason: Why it could not run.
   */
  skipRest(reason) {
    for (const id of RULE_ORDER) {
      if (!this.results.has(id)) {
        this.set(id, null, reason);
      }
    }
  }

  /**
   * :return: The results in RULE_ORDER.
   */
  list() {
    const list = [];
    for (const id of RULE_ORDER) {
      if (this.results.has(id)) {
        list.push(this.results.get(id));
      }
    }
    return list;
  }
}

/**
 * Summarize results into counts, a 0-100 score and the Stage One verdict.
 *
 * :param checks: The check results.
 * :param loaded: Whether the network definition was loaded and parsed.
 * :return: {pass, fail, warn, info, skip, score, conformant, verdict}.
 */
export function summarize(checks, loaded) {
  const counts = { pass: 0, fail: 0, warn: 0, info: 0, skip: 0 };
  let weight = 0;
  let earned = 0;
  for (const check of checks) {
    counts[check.status] += 1;
    const w = check.level === "must" ? 3 : check.level === "should" ? 1 : 0;
    if (check.status !== "skip" && w) {
      weight += w;
      earned += check.status === "pass" ? w : 0;
    } else if (check.status === "skip" && w && check.blocking !== false) {
      // A check that could not run because an earlier one failed still counts against the score.
      weight += w;
    }
  }
  const conformant = loaded && counts.fail === 0 && !checks.some((c) => c.level === "must" && c.status === "skip" && c.blocking !== false);
  const score = weight ? Math.round((100 * earned) / weight) : 0;
  let verdict;
  if (conformant && counts.warn === 0) {
    verdict = "Conforms to MVP Profile 0.2";
  } else if (conformant) {
    verdict = "Conforms, with warnings";
  } else {
    verdict = "Does not conform yet";
  }
  return { ...counts, score, conformant, verdict };
}

/**
 * Check one agent network or agent site.
 *
 * :param input: A network URL, a site folder URL or a manifest URL.
 * :param options: PublicReader options plus {now}.
 * :return: The report: {input, target, networkUrl, networks, checks, summary, contacted, checkedAt, env, origin}.
 */
export async function lintSite(input, options = {}) {
  const reader = new PublicReader(options);
  const report = new ReportBuilder();
  const now = options.now || new Date();
  const out = {
    tool: "AgentLint",
    profile: "MVP Profile 0.2",
    input: String(input),
    target: null,
    networkUrl: null,
    networks: [],
    env: reader.env,
    origin: reader.origin,
    checkedAt: now.toISOString(),
  };
  let parsed;
  try {
    parsed = parseTarget(input);
  } catch (error) {
    report.set("URL-01", false, error.message);
    report.skipRest("The URL could not be parsed.");
    return finish(out, report, reader, false);
  }

  // Find the manifest: first the parent folder of a network URL, then the URL itself.
  let manifestRead = null;
  let chosen = null;
  for (const candidate of parsed.candidates) {
    const read = await reader.get(`${candidate.base}/agent-manifest.json`);
    if (read.ok || read.status === 0 && read.cors === false) {
      manifestRead = read;
      chosen = candidate;
      break;
    }
    if (!manifestRead) {
      manifestRead = read;
      chosen = candidate;
    }
  }
  out.target = chosen.base;
  const baseUrl = new URL(`${chosen.base}/`);

  // MAN-01 / MAN-02: published and readable cross-origin.
  if (manifestRead.ok) {
    report.set("MAN-01", true, `HTTP ${manifestRead.status} at ${manifestRead.url}.`);
  } else if (manifestRead.status) {
    report.set("MAN-01", false, `HTTP ${manifestRead.status} at ${manifestRead.url}.`);
  } else {
    report.set("MAN-01", manifestRead.cors === false ? null : false, `Could not read ${manifestRead.url}: ${manifestRead.error}.`);
  }
  setCors(report, "MAN-02", manifestRead, reader, "agent-manifest.json");
  if (!manifestRead.ok) {
    report.set("URL-01", transportAllowed(baseUrl) && chosen.name !== "" ? null : false, transportAllowed(baseUrl) ? "Cannot tell which network is named until the manifest loads." : `${baseUrl.protocol} is only allowed on localhost.`);
    report.skipRest("The manifest could not be read.");
    return finish(out, report, reader, false);
  }

  // MAN-03: JSON.
  let manifest;
  try {
    manifest = JSON.parse(manifestRead.text);
    if (!manifest || typeof manifest !== "object" || Array.isArray(manifest)) {
      throw new Error("the top level is not an object");
    }
    report.set("MAN-03", true, "Parsed as a JSON object.");
  } catch (error) {
    report.set("MAN-03", false, `Not valid JSON: ${error.message}.`);
    report.skipRest("The manifest is not valid JSON.");
    return finish(out, report, reader, false, [manifestRead]);
  }

  // MAN-04: entries.
  const entries = Array.isArray(manifest.networks) ? manifest.networks : [];
  out.networks = entries.map((entry) => ({
    name: entry && entry.name,
    front_man: entry && entry.front_man,
    url: entry && typeof entry.name === "string" ? `${chosen.base}/${entry.name}` : null,
    description: entry && entry.description || "",
  }));
  const badEntries = entries.filter((e) => !e || typeof e.name !== "string" || !e.name || typeof e.front_man !== "string" || !e.front_man || typeof e.hocon !== "string" || !e.hocon);
  if (!entries.length) {
    report.set("MAN-04", false, "The manifest has no networks list.");
  } else if (badEntries.length) {
    report.set("MAN-04", false, `${badEntries.length} of ${entries.length} entries lack name, front_man or hocon.`);
  } else {
    report.set("MAN-04", true, `${entries.length} network(s): ${entries.map((e) => e.name).join(", ")}.`);
  }

  // MAN-05 / URL-01: exact name match.
  let entry = null;
  if (chosen.name) {
    entry = entries.find((e) => e && e.name === chosen.name) || null;
    report.set("MAN-05", !!entry, entry ? `"${chosen.name}" is listed.` : `No entry is named exactly "${chosen.name}". Listed: ${entries.map((e) => e && e.name).join(", ") || "none"}.`);
  } else {
    entry = entries.find((e) => e && typeof e.name === "string" && e.name) || null;
    report.set("MAN-05", !!entry, entry ? `No network was named in the URL, so AgentLint checked the first one, "${entry.name}". Its network URL is ${chosen.base}/${entry.name}.` : "No named network to select.");
  }
  if (entry) {
    out.networkUrl = `${chosen.base}/${entry.name}`;
  }
  report.set("URL-01", transportAllowed(baseUrl) && !!entry, !transportAllowed(baseUrl) ? `${baseUrl.protocol.replace(":", "")} is only allowed on localhost; production needs https.` : entry ? `${out.networkUrl}` : "No network matches the URL.");

  // MAN-06: router metadata, MAN-07/08: peer policy.
  const router = manifest.llm_router;
  if (router && typeof router === "object" && typeof (router.base_url || router.byok_router) === "string") {
    report.set("MAN-06", true, `Default router ${router.base_url || "(none)"}${router.byok_router ? `, BYOK router ${router.byok_router}` : ""}.`);
  } else {
    report.set("MAN-06", false, "No llm_router.base_url or llm_router.byok_router.");
  }
  const policy = manifest.peer_policy;
  const allowed = Array.isArray(manifest.allowed_peers) ? manifest.allowed_peers.map(String) : null;
  if (policy && typeof policy === "object") {
    report.set("MAN-07", true, `peer_policy.mode is "${policy.mode || "(unset)"}"; ${allowed ? allowed.length : 0} allowed peer(s).`);
  } else {
    report.set("MAN-07", false, "No peer_policy object.");
  }
  const closed = policy && policy.mode === "closed";
  report.set("MAN-08", !!closed && !!allowed, closed ? (allowed ? `Closed; allowed: ${allowed.join(", ") || "none"}.` : "Closed, but allowed_peers is missing.") : `Mode is "${policy && policy.mode || "unset"}".`);

  if (!entry || typeof entry.hocon !== "string" || !entry.hocon) {
    report.skipRest("No network entry to load.");
    return finish(out, report, reader, false, [manifestRead]);
  }

  // NET-01 / NET-02: definition fetch.
  const defUrl = resolveAgainst(chosen.base, entry.hocon);
  const defRead = await reader.get(defUrl);
  if (defRead.ok) {
    report.set("NET-01", true, `HTTP ${defRead.status} at ${defRead.url}${defRead.redirectedOffOrigin ? ` (redirected to another origin: ${defRead.finalUrl})` : ""}.`);
  } else {
    report.set("NET-01", defRead.status ? false : (defRead.cors === false ? null : false), defRead.status ? `HTTP ${defRead.status} at ${defRead.url}.` : `Could not read ${defRead.url}: ${defRead.error}.`);
  }
  setCors(report, "NET-02", defRead, reader, "the network definition");

  // Links and optional files are read even if the definition failed.
  const linksRead = await reader.get(`${chosen.base}/links.json`);
  checkLinks(report, linksRead, entry.name, reader);
  const wellKnown = await reader.get(`${chosen.base}/.well-known/nsdeploy.json`);
  report.set("DSC-01", wellKnown.ok, wellKnown.ok ? "Found .well-known/nsdeploy.json." : "No .well-known/nsdeploy.json (optional).", { status: wellKnown.ok ? "pass" : "info" });
  let bridgeRead = null;
  const bridgePath = manifest.actions && typeof manifest.actions.bridge === "string" ? manifest.actions.bridge : null;
  if (bridgePath) {
    bridgeRead = await reader.get(resolveAgainst(chosen.base, bridgePath));
    report.set("BRG-01", bridgeRead.ok, bridgeRead.ok ? `Bridge page loads (HTTP ${bridgeRead.status}).` : `Bridge page ${bridgePath} did not load: ${bridgeRead.status ? `HTTP ${bridgeRead.status}` : bridgeRead.error}.`);
  } else {
    report.set("BRG-01", manifest.actions ? false : null, manifest.actions ? "actions has no bridge page; callers cannot reach site actions." : "The manifest declares no site actions.", { blocking: !!manifest.actions });
  }

  const published = [manifestRead, defRead, linksRead];
  if (!defRead.ok) {
    report.skipRest("The network definition could not be read.");
    return finish(out, report, reader, false, published);
  }

  // NET-03: parse, data-only.
  let config;
  const rawText = defRead.text;
  const dataOnlyProblems = [];
  const unquoted = stripStrings(rawText);
  if (/^\s*include\s+/m.test(unquoted)) {
    dataOnlyProblems.push("an include directive");
  }
  if (/\$\{\??[^}]+\}/.test(unquoted)) {
    dataOnlyProblems.push("a ${...} substitution");
  }
  let parseNote = "";
  try {
    config = parseNetworkText(rawText);
  } catch (error) {
    // Keep checking the rest: drop include lines, and say so.
    try {
      config = parseNetworkText(rawText.replace(/^\s*include\s+.*$/gm, ""));
      parseNote = ` It only parses after removing them (${error.message}); the remaining checks use that version.`;
    } catch {
      report.set("NET-03", false, `Does not parse: ${error.message}.`);
      report.skipRest("The network definition does not parse.");
      return finish(out, report, reader, false, published);
    }
  }
  let isJson = true;
  try {
    JSON.parse(rawText);
  } catch {
    isJson = false;
  }
  report.set("NET-03", dataOnlyProblems.length === 0 && !parseNote, dataOnlyProblems.length ? `Contains ${dataOnlyProblems.join(" and ")}.${parseNote}` : `Parsed ${isJson ? "as JSON" : "as HOCON"}: ${config.tools.length} agent(s).`);

  // NET-04 / NET-05: runtime validation and front agent.
  const network = new AgentNetwork(config, entry.name);
  const validation = validateNetwork(network);
  report.set("NET-04", validation.errors.length === 0, validation.errors.length ? `${validation.errors.length} error(s).` : "The reference validator reports no errors.", { evidence: validation.errors.slice(0, 10) });
  let front = null;
  try {
    front = network.findFrontMan();
  } catch (error) {
    front = null;
  }
  report.set("NET-05", !!front && front === entry.front_man, front ? (front === entry.front_man ? `Front agent "${front}".` : `Manifest says "${entry.front_man}", but the network's front agent is "${front}".`) : "The network has no single front agent.");

  // NET-06 / NET-07 / NET-10 / NET-11 / NET-13 / NET-14: agent definitions.
  const agents = network.config.tools.filter((a) => a && typeof a === "object");
  const noDescription = [];
  const noTools = [];
  const noInstructions = [];
  const noSchema = [];
  let invents = false;
  let slyRules = 0;
  for (const agent of agents) {
    const name = agent.name || "(unnamed)";
    const fn = agent.function || {};
    if (!fn.description || !String(fn.description).trim()) {
      noDescription.push(name);
    }
    if (!Array.isArray(agent.tools) && !agent.class && !agent.toolbox) {
      noTools.push(name);
    }
    if (!agent.class && !agent.toolbox && !(typeof agent.instructions === "string" && agent.instructions.trim())) {
      noInstructions.push(name);
    }
    const params = fn.parameters;
    if (!params || typeof params !== "object" || params.type !== "object") {
      noSchema.push(name);
    }
    if (agent.demo_mode || /make up a realistic|invent (?:a )?realistic|fabricate (?:a |the )?(?:response|answer|result)/i.test(String(agent.instructions || ""))) {
      invents = true;
    }
    if (agent.allow && typeof agent.allow === "object") {
      slyRules += 1;
    }
  }
  if (noDescription.length || noInstructions.length) {
    report.set("NET-06", false, [noDescription.length ? `No function.description: ${noDescription.join(", ")}.` : "", noInstructions.length ? `No instructions: ${noInstructions.join(", ")}.` : ""].filter(Boolean).join(" "));
  } else if (noTools.length) {
    report.set("NET-06", true, `Descriptions and instructions present. No tools list on: ${noTools.join(", ")} (add "tools": [] to be explicit).`, { status: "warn" });
  } else {
    report.set("NET-06", true, `All ${agents.length} agent(s) have a description, instructions and a tools list.`);
  }
  report.set("NET-07", noSchema.length === 0, noSchema.length ? `No object JSON Schema in function.parameters: ${noSchema.join(", ")}.` : "Every agent declares an object input schema.");
  report.set("NET-10", agents.length >= 2, `${agents.length} agent(s).`);
  report.set("NET-11", !invents && !config.demo_mode, invents || config.demo_mode ? "demo_mode or an instruction to invent results was found." : "No demo mode or invented-results instruction.");
  const model = network.config.llm_config && network.config.llm_config.model_name || (agents.find((a) => a.llm_config && a.llm_config.model_name) || {}).llm_config?.model_name;
  report.set("NET-13", !!model, model ? `Model hint "${model}".` : "No llm_config.model_name.");
  report.set("NET-14", true, slyRules ? `${slyRules} agent(s) declare allow rules.` : "No allow rules: no private context passes between networks (safe default).", { status: "info" });

  const codedTools = agents.filter((a) => a.class || a.toolbox).map((a) => a.name);
  report.set("NET-08", codedTools.length === 0, codedTools.length ? `Server-only coded tools: ${codedTools.join(", ")}.` : "No class or toolbox tools.");

  const frontSpec = front ? network.getAgentSpec(front) : null;
  const frontText = String(frontSpec && frontSpec.instructions || "");
  const peerRule = /no website_\*? ?tools|another (?:agent )?site'?s? (?:assistant|agent)|other agent (?:web)?sites|run (?:by|from|on) another site|when (?:you are )?called by another/i.test(frontText);
  report.set("NET-12", peerRule, peerRule ? "The front agent has a rule for being run by another site (heuristic)." : "No rule for being run by another site was found in the front agent's instructions (heuristic).");

  // NET-09: external references against allowed_peers.
  const external = [];
  for (const agent of agents) {
    for (const ref of agent.tools || []) {
      const raw = typeof ref === "string" ? ref : ref && ref.url;
      if (typeof raw === "string" && (isExternalAgent(raw) || isMcpTool(ref)) && /^https?:\/\//i.test(raw)) {
        external.push({ agent: agent.name, url: raw });
      }
    }
  }
  const siteOrigin = new URL(chosen.base).origin;
  const notAllowed = [];
  const insecure = [];
  for (const ref of external) {
    const u = new URL(ref.url);
    if (!transportAllowed(u)) {
      insecure.push(ref.url);
    }
    if (u.origin !== siteOrigin && !(policy && policy.mode === "open") && !(allowed || []).includes(u.origin)) {
      notAllowed.push(`${ref.agent} → ${u.origin}`);
    }
  }
  if (!external.length) {
    report.set("NET-09", true, "The network references no external networks or MCP servers.");
  } else {
    report.set("NET-09", notAllowed.length === 0 && insecure.length === 0, [
      `${external.length} external reference(s).`,
      notAllowed.length ? `Not in allowed_peers: ${notAllowed.join("; ")}.` : "",
      insecure.length ? `Not https: ${insecure.join(", ")}.` : "",
    ].filter(Boolean).join(" "), { evidence: external.map((e) => `${e.agent}: ${e.url}`) });
  }

  return finish(out, report, reader, true, published);
}

/**
 * Parse a network definition and check it has a list of agents.
 *
 * :param text: The HOCON or JSON text.
 * :return: The parsed object.
 * :raises Error: When it does not parse or has no "tools" list.
 */
function parseNetworkText(text) {
  const config = parseHocon(text);
  if (!config || typeof config !== "object" || !Array.isArray(config.tools)) {
    throw new Error("there is no top-level \"tools\" list of agents");
  }
  return config;
}

/**
 * Blank out quoted strings and comments, so checks see only HOCON syntax.
 *
 * :param text: The HOCON text.
 * :return: The text with string contents and comments removed.
 */
export function stripStrings(text) {
  return String(text)
    .replace(/"""[\s\S]*?"""/g, '""')
    .replace(/"(?:[^"\\\n]|\\.)*"/g, '""')
    .replace(/(^|[^:])(?:\/\/|#).*$/gm, "$1");
}

/**
 * Record a CORS check for one file.
 */
function setCors(report, id, read, reader, label) {
  if (read.cors === true) {
    report.set(id, true, reader.env === "node" ? `${label} sends Access-Control-Allow-Origin for ${reader.origin}.` : `This browser on ${reader.origin} read ${label} from another origin.`);
  } else if (read.cors === false) {
    report.set(id, false, reader.env === "node" ? `${label} sends no Access-Control-Allow-Origin for ${reader.origin}; browsers on other sites cannot read it.` : `This browser could not read ${label} from ${reader.origin}: ${read.error || "blocked"}.`);
  } else if (!read.status) {
    report.set(id, null, `Could not read ${label}: ${read.error}.`);
  } else {
    report.set(id, null, `Checked from the same origin, so CORS cannot be seen here. Run AgentLint from another origin or the CLI.`, { status: "skip", blocking: false });
  }
}

/**
 * Record LNK-01 and LNK-02.
 */
function checkLinks(report, read, networkName, reader) {
  if (!read.ok) {
    report.set("LNK-01", false, read.status ? `links.json: HTTP ${read.status}.` : `links.json: ${read.error}.`);
    report.set("LNK-02", null, "No links.json to check.");
    return;
  }
  let doc;
  try {
    doc = JSON.parse(read.text);
  } catch (error) {
    report.set("LNK-01", false, `links.json is not valid JSON: ${error.message}.`);
    report.set("LNK-02", null, "links.json does not parse.");
    return;
  }
  if (read.cors === false) {
    report.set("LNK-01", false, `links.json loads but other origins cannot read it, so callers ignore it.`);
  } else {
    report.set("LNK-01", true, `links.json version ${doc && doc.version}${read.cors === null && reader.env === "browser" ? " (same origin, CORS not visible)" : ""}.`);
  }
  const bindings = doc && doc.networks && typeof doc.networks === "object" ? doc.networks[networkName] || {} : {};
  const bad = [];
  for (const [key, value] of Object.entries(bindings)) {
    try {
      const u = new URL(String(value));
      if (!transportAllowed(u) || u.pathname.endsWith("/") || u.search || u.hash) {
        bad.push(key);
      }
    } catch {
      bad.push(key);
    }
  }
  const count = Object.keys(bindings).length;
  report.set("LNK-02", bad.length === 0, count ? (bad.length ? `Invalid bindings: ${bad.join(", ")}.` : `${count} binding(s), all valid.`) : `No bindings for "${networkName}".`);
}

/**
 * Finish a report: scan the published files for secrets and summarize.
 */
function finish(out, report, reader, loaded, published = []) {
  const secrets = [];
  for (const read of published) {
    if (read && read.ok) {
      for (const hit of findSecrets(read.text)) {
        secrets.push(`${hit.kind} in ${read.url}: ${hit.masked}`);
      }
    }
  }
  if (published.some((r) => r && r.ok)) {
    report.set("SEC-01", secrets.length === 0, secrets.length ? `${secrets.length} credential-like value(s) found.` : `No credential-like values in ${published.filter((r) => r && r.ok).length} published file(s).`, { evidence: secrets });
  } else {
    report.set("SEC-01", null, "No files were read.");
  }
  report.skipRest("Not reached.");
  const checks = report.list();
  return {
    ...out,
    checks,
    summary: summarize(checks, loaded),
    contacted: Array.from(new Set(reader.contacted)),
  };
}
