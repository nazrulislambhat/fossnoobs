#!/usr/bin/env bash
# Sends rendered media to Cloudflare R2 without putting it in main's history.
#   scripts/media-push.sh <slug> [<slug> …]      (use "sections" for public/images/sections)
#   scripts/media-push.sh --all                  (every folder under public/images)
#
# It commits public/images/<slug>/ to the "media-inbox" branch. The "Upload media to R2"
# workflow uploads those files to R2, records them in data/media-manifest.json on main
# (which rebuilds the site) and then empties media-inbox again, so the files don't stay in git.
# Files appear at https://fossnoobs.com/images/<slug>/… once that workflow has finished (1–3 min).
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"

if [ "${1:-}" = "--all" ]; then
  set -- $(ls public/images)
fi
[ $# -ge 1 ] || { echo "usage: scripts/media-push.sh <slug> [<slug> …] | --all" >&2; exit 1; }
for s in "$@"; do
  [ -d "public/images/$s" ] || { echo "media-push: public/images/$s doesn't exist" >&2; exit 1; }
done

export GIT_AUTHOR_NAME="Nazrul Islam" GIT_AUTHOR_EMAIL="nazrulislambhat@users.noreply.github.com"
export GIT_COMMITTER_NAME="$GIT_AUTHOR_NAME" GIT_COMMITTER_EMAIL="$GIT_AUTHOR_EMAIL"

for attempt in 1 2 3 4 5; do
  index=$(mktemp -u)
  parent=""
  if git fetch -q origin media-inbox 2>/dev/null; then
    parent=$(git rev-parse FETCH_HEAD)
    GIT_INDEX_FILE="$index" git read-tree "$parent"   # keep files not uploaded yet
  else
    GIT_INDEX_FILE="$index" git read-tree --empty
  fi
  for s in "$@"; do
    GIT_INDEX_FILE="$index" git add -f "public/images/$s"
  done
  # A push only runs workflows that are in the pushed commit, so the inbox carries its own copy.
  blob=$(git rev-parse origin/main:.github/workflows/media.yml 2>/dev/null || git hash-object -w .github/workflows/media.yml)
  GIT_INDEX_FILE="$index" git update-index --add --cacheinfo 100644 "$blob" .github/workflows/media.yml
  tree=$(GIT_INDEX_FILE="$index" git write-tree)
  rm -f "$index"
  commit=$(git commit-tree "$tree" ${parent:+-p "$parent"} -m "media: $*")
  if git push -q origin "$commit:refs/heads/media-inbox"; then
    echo "media-push: sent $* to media-inbox ($commit). The R2 upload runs in GitHub Actions."
    exit 0
  fi
  echo "media-push: media-inbox moved, retrying ($attempt)…" >&2
  sleep $((attempt * 5))
done
echo "media-push: could not push to media-inbox" >&2
exit 1
