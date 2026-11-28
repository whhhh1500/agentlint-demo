// AgentLint page script. It runs the checker in the visitor's browser and renders the
// report. The page's own form and the assistant's website_* tools call the same
// App.page methods, so both see the same state.

import { lintSite, parseTarget } from "./lint/core.mjs";
import { RULES } from "./lint/rules.mjs";
import { compactReport, toBadge, toMarkdown } from "./lint/report.mjs";

const STATUS_LABEL = { pass: "Pass", fail: "Fail", warn: "Warning", info: "Info", skip: "Skipped" };

/**
 * The files a check reads from the target site, shown before any contact.
 */
export const FILES_READ = ["agent-manifest.json", "the network definition it names", "links.json", ".well-known/nsdeploy.json", "the action bridge page, if declared"];

/**
 * Page state and operations. One instance per page.
 */
export class Page {
  constructor() {
    this.report = null;
    this.running = false;
    this.version = 0;
    this.data = null;
    this.lintOptions = {};
  }

  /**
   * Use data already in memory instead of fetching it (Node tests).
   *
   * :param data: {spec, directory}.
   */
  useData(data) {
    this.data = Promise.resolve(data);
  }

  /**
   * Load the spec index and the directory once.
   *
   * :return: A promise of {spec, directory}.
   */
  load() {
    if (!this.data) {
      this.data = Promise.all([
        fetch(new URL("./spec/spec-sections.json", import.meta.url), { cache: "no-store" }).then((r) => r.json()),
        fetch(new URL("./directory.json", import.meta.url), { cache: "no-store" }).then((r) => r.json()),
      ]).then(([spec, directory]) => ({ spec, directory }));
    }
    return this.data;
  }

  /**
   * The page's base URL, for resolving relative directory entries.
   */
  base() {
    return new URL("./", typeof document !== "undefined" && document.URL ? document.URL : import.meta.url).href;
  }

  /**
   * Read the current state: the URL field, whether a check runs, and the latest report.
   *
   * :return: {inputUrl, running, version, report}.
   */
  getState() {
    const field = typeof document !== "undefined" ? document.getElementById("target-url") : null;
    return {
      inputUrl: field ? String(field.value || "") : "",
      running: this.running,
      version: this.version,
      report: compactReport(this.report),
    };
  }

  /**
   * Read-only check of a URL before it is contacted.
   *
   * :param url: The URL to check.
   * :return: {ok, origin, url, files} or {ok: false, reason}.
   */
  previewTarget(url) {
    let parsed;
    try {
      parsed = parseTarget(new URL(String(url), this.base()).href);
    } catch (error) {
      return { ok: false, reason: error.message };
    }
    if (this.running) {
      return { ok: false, reason: "A check is already running. Wait for it to finish." };
    }
    return { ok: true, origin: parsed.url.origin, url: parsed.url.href, files: FILES_READ };
  }

  /**
   * Check a site and show the report on the page.
   *
   * :param url: A network URL, a site folder URL or a manifest URL. Relative URLs resolve against this page.
   * :return: {ok: true, report} with a compact report, or {ok: false, reason}.
   */
  async checkSite(url) {
    const preview = this.previewTarget(url);
    if (!preview.ok) {
      return preview;
    }
    this.running = true;
    this.renderBusy(preview.url);
    try {
      this.report = await lintSite(preview.url, { env: "browser", ...this.lintOptions });
      this.version += 1;
    } finally {
      this.running = false;
    }
    this.render();
    return { ok: true, report: compactReport(this.report) };
  }

  /**
   * Explain one check: what it requires, the spec text it comes from, and the latest result.
   *
   * :param id: A rule id such as "MAN-02".
   * :return: The explanation, or {ok: false, reason}.
   */
  async explainCheck(id) {
    const rule = RULES[id];
    if (!rule) {
      return { ok: false, reason: `There is no check named ${id}.` };
    }
    const { spec } = await this.load();
    const numbers = Array.from(String(rule.spec).matchAll(/(\d+(?:\.\d+)?)\s/g), (m) => m[1]);
    const sections = spec.sections.filter((s) => numbers.includes(s.id)).map((s) => ({ section: s.heading, text: s.text.slice(0, 2500) }));
    const latest = this.report ? this.report.checks.find((c) => c.id === id) || null : null;
    return { ok: true, id, ...rule, specSections: sections, latestResult: latest, source: spec.source };
  }

