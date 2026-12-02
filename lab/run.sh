#!/usr/bin/env bash
# Usage: lab/run.sh <test-slug> [output-dir]
# Runs lab/tests/<slug>/test.sh inside the current machine (a CI container) with the harness loaded.
set -uo pipefail

slug="${1:?usage: lab/run.sh <test-slug> [output-dir]}"
root="$(cd "$(dirname "$0")" && pwd)"
test_file="$root/tests/$slug/test.sh"
[ -f "$test_file" ] || { echo "no test at $test_file" >&2; exit 2; }

export FN_OUT="${2:-$root/../lab-out/$slug}"
# shellcheck disable=SC1091
. "$root/lib/harness.sh"
# shellcheck disable=SC1090
. "$test_file"
_finish
