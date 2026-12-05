// Shared parser for media blocks inside blog Markdown (used by the renderer and by the build checks).
//
//   ```youtube
//   id: dQw4w9WgXcQ
//   caption: One sentence on why this video is worth watching.
//   ```
//
//   ```x-post
//   url: https://x.com/GoldinCo/status/2127477881005625366
//   author: Goldin
//   handle: GoldinCo
//   date: 2026-11-30
//   text: The post text, quoted exactly.
//   ```
//
// Video IDs must be in data/videos.json (written by scripts/verify-videos.mjs, which checks each one
// against YouTube oEmbed). X posts keep this fence shape; the site renders blockquote.twitter-tweet
// (upgraded by widgets.js) with the static quote card as the no-JS / RSS fallback.

export const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
export const X_POST_URL = /^https:\/\/x\.com\/[A-Za-z0-9_]{1,15}\/status\/\d{5,25}$/;

export function parseBlock(body) {
  const out = {};
  let key = null;
  for (const raw of String(body).split("\n")) {
    const m = raw.match(/^([a-z_]+):\s?(.*)$/);
    if (m) { key = m[1]; out[key] = m[2].trim(); }
    else if (key && raw.trim()) out[key] += " " + raw.trim();
  }
  return out;
}

// Returns [{ kind: "youtube" | "x-post", data }] for every media block in a Markdown string.
export function findEmbeds(markdown) {
  const found = [];
  for (const m of String(markdown).matchAll(/^```(youtube|x-post)\s*\n([\s\S]*?)^```\s*$/gm)) {
    found.push({ kind: m[1], data: parseBlock(m[2]) });
  }
  return found;
}

// Problems with the media blocks of one post (empty list = fine).
export function embedProblems(markdown, videoLedger, name = "post") {
  const ids = new Set((videoLedger?.videos || []).map((v) => v.id));
  const problems = [];
  for (const { kind, data } of findEmbeds(markdown)) {
    if (kind === "youtube") {
      if (!YOUTUBE_ID.test(data.id || "")) problems.push(`${name}: youtube block has an invalid id "${data.id}".`);
      else if (!ids.has(data.id)) problems.push(`${name}: youtube ${data.id} is not in data/videos.json. Run node scripts/verify-videos.mjs (checks it exists via oEmbed).`);
      if (!data.caption) problems.push(`${name}: youtube ${data.id} needs a caption.`);
    } else {
      if (!X_POST_URL.test(data.url || "")) problems.push(`${name}: x-post block needs url: https://x.com/<handle>/status/<id>.`);
      for (const k of ["author", "handle", "date", "text"]) if (!data[k]) problems.push(`${name}: x-post ${data.url} is missing ${k}.`);
    }
  }
  return problems;
}
