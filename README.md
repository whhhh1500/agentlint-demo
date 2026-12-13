# AgentLint — can other agents actually call your agentic website?

AgentLint is an **open agentic website** that checks other open agentic websites against the
[Minimum Viable Specification for a Worldwide Agentic Web](https://github.com/cognizant-ai-labs/agentic-web/blob/main/docs/worldwide_agentic_web_mvp_spec.md)
(Profile 0.2), and an in-browser agent network that explains every failure with the spec
text behind it and the exact fix.

**Live:** https://whhhh1500.github.io/agentlint-demo/ (network URL: `https://whhhh1500.github.io/agentlint-demo/agentlint`)

**Why:** an agentic website is only useful if *other* sites' browsers can load it. Most
failures are invisible from your own origin: a missing `Access-Control-Allow-Origin`
header, a `front_man` that does not match, an `include` left in the HOCON, a key pasted
into the manifest. AgentLint loads a network exactly as a calling browser does and tells
you. (On 6 Dec 2026, even the challenge's own listed widget could not be read
cross-origin because it sent no CORS header; AgentLint caught that in one click. It has since been fixed.)

## What it does

- **Checker (no key, no LLM):** 28 checks with ids (`URL-01`, `MAN-01…08`, `NET-01…14`,
  `LNK-01/02`, `SEC-01`, `BRG-01`, `DSC-01`), each tied to a spec section and graded
  MUST / SHOULD / MAY. MUST failures mean "fails Stage One conformance". It reuses the
  reference runtime's own HOCON parser and network validator, so a pass here means the
  runtime will accept the network.
- **Runs in your browser** from your origin: a real cross-origin test of CORS. Only public
  `GET` requests with `credentials: "omit"`; the page lists every origin it contacted.
- **Report outputs:** Markdown (paste into an issue or PR), JSON, and an SVG badge.
- **Directory** of known agentic websites, each checkable in one click.
- **Ask AgentLint:** a two-agent network (`agentlint_assistant` front agent +
  `spec_expert` specialist) running in the browser on the visitor's own LLM key (BYOK).
  Site actions exposed as tools: `get_report`, `explain_check`, `search_spec`,
  `list_directory` (read) and `check_site` (contacts another origin, so the browser asks
  the visitor to approve the destination first; a declined check sends nothing).
- **CLI for CI:** the same checker in Node, reading exact CORS headers:

  ```sh
  node cli/agentlint.mjs https://your.site/agents/your_network            # text
  node cli/agentlint.mjs https://your.site/ --markdown                     # first network
  node cli/agentlint.mjs https://your.site/agents/x --json --strict        # exit 1 on MUST fail (or any warning)
  ```

- **AgentLint is itself conformant** and callable: `agent-manifest.json`,
  `agentlint.network.json`, `links.json`, `.well-known/nsdeploy*.json`, `bridge/`.

## GitHub Action

`action.yml` runs the same checker in CI: the job fails on any MUST failure (or any warning with `strict: "true"`), the Markdown report goes to the job summary, and the JSON report path is the `report` output. On `pull_request` runs it also posts the report as a pull request comment and updates that same comment on later pushes (`comment: "false"` turns this off; the workflow needs `pull-requests: write`). A comment problem is reported as a warning and never changes the check result. The action lives at the root of the public repository [whhhh1500/agentlint-demo](https://github.com/whhhh1500/agentlint-demo), so a workflow uses it as `uses: whhhh1500/agentlint-demo@main`. Copy [docs/ci-example.yml](docs/ci-example.yml) to `.github/workflows/agentlint.yml` and set `url`. A weekly schedule catches hosting regressions such as a lost CORS header.

## Survey of the listed sites

[docs/SURVEY.md](docs/SURVEY.md): every network in the challenge's `agentic_websites.md` (120 on 13 Dec 2026, up from 83 on 6 Dec), checked with the CLI. 12 fail a MUST check; 32 are fully clean. Rerun: `python3 scripts/survey.py`.

## Conformance board

The live site shows the survey as a **conformance board** (`#board`): totals, the change since the previous snapshot, the most common findings, and a filterable, searchable table. Each row has a **Check now** button that runs a live check of that site from the visitor's browser. Loading the board reads only `docs/survey/board.json` on this site and contacts no listed site. `scripts/survey.py` rewrites the snapshot. The demo repository re-runs the survey once a day (`.github/workflows/refresh-board.yml`) and commits the new snapshot. [docs/NET04_REVIEW.md](docs/NET04_REVIEW.md) explains the 7 NET-04 failures.

## Run it locally

Node.js 22+. No dependencies.

```sh
node scripts/serve_site.mjs . --port 8090      # http://127.0.0.1:8090/
npm test                                       # 41 tests: checker + site actions + dialog + agents (scripted model) + board + PR comment
sh scripts/smoke.sh                            # serves site + 2 demo peers on 3 origins and lints them
```

Try the cross-origin demo in the browser: run the smoke servers (or
`node scripts/serve_site.mjs fixtures/good_peer --port 8091` and `... fixtures/broken_peer --port 8092`),
open http://127.0.0.1:8090/ and check `http://localhost:8091/harbor_library` and
`http://localhost:8092/broken_bakery`.

To chat, open **⚙ AI model settings** in "Ask AgentLint" and enter a key for an
OpenAI-compatible router that allows browser calls (hosted Otari
`https://api.otari.ai/api/v1` with `alibaba/qwen-3.5-35b-a3b` is the default; OpenAI or
OpenRouter also work). The key stays in this browser and is sent only to that router.

## Layout

```text
index.html, styles.css, app.js     page + checker UI (App.page is shared by the UI and the agent tools)
lint/core.mjs                      the checker (browser + Node)
lint/board.mjs, board.js           conformance board data helpers and page rendering
lint/rules.mjs                     check catalog: level, spec section, fix
lint/report.mjs                    Markdown / text / badge / compact (agent) output
cli/agentlint.mjs                  CLI
site-actions.js, site.js           website_* tools and the confirmation dialog
agentlint.hocon                    source of agentlint.network.json (built with the agentify-website skill)
agent-manifest.json, links.json    published agent artifacts; agent-mcp.json, .well-known/, bridge/ are generated
spec/spec-sections.json            MVP spec split into sections (scripts/build_spec_index.mjs)
directory.json                     known agentic websites
fixtures/good_peer, broken_peer    demo peer sites (the broken one's key is fake)
runtime/                           reference browser runtime (Apache-2.0) from cognizant-ai-labs/agentic-web 8276d9c (12 Dec 2026), plus the Otari 421 region retry in llm.js
tests/                             node --test suites
_headers                           CORS headers for Netlify / Cloudflare Pages (GitHub Pages sends them already)
```

Rebuild the network after editing `agentlint.hocon` or the manifest (needs a checkout of
cognizant-ai-labs/agentic-web next to this folder):

```sh
node ../skills/agentify-website/scripts/build_network.mjs agentlint.hocon --manifest agent-manifest.json
```

## Hosting

Any static host over HTTPS. Public agent files must send `Access-Control-Allow-Origin: *`
(`_headers` covers Netlify / Cloudflare Pages; GitHub Pages does it by default). After
deploying, AgentLint can check itself from another origin with the CLI.

## Limits

- From a browser, "blocked by CORS" and "host unreachable" look the same; the CLI tells them apart.
- `NET-12` (peer rule) is a heuristic on the front agent's instructions.
- The checker covers the published artifacts and runtime validation. It does not run the
  target's agents or call its MCP servers.

## License

Apache-2.0. `runtime/` and `scripts/serve_site.mjs` come from
[cognizant-ai-labs/agentic-web](https://github.com/cognizant-ai-labs/agentic-web) (Apache-2.0).
