# Devpost submission: Open Agentic Web Challenge

Survey figures come from the snapshot of 2026-12-13 13:29 UTC (`docs/SURVEY.md`, `docs/survey/board.json`); demo-run outputs are in `docs/demo/runs/` (latest 2026-12-13).

## Project name
AgentLint

## Tagline (≤ 200 chars)
Can other agents actually call your agentic website? AgentLint loads your network the way a calling browser does, checks it against the MVP spec, and tells you the exact fix.

## Inspiration
An open agentic website only matters if *other* sites can load it. The failures that stop them are invisible from your own origin: a missing `Access-Control-Allow-Origin` header, a `front_man` that does not match the network, an `include` left in the HOCON, an API key pasted into the manifest. Your own page works, so you never notice.

We ran AgentLint on all 120 networks listed in the challenge repository's `docs/agentic_websites.md` (13 Dec 2026, up from 83 on 6 Dec; full table in `docs/SURVEY.md`, rerun with `python3 scripts/survey.py`). 12 of them fail a MUST-level check, and 88 of 120 have at least one failure or warning. The results are also on the live site as a public conformance board. The most common findings are a front agent with no instructions for being run by another site (NET-12, 54 sites) and single-agent networks (NET-10, 48 sites). Two networks publish no readable `agent-manifest.json` at the site base (MAN-01/02), and seven are rejected by the reference runtime's own validator (NET-04). The challenge's own widget, which had no CORS header on 6 Dec, has since been fixed and now scores 98/100.

