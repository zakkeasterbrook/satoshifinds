# Vercel preview builds

This project uses an Ignored Build Step (`ignoreCommand` in `vercel.json`, which runs `scripts/vercel-ignore-build.sh`) so Vercel does not spend build minutes on previews we are not going to review.

Vercel treats the script’s exit code as:

- **Exit 0** — skip the build
- **Exit 1** — run the build

If the script hits an error (bad git SHA, GitHub API timeout, unexpected response), it exits 1 so a real deploy is never blocked in silence.

## When a build runs

- **Production** (`VERCEL_ENV=production`, the `main` branch): always builds.
- **Preview**: builds only when the branch has an **open, non-draft** pull request. The script checks this with the public GitHub API (this repo is public) and does not use a token:

  `https://api.github.com/repos/zakkeasterbrook/satoshifinds/pulls?state=open&head=zakkeasterbrook:$VERCEL_GIT_COMMIT_REF`

- **Docs-only previews are skipped** even when a ready PR is open, if the diff versus `VERCEL_GIT_PREVIOUS_SHA` touches only:
  - `docs/**`
  - markdown (`.md` / `.mdx`) outside `content/`
  - `.github/**`
  - `scripts/monitor*`

  If the previous SHA is missing or not in the clone (common on a shallow checkout), the script does not apply this skip and continues to the PR check.

## How to force a preview build

Do one of the following:

1. **Mark the pull request ready for review** (not a draft). Pushing after that will build.
2. Put **`[preview]`** in the commit message (any casing). That forces a preview build even when the PR is a draft, there is no PR yet, or the diff is docs-only.

There is also an optional `PREVIEW_BRANCH_ALLOWLIST` environment variable (comma-separated branch names) for a no-token fallback. It is unused by default. Do not add a GitHub token to Vercel to make the PR check work.

## If this repo were private

An unauthenticated pulls request would fail, and the script would default to **build**. The safer no-token fallback, if we ever need it, is: skip preview builds unless the commit message contains `[preview]` or the branch is on `PREVIEW_BRANCH_ALLOWLIST`. Document that change here if it is ever wired up. Do not add tokens.

## Checking why a build was skipped

Open the Deployment on Vercel and read the Ignored Build Step log. Lines are prefixed with `vercel-ignore-build: BUILD:` or `vercel-ignore-build: SKIP:` and a reason.
