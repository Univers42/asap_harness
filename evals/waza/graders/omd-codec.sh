#!/usr/bin/env bash
# Waza program grader: the real osionos codec reads, saves and re-reads page.omd (VERDICT PASS).
# Needs OSIONOS_APP=<osionos app checkout>; without it the grader FAILS (skipped is not passed).
set -uo pipefail
repo=$(cd "$(dirname "$0")/../../.." && pwd); page="${WAZA_WORKSPACE_DIR:?}/page.omd"
[ -n "${OSIONOS_APP:-}" ] || { echo "OSIONOS_APP unset: codec not run" >&2; exit 1; }
[ -f "$page" ] || { echo "page.omd was not written" >&2; exit 1; }
res=$(bash "$repo/evals/codec/run.sh" "$page" 2>&1); v=$(grep -o 'VERDICT: [A-Z]*' <<<"$res")
echo "${v:-no verdict}"; [ "$v" = "VERDICT: PASS" ] || { grep -E 'frontMatterError|renders the same|first differing' <<<"$res" | head -4 >&2; exit 1; }