  /**
   * Search the MVP spec by keywords.
   *
   * :param query: Words to look for.
   * :param limit: How many sections, 1 to 4.
   * :return: {source, profile, results: [{section, score, text}]}.
   */
  async searchSpec(query, limit = 2) {
    const { spec } = await this.load();
    const words = String(query).toLowerCase().split(/[^\p{L}\p{N}_-]+/u).filter((w) => w.length > 2);
    const scored = [];
    for (const s of spec.sections) {
      const heading = s.heading.toLowerCase();
      const text = s.text.toLowerCase();
      let score = 0;
      for (const w of words) {
        score += 4 * (heading.split(w).length - 1) + (text.split(w).length - 1);
      }
      if (score > 0) {
        scored.push({ section: s.heading, score, text: s.text.slice(0, 3500) });
      }
    }
    scored.sort((a, b) => b.score - a.score);
    return { source: spec.source, profile: spec.profile, results: scored.slice(0, Math.max(1, Math.min(4, limit))) };
  }

  /**
   * List known agentic websites, with absolute network URLs.
   *
   * :return: {sites, note}.
   */
  async listDirectory() {
    const { directory } = await this.load();
    const base = this.base();
    return {
      note: directory.note,
      sites: directory.sites.map((s) => ({ ...s, networkUrl: new URL(s.networkUrl, base).href })),
    };
  }

  /**
   * Show that a check is running.
   */
  renderBusy(url) {
    if (typeof document === "undefined") {
      return;
    }
    const status = document.getElementById("check-status");
    if (status) {
      status.textContent = `Checking ${url}…`;
    }
    const button = document.getElementById("check-button");
    if (button) {
      button.disabled = true;
    }
  }

  /**
   * Render the latest report into the results panel.
   */
  render() {
    if (typeof document === "undefined") {
      return;
    }
    const button = document.getElementById("check-button");
    if (button) {
      button.disabled = false;
    }
    const status = document.getElementById("check-status");
    const panel = document.getElementById("results");
    if (!panel || !this.report) {
      return;
    }
    const r = this.report;
    const s = r.summary;
    if (status) {
      status.textContent = `${s.verdict}: ${s.pass} passed, ${s.fail} failed, ${s.warn} warnings.`;
    }
    panel.hidden = false;
    const verdict = document.getElementById("verdict");
    verdict.className = `verdict ${s.conformant ? (s.warn ? "ok-warn" : "ok") : "bad"}`;
    verdict.textContent = s.verdict;
    document.getElementById("score").textContent = `${s.score}/100`;
    document.getElementById("checked-url").textContent = r.networkUrl || r.target || r.input;
    document.getElementById("checked-meta").textContent = `Checked ${new Date(r.checkedAt).toLocaleString()} from ${r.origin}. Contacted: ${Array.from(new Set(r.contacted.map((u) => new URL(u).origin))).join(", ")}.`;
    const badge = document.getElementById("badge");
    badge.setAttribute("src", `data:image/svg+xml;charset=utf-8,${encodeURIComponent(toBadge(r))}`);
    const body = document.getElementById("checks-body");
    const rows = [];
    // Problems first, in spec order within each group.
    const rank = { fail: 0, warn: 1, info: 2, skip: 3, pass: 4 };
    const ordered = r.checks.map((c, i) => [c, i]).sort((a, b) => rank[a[0].status] - rank[b[0].status] || a[1] - b[1]).map((p) => p[0]);
    for (const c of ordered) {
      const tr = document.createElement("tr");
      tr.className = `row-${c.status}`;
      const st = document.createElement("td");
      st.className = `status status-${c.status}`;
      st.textContent = STATUS_LABEL[c.status];
      const id = document.createElement("td");
      id.textContent = c.id;
      const title = document.createElement("td");
      const strong = document.createElement("strong");
      strong.textContent = c.title;
      const detail = document.createElement("div");
      detail.className = "detail";
      detail.textContent = c.detail;
      title.append(strong, detail);
      for (const e of c.evidence || []) {
        const ev = document.createElement("div");
        ev.className = "evidence";
        ev.textContent = e;
        title.append(ev);
      }
      if (c.fix) {
        const fix = document.createElement("div");
        fix.className = "fix";
        fix.textContent = `Fix: ${c.fix}`;
        title.append(fix);
      }
      const level = document.createElement("td");
      level.textContent = c.level.toUpperCase();
      level.className = "level";
      tr.append(st, id, title, level);
      rows.push(tr);
    }
    body.replaceChildren(...rows);
  }

