// Conformance board on the AgentLint page. It shows the latest survey snapshot of the
// sites listed in the challenge's agentic_websites.md (docs/survey/board.json, written by
// scripts/survey.py). Loading the board sends no request to any listed site; a row's
// "Check now" button runs a live check of that site from the visitor's browser.

import { FILTERS, boardRows, findingCounts, normalizeSnapshot, safeUrl, summarizeBoard } from "./lint/board.mjs";

const STATUS_TEXT = { must: "MUST failure", issues: "Warnings", clean: "Clean", error: "Unreachable" };

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(props)) {
    if (k === "class") node.className = v;
    else if (k === "text") node.textContent = v;
    else node.setAttribute(k, v);
  }
  node.append(...children);
  return node;
}

function stat(value, label, cls = "") {
  return el("div", { class: `board-stat ${cls}`.trim() }, [
    el("strong", { text: String(value) }),
    el("span", { text: label }),
  ]);
}

function ids(list) {
  const wrap = el("span", { class: "board-ids" });
  for (const id of list || []) wrap.append(el("code", { text: id, title: TITLES[id] || "" }), document.createTextNode(" "));
  if (!list || !list.length) wrap.textContent = "—";
  return wrap;
}

let TITLES = {};

function checkNow(url) {
  const field = document.getElementById("target-url");
  field.value = url;
  field.dispatchEvent(new Event("input"));
  document.getElementById("check-form").requestSubmit();
  document.getElementById("checker").scrollIntoView({ behavior: "smooth" });
}

function renderTable(snap, state) {
  const body = document.getElementById("board-body");
  const rows = boardRows(snap.sites, state.filter, state.query);
  const trs = rows.map((s) => {
    const url = safeUrl(s.url);
    const name = el("td");
    if (url) {
      name.append(el("a", { href: url, rel: "noopener noreferrer", target: "_blank", text: s.name || url }));
    } else {
      name.textContent = s.name || "(no URL)";
    }
    const status = el("td", { class: `board-status board-${s.status}`, text: STATUS_TEXT[s.status] });
    const score = el("td", { text: s.status === "error" ? "—" : String(s.score ?? "—") });
    const must = el("td");
    if (s.status === "error") must.textContent = `unreachable (${s.error})`;
    else must.append(ids(s.must_fail));
    const other = el("td");
    other.append(ids(s.status === "error" ? [] : s.should_fail));
    const action = el("td");
    if (url) {
      const b = el("button", { type: "button", class: "secondary small", text: "Check now" });
      b.addEventListener("click", () => checkNow(url));
      action.append(b);
    }
    return el("tr", {}, [name, status, score, must, other, action]);
  });
  body.replaceChildren(...trs);
  document.getElementById("board-count").textContent = `${rows.length} of ${snap.sites.length} sites shown`;
}

function render(snap) {
  TITLES = snap.titles || {};
  const sum = summarizeBoard(snap.sites);
  const stats = document.getElementById("board-stats");
  stats.replaceChildren(
    stat(sum.total, "networks listed"),
    stat(sum.ok, "reachable and parsed"),
    stat(sum.must, "fail a MUST check", "board-bad"),
    stat(sum.clean, "fully clean", "board-ok"),
  );
  const meta = [];
  if (snap.generated) meta.push(`Snapshot: ${snap.generated}`);
  if (snap.previous && snap.previous.generated) {
    const p = snap.previous;
    meta.push(`previous snapshot (${p.generated}): ${p.listed} listed, ${p.must_fail} with MUST failures, ${p.clean} clean`);
  }
  document.getElementById("board-meta").textContent = meta.join(" · ");

  const findings = document.getElementById("board-findings");
  findings.replaceChildren(...findingCounts(snap.sites).map(([id, n]) => {
    const pct = sum.ok ? Math.round((100 * n) / sum.ok) : 0;
    const bar = el("span", { class: "board-bar" });
    bar.style.width = `${pct}%`;
    return el("li", {}, [
      el("code", { text: id }),
      el("span", { class: "board-finding-title", text: TITLES[id] || "" }),
      el("span", { class: "board-bar-track", "aria-hidden": "true" }, [bar]),
      el("span", { class: "board-finding-count", text: `${n} (${pct}%)` }),
    ]);
  }));

  const state = { filter: "all", query: "" };
  const filters = document.getElementById("board-filters");
  const buttons = Object.entries(FILTERS).map(([key, label]) => {
    const n = key === "all" ? sum.total : sum[key];
    const b = el("button", { type: "button", class: "chip", "aria-pressed": key === "all" ? "true" : "false", text: `${label} (${n})` });
    b.addEventListener("click", () => {
      state.filter = key;
      for (const other of filters.querySelectorAll("button")) other.setAttribute("aria-pressed", other === b ? "true" : "false");
      renderTable(snap, state);
    });
    return b;
  });
  filters.replaceChildren(...buttons);
  const search = document.getElementById("board-search");
  search.addEventListener("input", () => {
    state.query = search.value;
    renderTable(snap, state);
  });
  renderTable(snap, state);
  document.getElementById("board-content").hidden = false;
}

async function main() {
  const status = document.getElementById("board-status");
  if (!status) return;
  try {
    const res = await fetch(new URL("./docs/survey/board.json", import.meta.url), { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    render(normalizeSnapshot(await res.json()));
    status.hidden = true;
  } catch (error) {
    status.textContent = "The conformance board could not load. The survey table is in docs/SURVEY.md.";
  }
}

main();
