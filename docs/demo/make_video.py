#!/usr/bin/env python3
"""Render the AgentLint demo video (docs/demo/agentlint_demo.mp4, 1920x1080, under 2:00).

Every number on screen and in the narration comes from runs made by this script:
  * `node cli/agentlint.mjs ...` against the live site (self check, broken demo, challenge widget),
  * a survey: the CLI run on every network listed in cognizant-ai-labs/agentic-web docs/agentic_websites.md,
  * browser screenshots of the live site taken by docs/demo/capture.py (verdicts in shots/browser_results.json).
Raw outputs are saved under docs/demo/runs/. The narration is written to docs/demo/DEMO_SCRIPT.md.

Voice: if NARRATION_DIR holds seg01.wav ... seg08.wav (the entrant's own recording of DEMO_SCRIPT.md),
those are used. Otherwise a scratch voice from edge-tts (en-US-GuyNeural) is used; the challenge rules
require the submitted video to be narrated by the entrant, so the scratch voice is for timing only.

Usage:  python3 docs/demo/make_video.py [--recapture]
Needs:  Node 22+, Pillow, matplotlib, ffmpeg; playwright + Chrome for --recapture; optional edge-tts.
"""
from __future__ import annotations

import collections
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
DEMO = ROOT / "docs" / "demo"
RUNS = DEMO / "runs"
SHOTS = DEMO / "shots"
OUT = DEMO / "agentlint_demo.mp4"
W, H = 1920, 1080
VOICE = os.environ.get("DEMO_VOICE", "en-US-GuyNeural")
EDGE_TTS = os.environ.get("EDGE_TTS", "/workspace/venvs/tts/bin/edge-tts")
NARRATION_DIR = os.environ.get("NARRATION_DIR")
MAX_SECONDS = 118.0  # rules: demo video must be under two minutes

SITE = "https://whhhh1500.github.io/agentlint-demo/"
SELF_NET = SITE + "agentlint"
BROKEN_NET = SITE + "fixtures/broken_peer/broken_bakery"
WIDGET_NET = ("https://worldwideagenticweb.org/wp-content/plugins/wwaw-agent-widget/assets/"
              "worldwide_agentic_web_widget/v1.0.9/worldwide_agentic_web_widget")
LIST_URL = "https://raw.githubusercontent.com/cognizant-ai-labs/agentic-web/main/docs/agentic_websites.md"
ISSUE_URL = "https://api.github.com/repos/cognizant-ai-labs/agentic-web/issues/52"

BG = (16, 20, 28); FG = (232, 236, 242); DIM = (150, 160, 175); ACCENT = (94, 200, 255)
HL = (255, 200, 60); GREEN = (110, 220, 140); RED = (255, 120, 110); TERM_BG = (12, 12, 14)
FONT_DIR = Path("/usr/share/fonts/truetype/dejavu")
NSEG = 8


def font(size, mono=False, bold=False):
    name = ("DejaVuSansMono" if mono else "DejaVuSans") + ("-Bold" if bold else "")
    try:
        return ImageFont.truetype(str(FONT_DIR / f"{name}.ttf"), size)
    except OSError:
        return ImageFont.load_default(size)


# --------------------------------------------------------------------------------------------- data
def cli(url, *flags):
    r = subprocess.run(["node", "cli/agentlint.mjs", url, *flags], cwd=ROOT, capture_output=True, text=True, timeout=120)
    return r.returncode, r.stdout


def survey():
    md = urllib.request.urlopen(LIST_URL, timeout=30).read().decode()
    (RUNS / "agentic_websites.md").write_text(md)
    rows = []
    for line in md.splitlines():
        m = re.match(r"^\|\s*(https?://\S+?)\s*\|([^|]+)\|.*\[Link\]\((\S+)\)", line)
        if m:
            rows.append((m.group(2).strip(), re.sub(r"\.network\.json$", "", m.group(3))))
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex:
        res = list(ex.map(lambda r: (r[0], r[1], *cli(r[1], "--json")), rows))
    out = []
    for name, url, rc, so in res:
        try:
            j = json.loads(so)
        except ValueError:
            j = None
        out.append({"name": name, "url": url, "exit": rc, "report": j})
    (RUNS / "survey.json").write_text(json.dumps(out, indent=1))
    must_fail, warn_any, issue_any, unreadable = [], 0, 0, 0
    fail_ids = collections.Counter()
    for o in out:
        checks = (o["report"] or {}).get("checks", [])
        f = [c["id"] for c in checks if c["status"] == "fail" and c["level"] == "must"]
        if o["report"] is None or f:
            must_fail.append((o["name"], f or ["no report"]))
        fail_ids.update(f)
        if any(c["id"] in ("MAN-01", "MAN-02", "NET-01", "NET-02") for c in checks if c["status"] == "fail"):
            unreadable += 1
        if any(c["status"] in ("fail", "warn") for c in checks):
            issue_any += 1
    return {"n": len(out), "must_fail": must_fail, "fail_ids": fail_ids, "issue_any": issue_any,
            "unreadable": unreadable, "checked_at": (out[0]["report"] or {}).get("checkedAt", "")}


