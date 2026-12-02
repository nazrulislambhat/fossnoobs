#!/usr/bin/env bash
# FossNoobs test harness. Sourced by lab/run.sh before a test script.
#
# A test script calls these functions:
#   step  "label" -- cmd args...   must pass; on failure the run stops and the verdict is "broken"
#   try   "label" -- cmd args...   may fail; the failure is recorded and the run continues
#   fix   "label" -- cmd args...   applies a fix after a failed try; if a fix runs and the run
#                                  then finishes, the verdict is "works-with-fix"
#   note  "text"                   free-text observation saved with the results
#   pkg_install name...            installs packages with the distro's package manager
#
# Every command's output, exit code and duration go to $FN_OUT/steps.jsonl and $FN_OUT/log.txt.

set -uo pipefail

FN_OUT="${FN_OUT:?FN_OUT must be set}"
mkdir -p "$FN_OUT"
: >"$FN_OUT/steps.jsonl"
: >"$FN_OUT/log.txt"
: >"$FN_OUT/notes.txt"

FN_FIX_USED=0
FN_FAILED=0
FN_STEP=0

# shellcheck disable=SC1091
. /etc/os-release
export FN_DISTRO="${ID}"
# Arch is rolling; its VERSION_ID is the image build number, which reads like a version.
if [ "$ID" = arch ]; then export FN_VERSION="rolling"; else export FN_VERSION="${VERSION_ID:-rolling}"; fi
export FN_PRETTY="${PRETTY_NAME:-$ID}"
export DEBIAN_FRONTEND=noninteractive

_json_escape() {
  # Reads stdin, prints a JSON string literal. Pure bash + sed so it works before jq is installed.
  local s
  s=$(sed -e 's/\\/\\\\/g' -e 's/"/\\"/g' -e 's/\t/\\t/g' -e 's/\r//g' -e 's/\x1b\[[0-9;]*[A-Za-z]//g' -e 's/[\x00-\x08\x0b\x0c\x0e-\x1f]//g' | sed -e ':a' -e 'N' -e '$!ba' -e 's/\n/\\n/g')
  printf '"%s"' "$s"
}

_now_ms() { date +%s%3N; }

_run() {
  local kind="$1" label="$2"
  shift 2
  [ "${1:-}" = "--" ] && shift
  FN_STEP=$((FN_STEP + 1))
  local cmd="$*"
  local start end code out
  start=$(_now_ms)
  out=$( { "$@"; } 2>&1 )
  code=$?
  end=$(_now_ms)

  {
    printf '\n### [%02d] %s (%s)\n$ %s\n' "$FN_STEP" "$label" "$kind" "$cmd"
    printf '%s\n' "$out"
    printf '→ exit %s in %sms\n' "$code" "$((end - start))"
  } >>"$FN_OUT/log.txt"

  # Keep the last 200 lines of output per step in the JSON; the full text is in log.txt.
  local tail_out
  tail_out=$(printf '%s' "$out" | tail -n 200)
  printf '{"n":%d,"kind":"%s","label":%s,"cmd":%s,"exit":%d,"ms":%d,"output":%s}\n' \
    "$FN_STEP" "$kind" "$(printf '%s' "$label" | _json_escape)" "$(printf '%s' "$cmd" | _json_escape)" \
    "$code" "$((end - start))" "$(printf '%s' "$tail_out" | _json_escape)" >>"$FN_OUT/steps.jsonl"

  printf '[%02d] %-6s %-50s exit %s\n' "$FN_STEP" "$kind" "$label" "$code"
  return "$code"
}

step() {
  _run step "$@" && return 0
  FN_FAILED=1
  _finish
  exit 0
}

try() { _run try "$@" || true; }

fix() {
  if _run fix "$@"; then
    FN_FIX_USED=1
  else
    FN_FAILED=1
    _finish
    exit 0
  fi
}

note() { printf '%s\n' "$*" >>"$FN_OUT/notes.txt"; }

# Runs a command and reports whether it passed, without recording a step.
quiet() { "$@" >/dev/null 2>&1; }

pkg_install() {
  case "$FN_DISTRO" in
    fedora) dnf install -y "$@" ;;
    ubuntu | debian) apt-get install -y --no-install-recommends "$@" ;;
    arch) pacman -S --noconfirm --needed "$@" ;;
    *) echo "unsupported distro: $FN_DISTRO" >&2; return 1 ;;
  esac
}

pkg_refresh() {
  case "$FN_DISTRO" in
    fedora) dnf makecache -q ;;
    ubuntu | debian) apt-get update -q ;;
    arch) pacman -Sy --noconfirm ;;
  esac
}

_finish() {
  local verdict="works"
  [ "$FN_FIX_USED" = 1 ] && verdict="works-with-fix"
  [ "$FN_FAILED" = 1 ] && verdict="broken"
  {
    printf '{"distro":"%s","version":"%s","pretty":%s,"verdict":"%s","date":"%s","steps":[' \
      "$FN_DISTRO" "$FN_VERSION" "$(printf '%s' "$FN_PRETTY" | _json_escape)" "$verdict" "$(date -u +%Y-%m-%dT%H:%M:%SZ)"
    paste -sd, "$FN_OUT/steps.jsonl"
    printf '],"notes":%s}\n' "$(_json_escape <"$FN_OUT/notes.txt")"
  } >"$FN_OUT/result.json"
  printf '\nVerdict on %s: %s\n' "$FN_PRETTY" "$verdict"
}
