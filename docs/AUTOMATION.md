# Scheduled automation (free, no AI)

These jobs keep Satoshi Finds running if every AI tool disappears. They use plain Node (no `npm ci` in the
workflows), GitHub Actions (free for this public repo) and the workflow's own `GITHUB_TOKEN`. Scheduled
workflows only run from the default branch, and GitHub can delay a run by several minutes at busy times.

| Workflow | Schedule (UTC) | Job | Alert |
| --- | --- | --- | --- |
| `site-health.yml` | `7,37 * * * *` (every 30 min) | Fetch /, /blog, /shop, /gifts, /about, /affiliate-disclosure, robots.txt, feed.xml, /sitemap.xml (at least 500 URLs) and 3 random articles. Checks status, HTML sanity and TLS expiry. Retries inside the run and again after 90 s. | Opens/updates issue "Site health alert: satoshifinds.org" (label `site-health`); closes it on recovery. GitHub emails the repo owner. |
| `link-check.yml` | `23 10 * * 1` (Mondays) | Crawls every sitemap page. Broken internal links, eBay links without our campid (`5339268282`), dead outside links. Outside links are time-boxed to 20 min and rotate weekly. | Opens/updates issue "Link and affiliate check: problems found" (label `link-check`); closes it when clean. |
| `x-queue.yml` | `3 11 * * *` (daily) | Builds the report of which `content/x` hooks are eligible today. **Never posts.** | Artifact only. |
| `indexnow.yml` | on each production deploy | Existing: pings IndexNow for changed URLs. | Run log. |

## Run locally

```
npm run monitor:health
npm run monitor:links -- --max-pages 50 --skip-external
npm run queue:x -- --check-live
npm run test:automation   # also part of `npm run check`, so every build runs it
```

## X queue rules (scripts/automation/x-queue.mjs)

A hook is "ready" only when: its status line starts with "ready" (not draft/staged/unmerged); the article exists with
`draft: false` and a date on or before today (America/New_York); the hook is at most 280 weighted characters (URLs count
23) and contains the article URL; it is not in `data/x-queue-ledger.json`; it is not a duplicate; the live URL returns 200;
and `data/x-queue-approvals.json` holds an approved real photo for the slug:

```json
{ "base-set-charizard-price-guide": { "image": "https://.../exact-copy.jpg", "source": "where it came from", "approved": "2026-12-06" } }
```

Posting itself is deliberately not automated here yet. See `automation-plan.md` (item 3) for the Buffer publisher that
ships disabled behind `X_QUEUE_PUBLISH=true` once a Buffer API key exists.

## Alert hygiene

Both alert issues are single, self-updating issues, so a long outage is one issue, not hundreds. To pause an
automation, disable the workflow in the Actions tab; nothing else depends on it.