  /**
   * :return: The latest report as Markdown, or "" when there is none.
   */
  markdown() {
    return this.report ? toMarkdown(this.report) : "";
  }

  /**
   * :return: The latest report's badge SVG, or "".
   */
  badge() {
    return this.report ? toBadge(this.report) : "";
  }
}

/**
 * The page's single instance and its DOM wiring.
 */
export class App {
  static page = new Page();

  /**
   * Wire the page's own form and buttons. The assistant uses the same methods.
   */
  static wire() {
    const form = document.getElementById("check-form");
    const field = document.getElementById("target-url");
    const hint = document.getElementById("contact-hint");
    const params = new URLSearchParams(location.search);
    if (params.get("url")) {
      // Prefill only: contacting another site waits for the visitor's click.
      field.value = params.get("url");
    }
    const updateHint = () => {
      const p = App.page.previewTarget(field.value || "");
      hint.textContent = p.ok ? `Checking reads public files from ${p.origin} with no cookies or keys.` : "";
    };
    field.addEventListener("input", updateHint);
    updateHint();
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const result = await App.page.checkSite(field.value);
      if (!result.ok) {
        document.getElementById("check-status").textContent = result.reason;
      }
    });
    for (const chip of document.querySelectorAll("[data-example]")) {
      chip.addEventListener("click", () => {
        field.value = new URL(chip.getAttribute("data-example"), App.page.base()).href;
        updateHint();
        field.focus();
      });
    }
    document.getElementById("copy-md").addEventListener("click", () => App.copy(App.page.markdown(), "copy-md"));
    document.getElementById("copy-badge").addEventListener("click", () => App.copy(App.page.badge(), "copy-badge"));
    document.getElementById("download-json").addEventListener("click", () => {
      if (!App.page.report) {
        return;
      }
      const blob = new Blob([JSON.stringify(App.page.report, null, 2)], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "agentlint-report.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    });
    App.renderDirectory();
  }

  /**
   * Copy text and flash the button label.
   */
  static async copy(text, buttonId) {
    const button = document.getElementById(buttonId);
    const label = button.textContent;
    try {
      await navigator.clipboard.writeText(text);
      button.textContent = "Copied";
    } catch {
      button.textContent = "Copy failed";
    }
    setTimeout(() => {
      button.textContent = label;
    }, 1500);
  }

  /**
   * Render the directory list with one "Check" button per site.
   */
  static async renderDirectory() {
    const list = document.getElementById("directory-list");
    if (!list) {
      return;
    }
    try {
      const { sites } = await App.page.listDirectory();
      const items = [];
      for (const site of sites) {
        const li = document.createElement("li");
        const name = document.createElement("strong");
        name.textContent = site.name;
        const desc = document.createElement("span");
        desc.textContent = ` — ${site.description} `;
        const code = document.createElement("code");
        code.textContent = site.networkUrl;
        const button = document.createElement("button");
        button.type = "button";
        button.className = "secondary";
        button.textContent = "Check it";
        button.addEventListener("click", () => {
          const field = document.getElementById("target-url");
          field.value = site.networkUrl;
          field.dispatchEvent(new Event("input"));
          document.getElementById("check-form").requestSubmit();
          document.getElementById("checker").scrollIntoView({ behavior: "smooth" });
        });
        li.append(name, desc, code, document.createTextNode(" "), button);
        items.push(li);
      }
      list.replaceChildren(...items);
    } catch (error) {
      list.textContent = "The directory could not load.";
    }
  }
}

if (typeof window !== "undefined" && typeof document !== "undefined" && document.getElementById("check-form")) {
  App.wire();
}