def gather(recapture):
    RUNS.mkdir(parents=True, exist_ok=True)
    d = {}
    for key, url in [("self", SELF_NET), ("broken", BROKEN_NET), ("widget", WIDGET_NET)]:
        rc, txt = cli(url)
        (RUNS / f"{key}.txt").write_text(txt)
        d[key] = {"exit": rc, "text": txt, "head": txt.splitlines()[1] if txt else ""}
    rc, _ = cli(BROKEN_NET, "--strict")
    d["broken"]["strict_exit"] = rc
    d["survey"] = survey()
    try:
        iss = json.loads(urllib.request.urlopen(ISSUE_URL, timeout=30).read())
        d["issue"] = {"state": iss["state"], "created": iss["created_at"][:10], "title": iss["title"], "comments": iss["comments"]}
    except Exception as e:  # network hiccup: keep going without the issue slide text
        d["issue"] = {"state": "unknown", "created": "", "title": str(e), "comments": 0}
    if recapture or not (SHOTS / "browser_results.json").exists():
        subprocess.run([sys.executable, str(DEMO / "capture.py")], check=True, timeout=300)
    d["browser"] = json.loads((SHOTS / "browser_results.json").read_text())
    d["ncheck"] = sum(1 for l in d["self"]["text"].splitlines() if re.match(r"^(PASS|FAIL|WARN|INFO|SKIP) ", l))
    (RUNS / "summary.json").write_text(json.dumps({k: v for k, v in d.items() if k != "survey"} | {
        "survey": {**d["survey"], "fail_ids": dict(d["survey"]["fail_ids"])}}, indent=1, default=str))
    return d


def score(head):
    m = re.search(r"score (\d+)/100 · (\d+) pass, (\d+) fail, (\d+) warn", head)
    return m.groups() if m else ("?", "?", "?", "?")


# ------------------------------------------------------------------------------------------ narration
def narration(d):
    s = d["survey"]; b = d["browser"]
    sp, spass, _, _ = score(d["self"]["head"])
    bp, _, bfail, bwarn = score(d["broken"]["head"])
    n_must = len(s["must_fail"])
    return [
        "Hi, this is AgentLint. It answers one question for builders on the open agentic web: "
        "can other agents actually call your agentic website?",
        f"An agentic site is only useful if another site's browser can load it, and most mistakes are invisible from your own origin. "
        f"Tonight I ran AgentLint on all {s['n']} networks listed in the challenge repository. "
        f"{n_must} fail a must-level check right now, and {s['issue_any']} of {s['n']} have at least one failure or warning.",
        f"Even the challenge's own widget. Checked from my site in the browser, it scores {b['widget']['score']} out of 100: "
        "the manifest sends no CORS header, so no other site can read it. There is an open issue about exactly this.",
        f"Here is the broken demo site. {b['broken']['score']} out of 100 in the browser. Each row names the check, "
        "the spec section behind it, and the exact fix: an include left in the HOCON, a front man that does not match, a leaked API key.",
        f"The same checker runs in Node for CI. On the live site, AgentLint checks itself: {sp} out of 100, {spass} checks pass. "
        f"The broken demo gets {bp}, with {bfail} must failures and {bwarn} warnings, and exits with code {d['broken']['exit']}, so a pipeline stops.",
        f"How it works. One checker module, {d['ncheck']} checks, shared by the page and the CLI. It reuses the reference runtime's own HOCON parser "
        "and validator, so a pass means the runtime will accept the network. AgentLint is itself an agentic website, "
        "with a two-agent network running in the browser on the visitor's own key.",
        "Ask AgentLint explains any failure with the spec text and can check another site, but only after you approve the destination. "
        "Your key stays in your browser and goes only to the model provider you pick.",
        "To use it, open the site and paste your network URL, or run one command in CI. "
        "It is open source under Apache 2.0. Thanks for watching.",
    ]


