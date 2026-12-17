#!/usr/bin/env bash
# Waza program grader: page.omd exists and the harness lint reports no finding.
set -uo pipefail
repo=$(cd "$(dirname "$0")/../../.." && pwd); page="${WAZA_WORKSPACE_DIR:?}/page.omd"
[ -f "$page" ] || { echo "page.omd was not written" >&2; exit 1; }
out=$(node "$repo/skills/asap-omd-authoring/scripts/omd-lint.mjs" "$page"); rc=$?
echo "$out" | tail -1; [ $rc -eq 0 ] || { echo "$out" | grep -E '^\S+:[0-9]+:' | sed 's#.*/page.omd#page.omd#' | head -8 >&2; exit 1; }
