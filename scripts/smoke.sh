#!/bin/sh
# Smoke test: serve the site and both demo fixtures on separate origins, then lint them
# with the CLI. Exit code is non-zero if AgentLint's own site does not conform.
set -e
cd "$(dirname "$0")/.."
node scripts/serve_site.mjs . --port 8090 >/dev/null 2>&1 & S1=$!
node scripts/serve_site.mjs fixtures/good_peer --port 8091 >/dev/null 2>&1 & S2=$!
node scripts/serve_site.mjs fixtures/broken_peer --port 8092 >/dev/null 2>&1 & S3=$!
trap 'kill $S1 $S2 $S3 2>/dev/null' EXIT
sleep 1
node cli/agentlint.mjs http://127.0.0.1:8090/agentlint --origin http://localhost:9999 | head -2
node cli/agentlint.mjs http://127.0.0.1:8091/harbor_library | head -2
node cli/agentlint.mjs http://127.0.0.1:8092/broken_bakery | head -2 || true
node cli/agentlint.mjs http://127.0.0.1:8090/agentlint --strict >/dev/null && echo "SMOKE OK: AgentLint conforms with no warnings"
