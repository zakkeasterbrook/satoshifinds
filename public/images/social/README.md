# Social media variants

Buffer needs a public HTTPS file URL for every asset it posts. Host those files here, on satoshifinds.org — never on a GitHub release or raw URL, which can expose the owner's name.

This folder is the D4 media-hosting path from the company distribution plan (`satoshi-company/distribution-plan.md`, sections 1 and 6). New dated variants land in a daily batched pull request; CEO merges after preview.

## Path convention

```
public/images/social/<YYYY-MM-DD>/<slug>/<file>
```

Public URL:

```
https://www.satoshifinds.org/images/social/<YYYY-MM-DD>/<slug>/<file>
```

- `<YYYY-MM-DD>` is the distribution date in America/New_York, not the article publish date if they differ.
- `<slug>` is the article or pack slug (the same slug used in the Distro sheet and by the resize tool).
- The folder may also contain `<slug>__manifest.json` from the resize tool (bytes, sha256, intended use, flags). Do not post the manifest.

Never use a GitHub URL in Buffer or in the Distro sheet `media_base_url`. After a merge is live, each file URL must return HTTP 200 with the correct `Content-Type`.

Older kits in this folder (for example `english-1st-edition-base-set/` and a few loose files at the folder root) predate the dated convention. Leave them in place. New Buffer variants always use the dated path above.

## Naming

Variants are produced by `satoshi-company/tools/make-variants.mjs` (sharp + ffmpeg + exiftool). Do not invent a different filename scheme.

```
<node make-variants.mjs> <master...> --out <dir> [--slug name] [--set core|all]

<slug>__<variant>_<W>x<H>.jpg
```

Example: `transformers-g1-optimus-prime-1984-value__p4x5_1080x1350.jpg`

The item is never cropped (it is fitted on a blurred or solid canvas) and never upscaled. Stills are sRGB JPEG unless `--png` is used for text-heavy art. Video outputs are H.264 High, yuv420p, 30 fps, AAC, faststart.

## Platform variants

Core stills (`--set core`, the usual pack):

| Variant | Size | Ratio | Typical use |
|---|---|---|---|
| `p4x5` | 1080×1350 | 4:5 | Default for IG feed and carousel, FB feed/album, and X vertical. Keep this as the IG/FB still. |
| `p3x4` | 1080×1440 | 3:4 | Tall cards; shows in full on X; optional IG grid-friendly crop. Produced for every master so it can be A/B'd. |
| `sq` | 1080×1080 | 1:1 | Square fallback for X, IG, and FB. |
| `l16x9` | 1600×900 | 16:9 | X wide single image; FB landscape photo. |
| `l191` | 1200×630 | 1.91:1 | FB link-preview / `og:image` size. |
| `story` | 1080×1920 | 9:16 | IG Story and FB Story, fitted in the Meta safe box (14% top, 35% bottom, 6% sides) unless `--safe none`. |

`--set all` also writes `ig_land` (1080×566) and `pin` (1000×1500, Pinterest, deferred).

Video from the same tool: `reel` (1080×1920, IG Reel + FB Reel + Stories), `x_port` (720×1280) or `x_land` (1280×720), plus a `poster` still of frame 0.

Size caps that matter when posting through Buffer: X stills ≤ 5 MB; IG stills ≤ 8 MB; FB stills ≤ 8 MB (recommend ≤ 1 MB for FB Story stills).

## Metadata stripping

Canva and other export tools can stamp the owner's real name into Author, Creator, Artist, `dc:creator`, `pdf:Author`, and similar XMP/IPTC/EXIF fields. That metadata must never ship in a public file.

Every file in this tree (except the markdown you are reading) must be clean before it is committed:

1. The resize tool already runs `exiftool -all=` on each output and fails the run if any author, creator, software, XMP, IPTC, EXIF, GPS, or other non-technical tag remains.
2. Re-check before the PR: `exiftool <file>` (or `node make-variants.mjs --verify-only <file...>`, which exits 1 if anything non-technical is left).
3. If anything shows up, strip and overwrite: `exiftool -all= -overwrite_original <file>`, then verify again.
4. Confirm there is no Author, Creator, Artist, `dc:creator`, `pdf:Author`, or GPS.

`scripts/check-asset-metadata.mjs` (part of `npm run images:check`) walks all media under `public/` and `content/`, including this folder, and fails the build if personal author/creator metadata, GPS, or the owner's name is present. Do not exclude this folder from that check.

## Image-rights ledger

`scripts/check-image-rights.mjs` only walks `public/images/blog/`. Dated Buffer variants in this folder are not blog embeds and do not need a `data/image-rights.json` entry unless the same file is also used on the site.

Masters still have to be rights-cleared for each platform that will use the variant (`rights_x`, `rights_ig`, `rights_fb` in the Distro sheet) before a pack is ready.

## Adding files

1. Generate variants with `make-variants.mjs`; keep the manifest.
2. Copy the outputs into `public/images/social/<YYYY-MM-DD>/<slug>/`.
3. Verify metadata as above.
4. Commit on a small branch and include the files in the next daily batch PR. Do not merge to main.
