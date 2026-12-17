#!/usr/bin/env bash
# run.sh [REPS] — does Claude Code load the right skill for each request in queries.json?
# Each request runs REPS times (default 3) in a fresh folder holding only the skills
# (.claude/skills), with no AGENTS.md, so the descriptions alone decide. A run counts as a trigger
# when the stream shows a Skill tool call naming an asap skill.
# Caveat: Claude Code only (other agents do not expose skill loading in their output), Haiku by
# default (CLAUDE_MODEL to change), and a request answered without loading any skill is a miss even
# when the answer was right.
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd); repo=$(cd "$here/../.." && pwd); reps=${1:-3}
work=$(mktemp -d); trap 'rm -rf "$work"' EXIT
mkdir -p "$work/.claude/skills"; for s in "$repo"/skills/*/; do cp -R "$s" "$work/.claude/skills/"; done
ok=0 total=0
while IFS=$'\t' read -r expect query; do
  hits=""
  for _ in $(seq "$reps"); do
    got=$(cd "$work" && timeout 180 claude -p --model "${CLAUDE_MODEL:-haiku}" --output-format stream-json --verbose \
      --max-turns 2 "$query" </dev/null 2>/dev/null | grep -o '"name":"Skill","input":{"skill":"[a-z:-]*' | head -1 | sed 's/.*"skill":"//; s/.*://')
    hits="$hits ${got:-none}"; total=$((total+1))
    # An unrelated request passes when no asap skill loads (a user's own skill may load instead).
    if [ "$expect" = none ]; then case ${got:-none} in asap|asap-*) ;; *) ok=$((ok+1)) ;; esac
    elif [ "${got:-none}" = "$expect" ]; then ok=$((ok+1)); fi
  done
  printf '%-20s |%s | %s\n' "$expect" "$hits" "$query"
done < <(node -e 'for (const q of require(process.argv[1])) console.log(`${q.expect ?? "none"}\t${q.query}`)' "$here/queries.json")
echo "correct: $ok / $total"
