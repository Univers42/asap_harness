#!/usr/bin/env bash
# run.sh <file.omd>... — check page files with the REAL osionos codec, read-only.
#   OSIONOS_APP=<path to an osionos app checkout>  required; nothing is written into it.
#   Needs Node 22.6 or later (TypeScript type stripping). The codec's only npm dependency, zod, is
#   stubbed (zod-stub/) when the checkout has no node_modules; a file read never reaches it.
# Exit: 0 PASS, 1 FAIL (front matter error or unstable round trip), 2 WARN (lossy render), 64 usage.
# Caveat: the verdict is only as current as the checkout's codec and markdown-engine pin; a newer
# app may read the same file differently. The osionos repository has no licence, so this harness
# runs the user's own checkout and never copies its code.
set -uo pipefail
here=$(cd "$(dirname "$0")" && pwd)
: "${OSIONOS_APP:?set OSIONOS_APP to an osionos app checkout}"
[ $# -ge 1 ] || { echo "usage: OSIONOS_APP=… run.sh <file.omd>..." >&2; exit 64; }
worst=0
for f in "$@"; do
  abs=$(cd "$(dirname "$f")" && pwd)/$(basename "$f")
  OSIONOS_APP="$OSIONOS_APP" FALLBACK_NODE_MODULES="$here/zod-stub/node_modules" timeout "${T:-120}" \
    node --no-warnings --experimental-strip-types \
      --experimental-loader "$OSIONOS_APP/tests/canvas/ts-extension-loader.mjs" \
      --experimental-loader "$here/fallback-loader.mjs" "$here/check.mjs" "$abs"
  rc=$?; [ $rc -gt $worst ] && worst=$rc
done
exit $worst
