#!/bin/sh
# Copy the site and its source (CLI, tests, Action, scripts) into a folder ready for GitHub Pages.
# Usage: sh scripts/build_pages.sh <out_dir>
set -eu
OUT="${1:?usage: build_pages.sh <out_dir>}"
cd "$(dirname "$0")/.."
mkdir -p "$OUT"
# keep .github: the demo repo's scheduled board refresh workflow lives there
find "$OUT" -mindepth 1 -maxdepth 1 ! -name .git ! -name .github -exec rm -rf {} +
for p in index.html app.js board.js site.js site-actions.js styles.css favicon.svg \
         agent-manifest.json agent-mcp.json agentlint.hocon agentlint.network.json \
         links.json directory.json _headers LICENSE README.md \
         .well-known bridge cli docs fixtures lint runtime spec \
         action.yml package.json scripts tests; do
  cp -R "$p" "$OUT/"
done
touch "$OUT/.nojekyll"   # serve .well-known/ and _headers as-is
# refuse to publish anything that looks like a key
# (fixtures/broken_peer carries a deliberate fake key containing "FAKE" for the SEC-01 check)
if grep -rIhoE '(sk-[A-Za-z0-9_-]{20,}|AIza[0-9A-Za-z_-]{30,}|gh[pousr]_[A-Za-z0-9]{30,}|otk_v1_[A-Za-z0-9_]{20,})' "$OUT" | grep -v FAKE; then
  echo "possible secret found, aborting" >&2; exit 1
fi
echo "pages site written to $OUT"
