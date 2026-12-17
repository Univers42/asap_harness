#!/usr/bin/env bash
# parity.sh <file.omd>... — how well the lint predicts the real codec, over any corpus of pages.
# Counts only lint codes about what the codec does; design rules (alt text, h1, code language,
# link text, colour, title) are left out because the codec accepts those pages.
# Prints the 2x2 table: lint says clean / has a codec finding  x  codec says PASS / not PASS.
# The cell that matters is "lint clean, codec not PASS": a trap the lint does not know.
# Needs OSIONOS_APP (see run.sh).
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd); repo=$(cd "$here/../.." && pwd)
design='body-h1|heading-skip|image-no-alt|code-no-lang|vague-link|inline-color|meta-no-title|meta-unknown|callout-kind|image-source'
cc=0 cn=0 fc=0 fn=0; misses=()
for f in "$@"; do
  hits=$(node "$repo/skills/asap-omd-authoring/scripts/omd-lint.mjs" "$f" | grep -E '^[^ ].*: (error|warn) ' | grep -Evc ": (error|warn) ($design):")
  v=$(bash "$here/run.sh" "$f" 2>&1 | grep -o 'VERDICT: [A-Z]*' | awk '{print $2}')
  if [ "$hits" = 0 ]; then
    if [ "$v" = PASS ]; then cc=$((cc+1)); else cn=$((cn+1)); misses+=("$f ($v)"); fi
  else
    if [ "$v" = PASS ]; then fc=$((fc+1)); else fn=$((fn+1)); fi
  fi
done
printf '%-28s %12s %12s\n' "" "codec PASS" "codec not"
printf '%-28s %12s %12s\n' "lint clean (codec rules)" "$cc" "$cn"
printf '%-28s %12s %12s\n' "lint has a finding" "$fc" "$fn"
for m in "${misses[@]}"; do echo "lint missed: $m"; done
