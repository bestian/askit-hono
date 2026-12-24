#!/usr/bin/env bash
# Proves LAWS.bend and makes packages/cf-ai-gateway/src/citationGate.mjs from gate.bend.
# Only a change to gate.bend or LAWS.bend needs this. It needs Bend 2 (https://bend-lang.com).
set -euo pipefail
cd "$(dirname "$0")"
bend=$(command -v bend || echo "$HOME/.bend/bin/bend")
export BEND_NO_TELEMETRY=1
work=$(mktemp -d "${TMPDIR:-/tmp}/citations.XXXXXX"); trap 'rm -rf "${work:?}"' EXIT

for law in $(awk '/^law / {sub(/:$/, "", $2); print $2}' LAWS.bend); do
  grep -q "^def L\.$law(" PROOF.bend || { echo "$law has no proof"; exit 1; }
done
"$bend" PROOF.bend --verdict > "$work/proof" 2>&1 || true
grep -q "ALL PROOFS CHECK" "$work/proof" || { head -40 "$work/proof"; exit 1; }

"$bend" gate.bend -o "$work/gate.mjs"
{ echo "// Made by proofs/citations/build.sh from gate.bend. Do not edit."; cat "$work/gate.mjs"; } > ../../packages/cf-ai-gateway/src/citationGate.mjs
echo "$(grep -c '^law ' LAWS.bend) laws proved"