## What it does
- **Checks a site in one click.** Paste a network URL or site URL. AgentLint runs 28 checks (`URL`, `MAN`, `NET`, `LNK`, `SEC`, `BRG`, `DSC`). Each check is tied to a spec section and graded MUST / SHOULD / MAY, and each failure comes with a concrete fix. If a MUST check fails, the site does not pass Stage One conformance.
- **Tests cross-origin for real.** The check runs in your browser from AgentLint's origin. It makes public `GET` requests only, with `credentials: "omit"`, and lists every origin it contacted.
- **Exports reports.** You get Markdown for an issue or PR, JSON, and an SVG badge.
- **Includes a directory** of known agentic websites, each checkable in one click.
- **Shows a public conformance board** of every network listed in the challenge repository: totals, the change since the previous snapshot, the most common findings, and a filterable table. "Check now" on any row re-checks that site live from the visitor's browser. The board itself contacts no listed site.
- **Ask AgentLint.** A two-agent network (`agentlint_assistant` → `spec_expert`) runs in the browser on the visitor's own key (BYOK). It explains any failure using the spec text and can check another site, but only after the visitor approves the destination. A declined check sends nothing.
- **Runs in CI.** `node cli/agentlint.mjs <url> --json --strict` runs the same checker in Node. The CLI reads the exact CORS headers and exits 1 on a MUST failure.
- **GitHub Action with a pull request comment.** The composite action (`action.yml`, at the root of the public repository https://github.com/whhhh1500/agentlint-demo, used as `whhhh1500/agentlint-demo@main`) runs the CLI in a workflow. The job fails on any MUST failure (or on any warning with `strict: "true"`), and the Markdown report goes to the job summary. On `pull_request` runs, `scripts/pr_comment.mjs` also posts the report as a pull request comment. It keeps one comment per checked URL, marked with a hidden marker, and updates that comment on later pushes. `comment: "auto"` (the default) comments only on pull request runs, `"true"` also warns when the run is not for a pull request, and `"false"` turns comments off. The token comes from the `github-token` input (default `${{ github.token }}`), and the workflow needs `pull-requests: write`. A comment problem is reported as a warning and never changes the check result.
- **Keeps the board current.** A scheduled workflow in the demo repository (`.github/workflows/refresh-board.yml`) re-runs `scripts/survey.py` once a day (03:17 UTC+8) and commits the new snapshot (`docs/SURVEY.md`, `docs/survey/*.json`) only if it changed. The first scheduled run produced commit db0af6c in the demo repo.
- **Passes its own checks.** AgentLint publishes its own manifest, network, `links.json`, `.well-known` metadata and an action bridge. Its live self-check scores 100/100 (27 pass).

## How we built it
- One checker module (`lint/core.mjs` + `lint/rules.mjs`) is shared by the browser page and the Node CLI, so both give the same verdict.
- It reuses the reference runtime's own HOCON parser and network validator. A pass means the runtime will accept the network. `runtime/` is the browser runtime from cognizant-ai-labs/agentic-web at commit 8276d9c (12 Dec 2026), plus our retry for region-bound Otari keys.
- We split the MVP spec into sections (`spec/spec-sections.json`). Every check and every agent answer cites the section it comes from.
- The agent network is written in HOCON and built with the `agentify-website` skill. Site actions (`get_report`, `explain_check`, `search_spec`, `list_directory`, `check_site`) are exposed as tools. `check_site` goes through a confirmation dialog because it contacts another origin.
- It is a static site with no server and no dependencies, hosted on GitHub Pages. A build script refuses to publish anything that looks like a secret.
- There are 41 `node --test` tests: 16 for the checker, 10 for the site actions, the consent dialog and agent turns (run against a scripted model), 7 for the conformance board, 6 for the pull request comment, and 2 for the Otari region retry.
- We reviewed the 7 NET-04 failures in the survey by hand (`docs/NET04_REVIEW.md`). Six of them list `website_*` tools without the toolbox agents that the runtime has required since upstream commit 892bcb8; the seventh references agents that are not defined. All 7 are real load failures for a caller using the current reference runtime, and re-running the survey after the sync to 8276d9c changed no score.

## Challenges we ran into
- **Browsers hide the cause.** In a browser, "blocked by CORS" and "host unreachable" look identical. The page reports what a caller would experience, and the CLI tells the two cases apart. For example, on 6 Dec the challenge widget scored 0/100 in the browser because nothing can be read, and 80/100 from the CLI, which shows the two CORS failures.
- **Staying faithful to the spec.** Writing our own validator would drift from the spec, so we reuse the runtime's parser and validator, and we clearly label heuristic checks (e.g. `NET-12`) as heuristics.
- **Safe agent tools.** The agent can trigger network requests to other sites. We made `check_site` a confirmed action and kept the peer policy closed.

## Accomplishments that we're proud of
- It found real, current problems on listed sites, including the reference site most entrants look at first.
- The checker needs no key and no LLM, so anyone can use it in seconds. The agent adds explanations on top; it is not a requirement.
- AgentLint is itself a conformant, callable agentic website.

## What we learned
Most interoperability bugs are not in agent logic. They are in hosting: headers, file names, and what gets published. Checking from a second origin is the only way to see what a caller sees.

## What's next
- Optional live checks of a target's MCP servers and action bridge calls, with consent.
- A history of board snapshots, so the board can show when a listed site was fixed or regressed, not only the change since the previous snapshot.
- Short fix notes for publishers of the most common findings (NET-12, NET-10, and the missing toolbox agents behind NET-04).
- Tracking Profile 0.3 as the spec evolves.

## Built with
JavaScript, Node.js, HTML, CSS, HOCON, Open Agentic Web reference runtime (cognizant-ai-labs/agentic-web 8276d9c), agentify-website skill, GitHub Pages, GitHub Actions, Otari / OpenAI-compatible BYOK routers

## Links
- Live site (open agentic website): https://whhhh1500.github.io/agentlint-demo/
- Network URL: https://whhhh1500.github.io/agentlint-demo/agentlint
- Agent manifest: https://whhhh1500.github.io/agentlint-demo/agent-manifest.json
- Source code: https://github.com/whhhh1500/agentlint-demo (Apache-2.0; includes the checker, CLI, GitHub Action, tests and scripts)
- Demo video (YouTube, public): TODO, needs the entrant's own narration (see below)

## Form fields still to fill
- **Video:** under 2:00, narrated by the entrant (no AI voice). The draft `docs/demo/agentlint_demo.mp4` (1:47) uses a scratch TTS voice for timing only. Record `docs/demo/DEMO_SCRIPT.md` as `seg01.wav`…`seg08.wav` and re-render with `NARRATION_DIR=<folder> python3 docs/demo/make_video.py`.
- **Screenshot:** `docs/demo/shots/check_broken.png` or `docs/screenshot-full.png`.
- **Otari:** account errorr0819@gmail.com (GitHub sign-in whhhh1500), hackathon voucher redeemed. Feedback: hosted Otari keys are region-bound, so an EU key sent to the documented base URL https://api.otari.ai/api/v1 gets HTTP 421 "This API key belongs to eu.api.otari.ai"; the docs and settings panel only mention the global URL, so in a browser this looks like a broken router. AgentLint now follows the 421 hint and retries once on the key's regional host (runtime/llm.js regionalBaseUrl), and a real-key tool-calling run with alibaba/qwen-3.5-35b-a3b passed. Suggestion: name the regional base URL on the key-creation screen, or have api.otari.ai proxy to the right region.
