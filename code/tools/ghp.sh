#!/bin/bash
# gh for THIS project only: runs as the project's GitHub account; the PC-wide gh account stays as it is. Usage: code/tools/ghp.sh run list
# "ghp.sh git-credential get" is the credential helper set in this repo's .git/config. It never falls back to another account.
ACC=iambrianjohnson68-lgtm; GH="$(command -v gh || echo '/c/Program Files/GitHub CLI/gh.exe')"
T="$(env -u GH_TOKEN -u GITHUB_TOKEN "$GH" auth token --hostname github.com --user "$ACC" 2>/dev/null)"
if [ "$1" = git-credential ]; then
  [ "$2" = get ] || exit 0
  if [ -z "$T" ]; then echo "GitHub account $ACC is not signed in on this PC" >&2; echo quit=1; exit 0; fi
  printf 'username=%s\npassword=%s\n' "$ACC" "$T"; exit 0
fi
[ -n "$T" ] || { echo "GitHub account $ACC is not signed in on this PC" >&2; exit 1; }
GH_TOKEN="$T" exec "$GH" "$@"
