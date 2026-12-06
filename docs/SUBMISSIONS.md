# Reader submissions (`/submit`)

"Submit your rare collectible" lets readers send photos and details of any collectible. Everything lands in a **private** review queue; nothing is public until a reviewer approves it, and approving only marks it cleared to feature (no public gallery exists yet).

## Routes

| Route | What it is |
|---|---|
| `/submit` | The form (static page). The browser asks `/api/submit?op=start`; if storage or `REVIEW_TOKEN` is missing the API returns 503 and the form shows "Submissions open soon". |
| `/submit/terms` | License and submission terms. Renders the consent text from `src/lib/submit-consent.mjs`. |
| `/submit/review` | Private review queue (static shell, `noindex` (robots.txt deliberately has no Disallow lines, so the page stays out of search through its robots meta tag and the token), not in the sitemap). Needs `REVIEW_TOKEN`. |
| `/api/submit` | The only function for this feature (Hobby function budget). `op=start` (form token), `op=upload` (presigned upload), `op=finalize`, `op=login`/`logout`, `op=list`, `op=file`, `op=status`. |

## Storage

Reuses the project's **existing private Vercel Blob store** (the newsletter store). All objects use `access: "private"`. Credentials follow `src/lib/newsletter.ts`: `BLOB_READ_WRITE_TOKEN` **or** `BLOB_STORE_ID` + Vercel OIDC, whichever the store connection provides.

| Path | Contents |
|---|---|
| `submissions/<id>/originals/<NN>-<kind>-<random>.<ext>` | Full-resolution photos as uploaded: same pixels as the submitter's file, never recompressed, with metadata (EXIF/GPS/XMP/IPTC/comments) removed in the browser. HEIC is converted to a quality-0.92 JPEG. `<NN>` = 00–07 order, `<kind>` = `front`, `back`, `label` (label or box), `closeup`. |
| `submissions/<id>/meta.json` | Review record (schema below). **No contact details.** |
| `submissions/<id>/private.json` | Private contact and verification data (schema below). Reviewer-only. |
| `submissions/_ratelimit/<iphash>-<YYYYMMDDHH>.json` | `{ "count": n }` hourly counter keyed by a salted SHA-256 of the IP. |

Preview deployments write under `preview/submissions/…` instead, mirroring the newsletter's `preview/subscribers/`. The newsletter only uses `subscribers/` and `preview/subscribers/`; submission code only lists with prefix `submissions/` (or `preview/submissions/`) including the trailing slash, so neither feature can read, list or overwrite the other's objects.

`<id>` is a 22-character base64url string (128 random bits), issued by the server and signed into the form token. It is the stable submission reference (Curator: `webdev_ref`) and the folder name.

### `meta.json` (`schema: "sf-submission/1"`)

```jsonc
{
  "schema": "sf-submission/1",
  "id": "AbCdEfGhIjKlMnOpQrStUv",          // webdev_ref, also the folder name
  "status": "pending",                      // "pending" | "approved" | "rejected"
  "createdAt": "2026-12-06T05:10:00.000Z",  // ISO 8601, UTC
  "updatedAt": "2026-12-06T05:10:00.000Z",
  "consentVersion": "2026-12-05",
  "grants": { "site": true, "x": false, "instagram": true, "facebook": false },
  "showCertNumber": false,                  // cert publish opt-in, default false
  "publicDisplayName": "@collector",        // the only name used in credits
  "category": "trading-card",               // trading-card | sealed-product | video-game | toy-figure | lego | comic | other
  "itemName": "1999 Base Set Charizard",
  "setOrYear": "Base Set 1999",
  "grader": "psa",                          // raw | psa | bgs | cgc | sgc | wata | vga | afa | other
  "grade": "9",
  "certNumber": "12345678",                 // ONLY present when showCertNumber is true
  "lowPop": "unsure",                       // yes | no | unsure
  "story": "Pulled it in 1999…",
  "photos": [
    { "pathname": "submissions/<id>/originals/00-front-Ab12Cd34.jpg", "kind": "front", "contentType": "image/jpeg", "size": 4823311 }
  ]
}
```

### `private.json` (`schema: "sf-submission-private/1"`)