def write_script(vo):
    rows = "\n".join(f"| {i} | \"{t}\" |" for i, t in enumerate(vo, 1))
    (DEMO / "DEMO_SCRIPT.md").write_text(
        "# AgentLint demo narration (generated by make_video.py from live runs)\n\n"
        "The challenge requires the entrant to narrate the video personally. Record each row as\n"
        "`seg01.wav` ... `seg08.wav` in one folder and run `NARRATION_DIR=<folder> python3 docs/demo/make_video.py`.\n\n"
        "| # | Narration |\n|---|---|\n" + rows + "\n")


# ---------------------------------------------------------------------------------------- drawing kit
def canvas():
    im = Image.new("RGB", (W, H), BG)
    return im, ImageDraw.Draw(im)


def header(dr, idx, title):
    dr.text((70, 40), f"{idx}/{NSEG}", font=font(26), fill=DIM)
    dr.text((150, 34), title, font=font(40, bold=True), fill=FG)
    dr.line((70, 100, W - 70, 100), fill=(50, 60, 75), width=2)


def wrap(text, f, width):
    out = []
    for para in text.split("\n"):
        line = ""
        for w in para.split(" "):
            t = (line + " " + w).strip()
            if f.getlength(t) <= width:
                line = t
            else:
                if line:
                    out.append(line)
                line = w
        out.append(line)
    return out


def shot(name, title, idx, caption=None, crop=(300, 80, 1620, 880)):
    im, dr = canvas()
    header(dr, idx, title)
    s = Image.open(SHOTS / name).convert("RGB")
    if crop:
        s = s.crop(crop)
    box_w, box_h = W - 140, 800
    r = min(box_w / s.width, box_h / s.height)
    s = s.resize((int(s.width * r), int(s.height * r)), Image.LANCZOS)
    x = (W - s.width) // 2
    dr.rectangle((x - 3, 117, x + s.width + 2, 120 + s.height + 2), outline=(70, 80, 95), width=3)
    im.paste(s, (x, 120))
    if caption:
        dr.text((x, 120 + s.height + 8), caption, font=font(22), fill=DIM)
    return im


def color_for(line):
    for k, c in (("PASS", GREEN), ("FAIL", RED), ("WARN", HL), ("INFO", ACCENT), ("SKIP", DIM)):
        if line.startswith(k):
            return c
    return FG


def terminal(cmd_blocks, idx, title, size=21):
    im, dr = canvas()
    header(dr, idx, title)
    x0, y0, x1, y1 = 60, 125, W - 60, 900
    dr.rounded_rectangle((x0, y0, x1, y1), radius=16, fill=TERM_BG, outline=(60, 60, 70), width=2)
    dr.rounded_rectangle((x0, y0, x1, y0 + 44), radius=16, fill=(38, 38, 44))
    dr.rectangle((x0, y0 + 28, x1, y0 + 44), fill=(38, 38, 44))
    for i, c in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
        dr.ellipse((x0 + 20 + i * 30, y0 + 13, x0 + 38 + i * 30, y0 + 31), fill=c)
    dr.text((x0 + 130, y0 + 9), "terminal — live run", font=font(22), fill=DIM)
    f = font(size, mono=True); lh = int(size * 1.4); y = y0 + 60
    for cmd, lines in cmd_blocks:
        dr.text((x0 + 24, y), "$ " + cmd, font=f, fill=ACCENT); y += lh
        for ln in lines:
            if y > y1 - lh:
                break
            col = color_for(ln)
            maxc = int((x1 - x0 - 60) / f.getlength("m"))
            ind = len(ln) - len(ln.lstrip())
            parts = [ln[:maxc]] + [" " * (ind + 2) + ln[k:k + maxc - ind - 2] for k in range(maxc, len(ln), maxc - ind - 2)]
            for part in parts:
                if y > y1 - lh:
                    break
                dr.text((x0 + 24, y), part, font=f, fill=col); y += lh
        y += lh // 2
    return im


def subtitle(im, text):
    im = im.copy()
    dr = ImageDraw.Draw(im, "RGBA")
    f = font(34); lines = wrap(text, f, W - 300); lh = 46
    h = lh * len(lines) + 28; y = H - h - 24
    dr.rectangle((0, y - 6, W, H), fill=(0, 0, 0, 210))
    for i, ln in enumerate(lines):
        dr.text(((W - f.getlength(ln)) / 2, y + 8 + i * lh), ln, font=f, fill=(255, 255, 255, 255))
    return im


