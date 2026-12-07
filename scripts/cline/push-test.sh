#!/usr/bin/env bash
# Runtime test of the pre-push hard stop (docs/kb/plan-agent-harness.md, "Rows 3 and 11: Cline guard
# plugin", step 9): pushes to a throwaway bare remote with the guard's canary fresh, missing, stale
# and unreadable, and checks the hook refuses only when CLINE_ACTIVE is set and the canary is not
# fresh. Pushes with its own HOME, so the real ~/.cline/orcpub-guard/alive is never read or touched.
#   bash scripts/cline/push-test.sh [pre-push file]   (default: this checkout's .githooks/pre-push)
# Run it in a Cline terminal (CLINE_ACTIVE set: refusals expected) and in any other shell (unset:
# every push passes). Prints one line per case and a summary; exits 1 on any failed case.
set -uo pipefail
top="$(cd "$(dirname "$0")/../.." && pwd)"
hook="${1:-$top/.githooks/pre-push}"
tmp="$(mktemp -d /tmp/push-test.XXXXXX)"
trap 'rm -rf "$tmp"' EXIT
mkdir -p "$tmp/hooks" "$tmp/home/.cline/orcpub-guard"
cp "$hook" "$tmp/hooks/pre-push"
cp "$top/.githooks/agent-trailers" "$tmp/hooks/agent-trailers"
chmod +x "$tmp/hooks/pre-push" "$tmp/hooks/agent-trailers"
git init -q --bare "$tmp/remote.git"
git init -q -b fix/push-test "$tmp/work"
cd "$tmp/work" || exit 1
git config user.name push-test; git config user.email push-test@example.com
git config commit.gpgsign false; git config core.hooksPath "$tmp/hooks"
git remote add testremote "$tmp/remote.git"
alive="$tmp/home/.cline/orcpub-guard/alive"
if [ -n "${CLINE_ACTIVE+x}" ]; then active=set; else active=unset; fi
pass=0; fail=0

# try name canary-state want: sets the canary (fresh|missing|stale|stale0|future|9min|garbage; stale0
# is stale with a leading zero, which bash arithmetic would read as octal; future is an hour ahead,
# which a bare age check reads as fresh), commits, pushes
# with HOME=$tmp/home, and checks the push passed (want=pass) or was refused with the hard stop's
# message (want=refuse). Prints one line; counts into pass/fail.
try() {
  local name="$1" state="$2" want="$3" now; now="$(date +%s)"
  case "$state" in
    fresh) printf '%s testhash commands-auto-approve-off\n' "$now" > "$alive" ;;
    9min) printf '%s testhash commands-auto-approve-off\n' "$((now - 540))" > "$alive" ;;
    stale) printf '%s testhash commands-auto-approve-off\n' "$((now - 660))" > "$alive" ;;
    stale0) printf '0%s testhash commands-auto-approve-off\n' "$((now - 660))" > "$alive" ;;
    future) printf '%s testhash commands-auto-approve-off\n' "$((now + 3600))" > "$alive" ;;
    garbage) printf 'not-a-time testhash\n' > "$alive" ;;
    missing) rm -f "$alive" ;;
  esac
  printf '%s\n' "$name" > "f-$name.txt"; git add "f-$name.txt"; git commit -qm "$name"
  local out rc got
  out="$(HOME="$tmp/home" git push -q testremote HEAD:fix/push-test 2>&1)"; rc=$?
  if [ "$rc" -eq 0 ]; then got=pass
  elif printf '%s' "$out" | grep -qF "Cline's guard is not running; tell the owner"; then got=refuse
  else got="error rc=$rc: $(printf '%s' "$out" | head -3 | tr '\n' ' ')"; fi
  if [ "$got" = "$want" ]; then pass=$((pass + 1)); echo "ok   $name: $got"
  else fail=$((fail + 1)); echo "FAIL $name: want $want, got $got"; fi
}

# With CLINE_ACTIVE set only a fresh canary passes; unset, every push passes.
if [ "$active" = set ]; then w=refuse; else w=pass; fi
try fresh fresh pass
try under-10-minutes 9min pass
try missing missing "$w"
try stale stale "$w"
try stale-leading-zero stale0 "$w"
try unreadable garbage "$w"
try future-dated future "$w"
try fresh-again fresh pass
echo "push-test: CLINE_ACTIVE $active; $pass passed, $fail failed"
[ "$fail" -eq 0 ]
