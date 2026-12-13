#!/usr/bin/env python3
"""Run the AgentLint CLI on every network listed in cognizant-ai-labs/agentic-web docs/agentic_websites.md
and write docs/SURVEY.md (human summary) + docs/survey/survey.json (raw per-site results)
+ docs/survey/board.json (the snapshot the public conformance board on the site reads).

The previous board.json is kept as the "previous" summary inside the new one, so the
board can show what changed since the last run.

Usage: python3 scripts/survey.py [--workers 4]
Only public GET requests are made (the CLI's normal behaviour)."""
import collections, datetime, json, re, subprocess, sys, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LIST_URL = "https://raw.githubusercontent.com/cognizant-ai-labs/agentic-web/main/docs/agentic_websites.md"
OUT = ROOT / "docs" / "survey"
TITLES = {}
workers = int(sys.argv[sys.argv.index("--workers") + 1]) if "--workers" in sys.argv else 4


def rows_from(md):
    rows = []
    for line in md.splitlines():
        m = re.match(r"^\|\s*(https?://\S+?)\s*\|([^|]+)\|.*\[Link\]\((\S+)\)", line)
        if m:
            rows.append((m.group(2).strip(), re.sub(r"\.network\.json$", "", m.group(3))))
    return rows


def run(row):
    name, url = row
    try:
        r = subprocess.run(["node", "cli/agentlint.mjs", url, "--json"], cwd=ROOT, capture_output=True, text=True, timeout=90)
        j = json.loads(r.stdout)
    except Exception as e:  # unreachable, timeout, bad output
        return {"name": name, "url": url, "error": type(e).__name__}
    TITLES.update({c["id"]: c.get("title", "") for c in j.get("checks", [])})
    fails = [c for c in j.get("checks", []) if c.get("status") == "fail"]
    warns = [c for c in j.get("checks", []) if c.get("status") == "warn"]
    return {"name": name, "url": url, "score": j.get("summary", {}).get("score"),
            "must_fail": sorted({c["id"] for c in fails if c.get("level", "").lower() == "must"}),
            "should_fail": sorted({c["id"] for c in fails if c.get("level", "").lower() != "must"} | {c["id"] for c in warns})}


def main():
    md = urllib.request.urlopen(LIST_URL, timeout=30).read().decode()
    rows = rows_from(md)
    with ThreadPoolExecutor(workers) as ex:
        res = list(ex.map(run, rows))
    OUT.mkdir(parents=True, exist_ok=True)
    (OUT / "survey.json").write_text(json.dumps(res, indent=1))
    ok = [r for r in res if "error" not in r]
    must = [r for r in ok if r["must_fail"]]
    clean = [r for r in ok if not r["must_fail"] and not r["should_fail"]]
    cnt = collections.Counter(i for r in ok for i in r["must_fail"] + r["should_fail"])
    now = datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    L = [f"# Survey of the listed agentic websites ({now})", "",
         f"AgentLint CLI run on every network in [agentic_websites.md]({LIST_URL.replace('raw.githubusercontent.com', 'github.com').replace('/main/', '/blob/main/')}).",
         "", f"- Networks listed: **{len(rows)}**; reachable and parsed: **{len(ok)}**; errors/timeouts: **{len(res) - len(ok)}**",
         f"- Fail at least one MUST check (not Stage One conformant): **{len(must)}**",
         f"- Clean (no failure or warning): **{len(clean)}**", "", "## Most common findings", "", "| Check | What it means | Sites |", "|---|---|---|"]
    L += [f"| {k} | {TITLES.get(k, '')} | {v} |" for k, v in cnt.most_common(12)]
    L += ["", "## Per site", "", "| Site | Score | MUST failures | Other findings |", "|---|---|---|---|"]
    for r in sorted(res, key=lambda r: (r.get("score") is None, r.get("score") or 0)):
        if "error" in r:
            L.append(f"| [{r['name']}]({r['url']}) | — | unreachable ({r['error']}) | |")
        else:
            L.append(f"| [{r['name']}]({r['url']}) | {r['score']} | {', '.join(r['must_fail']) or '—'} | {', '.join(r['should_fail']) or '—'} |")
    (ROOT / "docs" / "SURVEY.md").write_text("\n".join(L) + "\n")
    write_board(res, rows, now, len(must), len(clean), len(ok), cnt)
    print(f"listed={len(rows)} ok={len(ok)} err={len(res)-len(ok)} must_fail={len(must)} clean={len(clean)} top={cnt.most_common(5)}")


def summary_of(sites):
    ok = [r for r in sites if "error" not in r]
    return {"listed": len(sites), "ok": len(ok),
            "must_fail": sum(1 for r in ok if r["must_fail"]),
            "clean": sum(1 for r in ok if not r["must_fail"] and not r["should_fail"])}


def write_board(res, rows, now, must, clean, ok, cnt):
    path = OUT / "board.json"
    previous = None
    if path.exists():
        old = json.loads(path.read_text())
        if isinstance(old, dict) and old.get("sites"):
            previous = {"generated": old.get("generated"), **summary_of(old["sites"])}
    board = {
        "generated": now,
        "source": LIST_URL.replace("raw.githubusercontent.com", "github.com").replace("/main/", "/blob/main/"),
        "summary": {"listed": len(rows), "ok": ok, "must_fail": must, "clean": clean},
        "previous": previous,
        "titles": dict(sorted(TITLES.items())),
        "sites": res,
    }
    path.write_text(json.dumps(board, indent=1, ensure_ascii=False) + "\n")


if __name__ == "__main__":
    main()
