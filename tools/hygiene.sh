#!/usr/bin/env bash
set -euo pipefail

# Scans tracked and untracked (non-ignored) files for public-repo hygiene violations.
# Prints file:line and rule name on findings (never prints the matched secret).

scan_dir() {
  local target_dir="$1"
  local files=()

  if git -C "$target_dir" rev-parse --is-inside-work-tree >/dev/null 2>&1; then
    while IFS= read -r -d '' f; do
      files+=("$target_dir/$f")
    done < <(git -C "$target_dir" ls-files -z --cached --others --exclude-standard)
  else
    while IFS= read -r -d '' f; do
      files+=("$f")
    done < <(find "$target_dir" -path '*/.git' -prune -o -type f -print0)
  fi

  local found=0
  for f in "${files[@]}"; do
    [ -f "$f" ] || continue
    # Skip binary files
    if ! grep -Iq . "$f" 2>/dev/null; then
      continue
    fi

    local rel="${f#"$target_dir"/}"
    local lineno=0
    while IFS= read -r line || [ -n "$line" ]; do
      lineno=$((lineno + 1))

      # Strip allowed placeholders and example domains before checking
      local scrubbed="$line"
      scrubbed="${scrubbed//<your-token>/}"
      scrubbed="${scrubbed//<your-asap-url>/}"
      scrubbed=$(printf '%s' "$scrubbed" | sed -E 's/[A-Za-z0-9._%+-]+@example\.(com|org|net)//g')

      # 1. Email addresses
      if printf '%s' "$scrubbed" | grep -qE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}'; then
        printf '%s:%d: email-address\n' "$rel" "$lineno"
        found=1
      fi

      # 2. IPv4 addresses (except 127.0.0.1 and 0.0.0.0)
      local ips
      ips=$(printf '%s' "$scrubbed" | grep -oE '\b([0-9]{1,3}\.){3}[0-9]{1,3}\b' || true)
      if [ -n "$ips" ]; then
        while IFS= read -r ip; do
          if [ "$ip" != "127.0.0.1" ] && [ "$ip" != "0.0.0.0" ]; then
            local valid_octet=1
            local o1 o2 o3 o4
            IFS='.' read -r o1 o2 o3 o4 <<< "$ip"
            for o in "$o1" "$o2" "$o3" "$o4"; do
              if [ "$o" -gt 255 ] 2>/dev/null; then
                valid_octet=0
              fi
            done
            if [ "$valid_octet" -eq 1 ]; then
              printf '%s:%d: ipv4-address\n' "$rel" "$lineno"
              found=1
              break
            fi
          fi
        done <<< "$ips"
      fi

      # 3. Token-shaped strings
      if printf '%s' "$scrubbed" | grep -qE '(osio_pat_|osn_pat_)[A-Za-z0-9_-]{12,}'; then
        printf '%s:%d: token-osio-pat\n' "$rel" "$lineno"
        found=1
      fi
      if printf '%s' "$scrubbed" | grep -qE '\bsk-[A-Za-z0-9_-]{16,}'; then
        printf '%s:%d: token-sk\n' "$rel" "$lineno"
        found=1
      fi
      if printf '%s' "$scrubbed" | grep -qE '\bghp_[A-Za-z0-9]{20,}'; then
        printf '%s:%d: token-ghp\n' "$rel" "$lineno"
        found=1
      fi
      if printf '%s' "$scrubbed" | grep -qE '\bgithub_pat_[A-Za-z0-9_]{20,}'; then
        printf '%s:%d: token-github-pat\n' "$rel" "$lineno"
        found=1
      fi
      if printf '%s' "$scrubbed" | grep -qE '\b(AKIA|ASIA)[0-9A-Z]{16}\b'; then
        printf '%s:%d: token-aws-key\n' "$rel" "$lineno"
        found=1
      fi

      # 4. Absolute home or mount paths
      if printf '%s' "$scrubbed" | grep -qE '(/home/|/Users/|/mnt/)[A-Za-z0-9._-]+'; then
        printf '%s:%d: absolute-local-path\n' "$rel" "$lineno"
        found=1
      fi
      if printf '%s' "$scrubbed" | grep -qE 'C:\\\\?Users\\\\?[A-Za-z0-9._-]+'; then
        printf '%s:%d: absolute-windows-path\n' "$rel" "$lineno"
        found=1
      fi
    done < "$f"
  done

  return "$found"
}

run_self_test() {
  local tmp
  tmp=$(mktemp -d)
  trap 'rm -rf "$tmp"' RETURN

  # Good file with allowed patterns
  cat > "$tmp/good.txt" <<'EOF'
Contact ada@example.com for help.
Localhost is 127.0.0.1 or 0.0.0.0.
Use <your-token> or osio_pat_... as a placeholder.
EOF
  if ! scan_dir "$tmp" >/dev/null; then
    echo "hygiene.sh --self-test: expected good.txt to pass" >&2
    return 1
  fi

  # Bad file constructed dynamically so this script itself stays clean
  {
    printf 'user1%scorp-internal.test\n' "@"
    printf '10.20.%s.40\n' "30"
    printf 'osio_pat_%s\n' "1234567890abcdef"
    printf 'ghp_%s\n' "abcdefghijklmnopqrstuvwx"
    printf 'AKIA%s\n' "IOSFODNN7EXAMPLE"
    printf '/%s/alice/work\n' "home"
    printf '/%s/bob/project\n' "Users"
    printf 'C:\\\\%s\\\\alice\n' "Users"
  } > "$tmp/bad.txt"

  local out
  if out=$(scan_dir "$tmp"); then
    echo "hygiene.sh --self-test: expected bad.txt to fail" >&2
    return 1
  fi

  for rule in email-address ipv4-address token-osio-pat token-ghp token-aws-key absolute-local-path absolute-windows-path; do
    if ! printf '%s\n' "$out" | grep -q "$rule"; then
      echo "hygiene.sh --self-test: missing expected rule $rule" >&2
      return 1
    fi
  done

  echo "hygiene.sh --self-test: PASS"
}

if [ "${1:-}" = "--self-test" ]; then
  run_self_test
else
  scan_dir "$(pwd)"
fi
