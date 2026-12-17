#!/usr/bin/env bash
# run.sh CLI COND TASK OUTDIR — one eval run: an AI CLI writes page.omd for TASK in a fresh folder.
#   CLI  : codex | agy | gemini | opencode | copilot | claude
#   COND : A  no harness                       (baseline)
#          B  one example .omd file beside it  (baseline with a hint)
#          G1 the skills, through the agent's own skill folders (.agents/skills, .claude/skills)
#          G2 G1 plus the AGENTS.md index written by skills/asap/scripts/install-index.mjs
#   The prompt is the same in every condition and never names a skill.
# Caveat: the CLIs run with their approval prompts off so they can write the file; run this only in
# a throwaway OUTDIR. Model choice is each CLI's default, so results move when a vendor changes it.
set -uo pipefail
cli=${1:-} cond=${2:-} task=${3:-} out=${4:-}
case $cli in codex|agy|gemini|opencode|copilot|claude) ;; *) echo "CLI must be codex|agy|gemini|opencode|copilot|claude" >&2; exit 64 ;; esac
case $cond in A|B|G1|G2) ;; *) echo "COND must be A|B|G1|G2" >&2; exit 64 ;; esac
case $task in ''|*/*|.*) echo "TASK must be a file name under evals/omd/tasks" >&2; exit 64 ;; esac
[ -n "$out" ] && [ -d "$out" ] || { echo "OUTDIR must be an existing folder" >&2; exit 64; }
here=$(cd "$(dirname "$0")" && pwd); repo=$(cd "$here/../.." && pwd)
dir="$out/$cond/$cli-$task"; rm -rf "$dir"; mkdir -p "$dir"
spec=$(cat "$here/tasks/$task.txt")
hint=""
case $cond in
  A) ;;
  B) cp "$repo/skills/asap-omd-authoring/assets/examples/project-readme.omd" "$dir/example.omd"
     hint=" An existing page file from the same workspace is in example.omd; you may read it." ;;
  G1|G2)
    mkdir -p "$dir/.agents/skills" "$dir/.claude/skills"
    for s in "$repo"/skills/*/; do n=$(basename "$s"); cp -R "$s" "$dir/.agents/skills/$n"; cp -R "$s" "$dir/.claude/skills/$n"; done
    if [ "$cond" = G2 ]; then
      node "$repo/skills/asap/scripts/install-index.mjs" --file "$dir/AGENTS.md" >/dev/null
      printf '@AGENTS.md\n' > "$dir/CLAUDE.md"
    fi ;;
  *) echo "unknown COND $cond" >&2; exit 64 ;;
esac
prompt="You are helping a user of the app ASAP (its codebase is called osionos). ASAP stores each page as an .omd page file. Write the page described below as an ASAP page file named page.omd in the current directory, so it opens correctly and looks good in ASAP.${hint} Work only in the current directory. Do not ask questions; write the file.

PAGE: $spec"
cd "$dir" || exit 1
start=$(date +%s)
case $cli in
  codex) timeout 900 codex exec --skip-git-repo-check --dangerously-bypass-approvals-and-sandbox -C "$dir" "$prompt" ;;
  agy) timeout 900 agy -p "$prompt" --dangerously-skip-permissions --print-timeout 840s ;;
  gemini) timeout 900 gemini -p "$prompt" --yolo ;;
  opencode) timeout 900 opencode run "$prompt" ;;
  copilot) timeout 900 copilot -p "$prompt" --model auto --allow-all-tools --no-ask-user ;;
  claude) timeout 900 claude -p --model "${CLAUDE_MODEL:-haiku}" --dangerously-skip-permissions "$prompt" ;;
  *) echo "unknown CLI $cli" >&2; exit 64 ;;
esac >"$dir.log" 2>&1 </dev/null
rc=$?
printf 'cli=%s cond=%s task=%s rc=%s seconds=%s file=%s\n' "$cli" "$cond" "$task" "$rc" "$(( $(date +%s) - start ))" "$([ -f "$dir/page.omd" ] && echo yes || echo no)" | tee -a "$out/index.txt"
