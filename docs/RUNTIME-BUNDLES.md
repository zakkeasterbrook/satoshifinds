# Keep the public archive out of page functions

Vercel's production Resources view showed ordinary page functions around 1.15 GB on December 2, 2026. Two shared dependencies caused the public archive to enter page deployment traces:

- Blog metadata checked arbitrary hero paths with filesystem calls under `public/`, even though `scripts/check-blog.mjs` already validates those files before every build.
- The root `opengraph-image.tsx` metadata convention imported the image renderer into the page metadata graph. That renderer legitimately reads local image files, so its tracing included the public archive.

Blog image existence and nonempty-file validation now runs in the existing build check. Runtime metadata retains path/URL validation. The legacy `/opengraph-image` URL rewrites to the existing pre-rendered `/share/page/home/card.jpg`; the root layout declares its fallback image explicitly. Individual page and article previews keep their existing URLs.

## Deployment guard

`npm run build` ends with `scripts/check-runtime-bundles.mjs`. It inspects the emitted `.next/server/app/**/*.nft.json` artifacts, requires ordinary routes to contain no `public/` files, and enforces a 64 MiB per-route budget. Run `npm run bundles:check` separately against an existing build.

The three image-handler traces are explicit exceptions: `/share-image`, `/share/blog/[slug]/card.jpg`, and `/share/page/[key]/card.jpg`. They still require local source images and fonts. Do not globally exclude `public/**` from tracing: that would break their runtime image reads.

## Verification and limits

The optimized production-mode local build reduced the homepage trace from about 1,206 MB to 3.17 MB, with zero public files in ordinary page traces. These are uncompressed local trace measurements, not an invoice or a claim about Vercel's deduplication. Confirm deployed sizes in the deployment Resources view.

When changing this arrangement, verify the legacy `/opengraph-image` URL with and without a query string, the homepage share JPEG, archive/detail previews, and the normal production share-card checks. Public scans, books, PDFs, ZIP downloads, and the archive exports remain static assets.

A smaller new deployment does not remove retained old deployments. Review deployment retention separately before estimating paid hosting costs; image handlers can be optimized independently if their remaining footprint warrants it.