# ------------------------------------------------------------------------------------------- segments
def seg1(d):
    im, dr = canvas()
    for txt, f, col, y in [("AgentLint", font(110, bold=True), FG, 300),
                           ("Can other agents actually call your agentic website?", font(50), ACCENT, 460),
                           ("Conformance checker + in-browser agent for the Open Agentic Web (MVP Profile 0.2)", font(32), DIM, 560),
                           (SITE, font(32, mono=True), HL, 640)]:
        dr.text(((W - f.getlength(txt)) / 2, y), txt, font=f, fill=col)
    return [im]


def seg2(d):
    s = d["survey"]
    im, dr = canvas()
    header(dr, 2, "The problem: failures you cannot see from your own origin")
    dr.text((80, 130), f"Live survey: AgentLint CLI on every network in agentic-web/docs/agentic_websites.md · {s['checked_at'][:16].replace('T', ' ')} UTC",
            font=font(24), fill=DIM)
    big = [(str(s["n"]), "networks listed", FG), (str(len(s["must_fail"])), "fail a MUST check now", RED),
           (str(s["issue_any"]), "have ≥1 failure or warning", HL)]
    for i, (num, lab, col) in enumerate(big):
        x = 120 + i * 580
        dr.text((x, 200), num, font=font(150, bold=True), fill=col)
        dr.text((x, 390), lab, font=font(32), fill=FG)
    y = 490
    dr.text((120, y), "Sites failing a MUST check (Profile 0.2):", font=font(28, bold=True), fill=ACCENT); y += 50
    for name, ids in s["must_fail"]:
        dr.text((150, y), f"• {name}: {', '.join(ids)}", font=font(28), fill=FG); y += 44
    iss = d["issue"]
    dr.text((120, y + 20), f"Open issue #52 (since {iss['created']}, {iss['state']}): \"{iss['title'][:80]}\"", font=font(24), fill=DIM)
    return [im]


def seg3(d):
    w = d["widget"]["text"].splitlines()
    shown = [w[1], ""]
    for i, l in enumerate(w):
        if l.startswith("FAIL"):
            shown.append(l)
            j = i + 1
            while j < len(w) and w[j].startswith(" "):
                shown.append(w[j]); j += 1
            shown.append("")
    a = shot("check_widget.png", "The challenge's own widget, checked from another origin", 3,
             f"Browser (live site): {d['browser']['widget']['summary']}", crop=(300, 220, 1620, 1020))
    t = terminal([("node cli/agentlint.mjs <challenge widget network URL>", shown)], 3,
                 "Same target from the CLI: it reads the exact CORS headers")
    return [a, t]


def seg4(d):
    return [shot("check_broken.png", "Broken demo: every failure has a spec section and a fix", 4,
                 f"Browser (live site): {d['browser']['broken']['summary']}"),
            shot("check_broken_rows.png", "Broken demo: every failure has a spec section and a fix", 4)]


def seg5(d):
    st = d["self"]["text"].splitlines()
    br = d["broken"]["text"].splitlines()
    t1 = terminal([(f"node cli/agentlint.mjs {SELF_NET}", st[1:2] + [""] + st[3:15] + ["…"]),
                   (f"echo $?", [str(d["self"]["exit"])])], 5, "CLI for CI: AgentLint checks itself (live)")
    t2 = terminal([(f"node cli/agentlint.mjs {BROKEN_NET}", br[1:2] + [""] + [l for l in br if l.startswith("FAIL")]),
                   ("echo $?", [str(d["broken"]["exit"])]),
                   (f"node cli/agentlint.mjs <url> --json --strict   # exit 1 on MUST fail or any warning", [f"exit {d['broken']['strict_exit']} (broken demo)"])],
                  5, "CLI for CI: a failing site stops the pipeline")
    return [t1, t2]


