#!/usr/bin/env python3
"""Capture fresh browser screenshots of the live AgentLint site for the demo video.

Writes docs/demo/shots/*.png (1920x1080) and docs/demo/shots/browser_results.json with the
verdict text the page showed for each check. Needs: playwright (python) + Chrome.
"""
import json, re, sys
from pathlib import Path
from playwright.sync_api import sync_playwright

SITE = "https://whhhh1500.github.io/agentlint-demo/"
OUT = Path(__file__).resolve().parent / "shots"
OUT.mkdir(exist_ok=True)
CHROME = "/usr/bin/google-chrome"

def main():
    res = {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
        pg = b.new_page(viewport={"width": 1600, "height": 900}, device_scale_factor=1.2)
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(SITE, wait_until="networkidle")
        pg.screenshot(path=str(OUT / "home.png"))
        for key, label in [("self", "This site"), ("broken", "Demo: broken"), ("widget", "Challenge widget")]:
            pg.get_by_role("button", name=label).first.click()
            pg.get_by_role("button", name="Run check").click()
            pg.wait_for_timeout(8000)
            t = pg.inner_text("body")
            m = re.search(r"(Conforms[^\n]*|Does not conform yet: [^\n]*)", t)
            sc = re.search(r"\n(\d+)/100\n", t)
            res[key] = {"summary": m.group(1) if m else None, "score": sc.group(1) if sc else None}
            el = pg.locator("text=Check a site").first
            el.scroll_into_view_if_needed()
            pg.evaluate("window.scrollBy(0, -20)")
            pg.screenshot(path=str(OUT / f"check_{key}.png"))
            pg.evaluate("window.scrollBy(0, 420)")
            pg.screenshot(path=str(OUT / f"check_{key}_rows.png"))
        for key, name in [("directory", "Directory"), ("ask", "Ask the agent"), ("cli", "CLI & CI")]:
            pg.get_by_role("link", name=name).first.click()
            pg.wait_for_timeout(1200)
            pg.screenshot(path=str(OUT / f"{key}.png"))
        pg.goto(SITE + "#board", wait_until="networkidle")
        pg.wait_for_timeout(2500)
        pg.locator("#board").scroll_into_view_if_needed()
        pg.evaluate("window.scrollBy(0, -20)")
        pg.screenshot(path=str(OUT / "board.png"))
        res["pageerrors"] = errs
        b.close()
    (OUT / "browser_results.json").write_text(json.dumps(res, indent=1))
    print(json.dumps(res, indent=1))

if __name__ == "__main__":
    main()
