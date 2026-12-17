#!/usr/bin/env bash
# score.sh OUTDIR [COND...] — score every OUTDIR/<cond>/<run>/page.omd.
# Always: the lint (omd-lint.mjs). With OSIONOS_APP=<osionos checkout>: also the real codec
# (evals/codec/check.mjs), whose verdict is the one that counts.
# Output, one line per run: cond run lint-findings codec-verdict stable renders-same
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd); repo=$(cd "$here/../.." && pwd); out=$1; shift
conds=${*:-$(ls "$out" | grep -v index.txt)}
for c in $conds; do
  for f in "$out/$c"/*/page.omd; do
    [ -f "$f" ] || continue
    run=$(basename "$(dirname "$f")")
    n=$(node "$repo/skills/asap-omd-authoring/scripts/omd-lint.mjs" "$f" | grep -c '^  fix:')
    v=-; st=-; rs=-
    if [ -n "${OSIONOS_APP:-}" ]; then
      res=$(bash "$repo/evals/codec/run.sh" "$f" 2>&1)
      v=$(grep -o 'VERDICT: [A-Z]*' <<<"$res" | awk '{print $2}')
      st=$(grep -o 'blocks stable [a-z]*' <<<"$res" | awk '{print $3}')
      rs=$(grep -o 'renders the same after a save [a-z]*' <<<"$res" | awk '{print $NF}')
    fi
    printf '%-3s %-22s lint=%-3s codec=%-5s stable=%-5s renders-same=%s\n' "$c" "$run" "$n" "${v:-ERR}" "$st" "$rs"
  done
done