def seg6(d, tmp):
    fig = plt.figure(figsize=(19.2, 10.8), dpi=100)
    fig.patch.set_facecolor(tuple(c / 255 for c in BG))
    ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 1920); ax.set_ylim(1080, 0); ax.axis("off")
    c = lambda t: tuple(v / 255 for v in t)
    ax.text(70, 62, f"6/{NSEG}", color=c(DIM), fontsize=18, va="center")
    ax.text(150, 62, "Architecture", color=c(FG), fontsize=29, weight="bold", va="center")
    ax.plot([70, 1850], [100, 100], color=c((50, 60, 75)), lw=2)

    def box(x, y, w, h, title, body, col):
        ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=6,rounding_size=18", fc=c((28, 34, 46)), ec=c(col), lw=2.5))
        ax.text(x + 22, y + 40, title, color=c(col), fontsize=19, weight="bold", va="center")
        ax.text(x + 22, y + 80, body, color=c(FG), fontsize=14.5, va="top", linespacing=1.5)

    def arrow(x0, y0, x1, y1, lab=""):
        ax.annotate("", xy=(x1, y1), xytext=(x0, y0), arrowprops=dict(arrowstyle="-|>", color=c(DIM), lw=2.2, mutation_scale=22))
        if lab:
            ax.text((x0 + x1) / 2 + 8, (y0 + y1) / 2 - 12, lab, color=c(DIM), fontsize=14)

    box(70, 150, 480, 230, "Browser page (index.html)", "Check a site · Directory\nMarkdown / JSON / SVG badge\nlists every origin contacted", ACCENT)
    box(70, 470, 480, 200, "CLI (cli/agentlint.mjs)", "Node 22, no dependencies\nreads exact CORS headers\n--json --strict for CI", ACCENT)
    box(650, 280, 600, 300, "lint/core.mjs + rules.mjs", f"{d['ncheck']} checks: URL · MAN · NET\nLNK · SEC · BRG · DSC\neach → spec section, MUST/SHOULD/MAY, fix\nreuses reference runtime HOCON\nparser + network validator", HL)
    box(1350, 150, 500, 250, "Target agentic website", "agent-manifest.json\n<network>.network.json\nlinks.json · bridge/ · .well-known\npublic GET, credentials: omit", FG)
    box(1350, 470, 500, 380, "Ask AgentLint", "agentlint_assistant (front)\n  → spec_expert\nsite actions: get_report,\nexplain_check, search_spec,\nlist_directory, check_site*\n*asks visitor to approve origin\nBYOK: key only to chosen router", GREEN)
    box(650, 680, 600, 190, "AgentLint is itself conformant", "own manifest + network + links\nlive self-check " + score(d["self"]["head"])[0] + "/100 (CLI)", GREEN)
    arrow(556, 265, 644, 380); arrow(556, 570, 644, 480)
    arrow(1256, 380, 1344, 280, "fetch as a caller")
    arrow(1344, 620, 1256, 500, "get_report / check_site")
    p = tmp / "arch.png"; fig.savefig(p, dpi=100, facecolor=fig.get_facecolor()); plt.close(fig)
    return [Image.open(p).convert("RGB").resize((W, H))]


def seg7(d):
    return [shot("ask.png", "Ask AgentLint: two-agent network, BYOK, consent before other origins", 7)]


def seg8(d):
    im, dr = canvas()
    header(dr, 8, "Use it")
    items = [("In the browser", SITE, "paste a network URL or site URL → Run check"),
             ("In CI", "node cli/agentlint.mjs https://your.site/agents/x --json --strict", "exit 1 on any MUST failure"),
             ("As a peer network", SELF_NET, "load AgentLint's assistant from your own agentic site"),
             ("Source", "Apache-2.0 · built on the agentic-web reference runtime", "")]
    y = 170
    for t, code, note in items:
        dr.text((120, y), t, font=font(36, bold=True), fill=ACCENT)
        dr.text((160, y + 56), code, font=font(28, mono=True), fill=FG)
        if note:
            dr.text((160, y + 100), note, font=font(26), fill=DIM)
        y += 175
    return [im]


# ---------------------------------------------------------------------------------------------- audio
def sentences(text):
    out = []
    for p in re.split(r"(?<=[.?!:])\s+", text):
        if len(p) > 110 and ", " in p:
            mid = p.find(", ", len(p) // 3)
            out += [p[:mid + 1], p[mid + 2:]]
        else:
            out.append(p)
    return [p for p in out if p]


def ff(args):
    # -threads 2 on both the input side and the output (encoder) side keeps CPU use low
    subprocess.run(["ffmpeg", "-hide_banner", "-loglevel", "error", "-y", "-threads", "2", *args[:-1], "-threads", "2", args[-1]],
                   check=True, timeout=900)


def duration(p):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(p)],
                       capture_output=True, text=True)
    return float(r.stdout.strip())