```jsonc
{
  "schema": "sf-submission-private/1",
  "id": "AbCdEfGhIjKlMnOpQrStUv",
  "createdAt": "2026-12-06T05:10:00.000Z",
  "email": "someone@example.com",           // follow-up only; never published
  "certNumber": "12345678",                 // always stored here when given ("" if not)
  "photos": [
    {
      "pathname": "submissions/<id>/originals/00-front-Ab12Cd34.jpg",
      "originalFilename": "IMG_1234.HEIC",
      "originalType": "image/heic",
      "convertedToJpeg": true,
      "exif": { "make": "Apple", "model": "iPhone 15 Pro", "software": "17.1", "dateTimeOriginal": "2026:12:01 14:02:11", "hadGps": true }
    }
  ],
  "ipHash": "…32 hex…"                      // salted hash, for abuse handling only
}
```

`exif` is read in the browser before stripping and is `null` when the file had none. GPS **values are never read or stored**; `hadGps` only records that the original carried location data (which was removed). The camera summary is submitter-supplied and should be treated as a hint, not proof.

## Consent text

`src/lib/submit-consent.mjs` holds the exact strings shown on the form (`CONSENT_TEXT`) and `CONSENT_VERSION`. Change a string → bump the version. Each `meta.json` records the version the submitter saw. The site license checkbox is required (`grants.site`); X, Instagram and Facebook are separate optional checkboxes, default off.

## Metadata stripping

- **Browser, before upload** (`src/lib/submit-client.ts` → `stripMetadata` in `src/lib/submit-core.mjs`): lossless segment/chunk removal. JPEG: drops APP1 (EXIF/XMP), APP2 except ICC, APP3–APP13 (IPTC/Photoshop), APP15, COM and anything after EOI (MPF/embedded thumbnails); keeps a 32-byte Orientation-only EXIF so phone photos stay upright. PNG: drops `tEXt`, `zTXt`, `iTXt`, `eXIf`, `tIME`. WebP: drops `EXIF` and `XMP ` chunks and clears the VP8X flags. HEIC/HEIF, or anything the parser can't read, is decoded by the browser and re-encoded to JPEG via canvas (no metadata survives); if the browser can't decode HEIC (most non-Safari browsers), the user gets a clear message to choose "Most Compatible" or export as JPEG.
- **Server, at finalize**: each stored file is read back in full and checked with `findMetadata` (EXIF other than Orientation, GPS, XMP, IPTC, comments, PNG text, WebP EXIF/XMP, trailing data) plus a magic-byte check against its content type and size. Any failure deletes the submission's uploads and rejects it.
- Tests: `scripts/submit.test.mjs` (GPS fixture in `scripts/fixtures/submit/`).

Curator note: because location data is removed before upload, the stored "originals" are the unmodified pixels without metadata. Use `private.json → photos[].exif` for the camera/date sanity check.

## Spam and abuse

Hidden honeypot field (`website`), a 5-second minimum between form token and upload/finalize, 2-hour token expiry, server-side validation of every field, type, size and pathname, presigned uploads scoped to one exact pathname with `allowedContentTypes` and a 25 MB `maximumSizeInBytes`, and per-IP limits: 5 submissions/hour (in-memory per instance **plus** the Blob-backed hourly counter so it holds across instances), 30 form tokens/hour and ~50 upload grants/hour per IP, 12 upload grants per submission.

## Uploads over 4.5 MB

The browser uploads straight to Blob with `uploadPresigned` from `@vercel/blob/client`; the function only issues a presigned URL (`issueSignedToken` + `presignUrl`, `access: "private"`). This works with either Blob credential type, needs no webhook key, and skips the 4.5 MB function body limit. `onUploadCompleted` is not used; `op=finalize` verifies files instead.

## Review

Open `/submit/review?token=<REVIEW_TOKEN>` once: the page swaps the token for an 8-hour HttpOnly, SameSite=Strict cookie scoped to `/api/submit` and removes it from the address bar. Scripts can send an `x-review-token` header instead. The queue lists submissions with thumbnails (streamed through `/api/submit?op=file`), the fields, private contact, cert and camera summary, and Approve / Reject / Back to pending buttons that update `meta.json`.

## Setup (Vercel dashboard)

1. Confirm the existing private Blob store is connected to Production and Preview (it already backs the newsletter).
2. Add `REVIEW_TOKEN` (a long random string, 16+ characters) to Production and Preview.
3. After `REVIEW_TOKEN` is set, new deployments pick it up in `/api/submit`. The static form page does not bake the flag in, so it opens as soon as the API has the variable.

## Local testing

`SUBMIT_LOCAL_STORE=/tmp/sf-submit-store REVIEW_TOKEN=<16+ chars> npm run build && npm start` uses a filesystem store instead of Blob. It is ignored on Vercel.
