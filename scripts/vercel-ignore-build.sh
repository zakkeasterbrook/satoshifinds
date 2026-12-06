#!/usr/bin/env bash
# Vercel Ignored Build Step for satoshifinds.
# Exit 0 = SKIP the build. Exit 1 = BUILD.
# On any unexpected error, BUILD so we never silently block a real deploy.
#
# Preview builds run only for open, non-draft pull requests (public GitHub API,
# no tokens). Force a preview with [preview] in the commit message, by marking
# the PR ready, or by listing the branch in PREVIEW_BRANCH_ALLOWLIST.
# See docs/VERCEL-BUILDS.md.

set +e
set -u

REPO_OWNER="zakkeasterbrook"
REPO_NAME="satoshifinds"
# Comma-separated branch names that always get a preview build (optional).
# Leave empty; use this if the public pulls API is ever unavailable.
PREVIEW_BRANCH_ALLOWLIST="${PREVIEW_BRANCH_ALLOWLIST:-}"

log() {
  printf '%s\n' "vercel-ignore-build: $*" >&2
}

build() {
  log "BUILD: $*"
  exit 1
}

skip() {
  log "SKIP: $*"
  exit 0
}

# URL-encode a single path segment / query value.
urlencode() {
  if command -v node >/dev/null 2>&1; then
    node -e 'process.stdout.write(encodeURIComponent(process.argv[1] || ""))' -- "$1"
    return
  fi
  # Fallback if node is missing (should not happen on Vercel).
  python3 -c 'import sys,urllib.parse; sys.stdout.write(urllib.parse.quote(sys.argv[1], safe=""))' "$1"
}