def voice(k, text, out):
    if NARRATION_DIR:
        src = Path(NARRATION_DIR) / f"seg{k:02d}.wav"
        if src.exists():
            shutil.copy(src, out); return "entrant"
    exe = EDGE_TTS if Path(EDGE_TTS).exists() else shutil.which("edge-tts")
    if not exe:
        return None
    r = subprocess.run([exe, "--voice", VOICE, "--rate", "+8%", "--text", text, "--write-media", str(out)],
                       capture_output=True, timeout=120)
    return "edge-tts" if r.returncode == 0 and out.exists() and out.stat().st_size > 1000 else None


# ----------------------------------------------------------------------------------------------- main
def main():
    d = gather("--recapture" in sys.argv)
    vo = narration(d)
    write_script(vo)
    tmp = Path(tempfile.mkdtemp(prefix="aldemo_"))
    segs = [seg1(d), seg2(d), seg3(d), seg4(d), seg5(d), seg6(d, tmp), seg7(d), seg8(d)]
    lead, tail = 0.35, 0.55
    concat, audio_parts, total, kinds = [], [], 0.0, set()
    for k, (text, frames) in enumerate(zip(vo, segs), 1):
        a = tmp / f"vo{k}.audio"
        kind = voice(k, text, a)
        kinds.add(kind)
        adur = duration(a) if kind else len(text.split()) / 2.7
        seg_dur = round(adur + lead + tail, 2)
        subs = sentences(text); chars = sum(len(s) for s in subs)
        bounds, t = [], lead
        for s in subs:
            dt = adur * len(s) / chars
            bounds.append([t, t + dt, s]); t += dt
        bounds[0][0] = 0.0; bounds[-1][1] = seg_dur
        nf = len(frames)
        cuts = sorted({0.0, seg_dur, *[round(seg_dur * i / nf, 3) for i in range(1, nf)], *[round(b[0], 3) for b in bounds]})
        for i in range(len(cuts) - 1):
            t0, t1 = cuts[i], cuts[i + 1]
            if t1 - t0 < 0.04:
                continue
            fi = min(int((t0 + 1e-3) / seg_dur * nf), nf - 1)
            s = next((b[2] for b in bounds if b[0] <= t0 + 1e-3 < b[1]), bounds[-1][2])
            p = tmp / f"f{k:02d}_{i:03d}.png"
            subtitle(frames[fi], s).save(p, compress_level=1)
            concat.append((p, t1 - t0))
        wav = tmp / f"a{k}.wav"
        if kind:
            ff(["-i", str(a), "-af", f"adelay={int(lead * 1000)}:all=1,apad", "-t", f"{seg_dur}", "-ar", "48000", "-ac", "1", str(wav)])
        else:
            ff(["-f", "lavfi", "-i", "anullsrc=r=48000:cl=mono", "-t", f"{seg_dur}", str(wav)])
        audio_parts.append(wav); total += seg_dur
        print(f"segment {k}: {seg_dur:6.2f}s  (voice {adur:5.2f}s via {kind}, visuals {nf})")
    print(f"total {total:.1f}s")
    if total > MAX_SECONDS:
        raise SystemExit(f"video would be {total:.1f}s; the rules require under 2:00 — shorten DEMO_SCRIPT")
    lst = tmp / "frames.txt"
    with lst.open("w") as fh:
        for p, dur in concat:
            fh.write(f"file '{p}'\nduration {dur:.3f}\n")
        fh.write(f"file '{concat[-1][0]}'\n")
    alst = tmp / "audio.txt"
    alst.write_text("".join(f"file '{p}'\n" for p in audio_parts))
    vid = tmp / "video.mp4"
    ff(["-f", "concat", "-safe", "0", "-i", str(lst), "-vf", "fps=30,format=yuv420p",
        "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-tune", "stillimage", str(vid)])
    aud = tmp / "audio.wav"
    ff(["-f", "concat", "-safe", "0", "-i", str(alst), "-c", "copy", str(aud)])
    ff(["-i", str(vid), "-i", str(aud), "-map", "0:v", "-map", "1:a", "-c:v", "copy",
        "-c:a", "aac", "-b:a", "128k", "-shortest", "-movflags", "+faststart", str(OUT)])
    print(f"wrote {OUT.relative_to(ROOT)}  {OUT.stat().st_size / 1e6:.1f} MB  {duration(OUT):.1f}s  voice={sorted(map(str, kinds))}")
    shutil.rmtree(tmp, ignore_errors=True)


if __name__ == "__main__":
    main()
