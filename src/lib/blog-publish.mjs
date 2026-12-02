/**
 * Blog scheduling helpers. A post's `date` is midnight America/New_York
 * on that calendar day. Production (VERCEL_ENV === "production") hides
 * posts until that instant; preview and dev show them with a Scheduled badge.
 */

export const BLOG_TIME_ZONE = "America/New_York";

function tzOffsetMs(instant, timeZone) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant);
  const map = Object.fromEntries(parts.filter((part) => part.type !== "literal").map((part) => [part.type, part.value]));
  const asUtc = Date.UTC(+map.year, +map.month - 1, +map.day, +map.hour, +map.minute, +map.second);
  return asUtc - instant.getTime();
}

/**
 * UTC instant for YYYY-MM-DD at 00:00:00 in America/New_York.
 */
export function publishAtNewYork(date) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(date || "").trim());
  if (!match) {
    throw new Error(`Blog dates must be YYYY-MM-DD. Received: ${date}`);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const desiredAsUtc = Date.UTC(year, month - 1, day, 0, 0, 0);
  let instant = desiredAsUtc + 5 * 60 * 60 * 1000;
  instant = desiredAsUtc - tzOffsetMs(new Date(instant), BLOG_TIME_ZONE);
  instant = desiredAsUtc - tzOffsetMs(new Date(instant), BLOG_TIME_ZONE);
  return new Date(instant);
}

export function isScheduledForFuture(date, now = new Date()) {
  return publishAtNewYork(date).getTime() > now.getTime();
}

export function isProductionEnv(env = process.env) {
  return env.VERCEL_ENV === "production";
}

/**
 * Whether a post should appear on public surfaces (index, tags, RSS, sitemap,
 * and the post route). Drafts and future-dated posts are hidden in production
 * and visible in preview/dev.
 */
export function isPubliclyVisible(post, options = {}) {
  const now = options.now ?? new Date();
  const env = options.env ?? process.env;
  if (post.draft && isProductionEnv(env)) return false;
  if (isScheduledForFuture(post.date, now) && isProductionEnv(env)) return false;
  return true;
}

export function postVisibilityBadge(post, options = {}) {
  const now = options.now ?? new Date();
  if (post.draft) return "Draft";
  if (isScheduledForFuture(post.date, now)) return "Scheduled";
  return null;
}

export function tagSlug(tag) {
  return String(tag)
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