# True when a changed path should not trigger a preview build by itself.
is_skippable_path() {
  local f="${1#./}"
  case "$f" in
    docs|docs/*) return 0 ;;
    .github|.github/*) return 0 ;;
    scripts/monitor*) return 0 ;;
  esac
  case "$f" in
    content|content/*) return 1 ;;
    *.md|*.mdx) return 0 ;;
  esac
  return 1
}

commit_message() {
  if [ -n "${VERCEL_GIT_COMMIT_MESSAGE:-}" ]; then
    printf '%s' "$VERCEL_GIT_COMMIT_MESSAGE"
    return
  fi
  git log -1 --pretty=%B 2>/dev/null || true
}

env_name="${VERCEL_ENV:-}"
if [ "$env_name" = "production" ]; then
  build "VERCEL_ENV=production (always build main)"
fi

msg="$(commit_message)"
case "$msg" in
  *'[preview]'*|*'[Preview]'*|*'[PREVIEW]'*)
    build "commit message contains [preview]"
    ;;
esac

branch="${VERCEL_GIT_COMMIT_REF:-}"

# Optional allowlist (also the private-repo fallback path; this repo is public).
if [ -n "$PREVIEW_BRANCH_ALLOWLIST" ] && [ -n "$branch" ]; then
  old_ifs=$IFS
  IFS=','
  # shellcheck disable=SC2086
  set -- $PREVIEW_BRANCH_ALLOWLIST
  IFS=$old_ifs
  for allowed in "$@"; do
    allowed="${allowed#"${allowed%%[![:space:]]*}"}"
    allowed="${allowed%"${allowed##*[![:space:]]}"}"
    if [ -n "$allowed" ] && [ "$allowed" = "$branch" ]; then
      build "branch '${branch}' is on PREVIEW_BRANCH_ALLOWLIST"
    fi
  done
fi

# Docs-only / config-only diff vs the previous deployed commit.
# Missing or unresolvable previous SHA → do not skip for this reason.
prev="${VERCEL_GIT_PREVIOUS_SHA:-}"
curr="${VERCEL_GIT_COMMIT_SHA:-HEAD}"
if [ -n "$prev" ]; then
  if git cat-file -e "${prev}^{commit}" 2>/dev/null && git cat-file -e "${curr}^{commit}" 2>/dev/null; then
    diff_err="$(mktemp)"
    diff_out="$(git diff --name-only "$prev" "$curr" 2>"$diff_err")"
    diff_status=$?
    if [ "$diff_status" -ne 0 ]; then
      err="$(cat "$diff_err" 2>/dev/null || true)"
      rm -f "$diff_err"
      build "git diff failed against previous SHA ${prev}${err:+: $err}"
    fi
    rm -f "$diff_err"
    changed=()
    if [ -n "$diff_out" ]; then
      mapfile -t changed <<< "$diff_out"
    fi
    only_skippable=1
    if [ "${#changed[@]}" -eq 0 ]; then
      skip "no file changes vs previous SHA ${prev}"
    fi
    for path in "${changed[@]}"; do
      if ! is_skippable_path "$path"; then
        only_skippable=0
        break
      fi
    done
    if [ "$only_skippable" -eq 1 ]; then
      skip "diff vs ${prev} touches only docs/**, markdown outside content/, .github/**, or scripts/monitor*"
    fi
  else
    log "previous or current SHA not in this clone; not applying docs-only skip"
  fi
else
  log "VERCEL_GIT_PREVIOUS_SHA unset; not applying docs-only skip"
fi

# Preview: build only when this branch has an open, non-draft PR.
# Public repo: unauthenticated GitHub API. No tokens.
if [ -z "$branch" ]; then
  build "VERCEL_GIT_COMMIT_REF is empty; cannot check for an open PR"
fi

encoded_head="$(urlencode "${REPO_OWNER}:${branch}")"
api_url="https://api.github.com/repos/${REPO_OWNER}/${REPO_NAME}/pulls?state=open&head=${encoded_head}"
tmp_body="$(mktemp)"
tmp_err="$(mktemp)"
http_code="$(
  curl -sS --max-time 10 \
    -o "$tmp_body" \
    -w '%{http_code}' \
    -H "Accept: application/vnd.github+json" \
    -H "User-Agent: satoshifinds-vercel-ignore-build" \
    -H "X-GitHub-Api-Version: 2022-11-28" \
    "$api_url" 2>"$tmp_err"
)"
curl_status=$?
if [ "$curl_status" -ne 0 ]; then
  err="$(cat "$tmp_err" 2>/dev/null || true)"
  rm -f "$tmp_body" "$tmp_err"
  build "GitHub API request failed (curl exit ${curl_status})${err:+: $err}"
fi
if [ "$http_code" != "200" ]; then
  body_head="$(head -c 200 "$tmp_body" 2>/dev/null || true)"
  rm -f "$tmp_body" "$tmp_err"
  build "GitHub API returned HTTP ${http_code}${body_head:+: $body_head}"
fi

# Parse: build if any open PR for this head is not a draft.
pr_decision="$(
  NODE_PR_JSON="$tmp_body" node <<'NODE'
const fs = require("fs");
const file = process.env.NODE_PR_JSON;
let data;
try {
  data = JSON.parse(fs.readFileSync(file, "utf8"));
} catch (err) {
  console.log("error");
  process.exit(0);
}
if (!Array.isArray(data)) {
  console.log("error");
  process.exit(0);
}
if (data.length === 0) {
  console.log("none");
  process.exit(0);
}
const ready = data.filter((pr) => pr && pr.draft !== true);
if (ready.length > 0) {
  const nums = ready.map((pr) => pr.number).filter(Boolean).join(",");
  console.log(`ready:${nums || "unknown"}`);
  process.exit(0);
}
const drafts = data.map((pr) => pr.number).filter(Boolean).join(",");
console.log(`draft:${drafts || "unknown"}`);
NODE
)"
rm -f "$tmp_body" "$tmp_err"

case "$pr_decision" in
  ready:*)
    build "open non-draft PR #${pr_decision#ready:} on branch '${branch}'"
    ;;
  draft:*)
    skip "open PR #${pr_decision#draft:} on branch '${branch}' is a draft; mark it ready or put [preview] in the commit message"
    ;;
  none)
    skip "no open PR for branch '${branch}'; open a ready PR or put [preview] in the commit message"
    ;;
  *)
    build "could not parse GitHub pulls response for branch '${branch}'"
    ;;
esac

build "fell through without a decision"
