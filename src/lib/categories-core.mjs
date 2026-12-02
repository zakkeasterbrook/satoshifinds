/** Shared category-hub matching for reports, research, cards, and blog posts. */

export const NAMED_HUB_IDS = /** @type {const} */ (["pokemon", "one-piece", "spongebob", "sports-cards"]);

export const HUB_IDS = /** @type {const} */ ([...NAMED_HUB_IDS, "other"]);

/** Alias phrases, already in normalize() form (lowercase, no punctuation). */
export const HUB_ALIASES = {
  pokemon: ["pokemon", "pocket monsters"],
  "one-piece": ["one piece", "onepiece"],
  spongebob: ["spongebob", "sponge bob"],
  "sports-cards": ["sports cards", "sport cards", "sports card", "sport card", "sportscards"],
  other: ["other", "other finds"],
};

/** Canonical display names, accepted as a blog `category` value alongside ids and aliases. */
export const HUB_CATEGORY_LABELS = {
  pokemon: "Pokémon",
  "one-piece": "One Piece",
  spongebob: "SpongeBob",
  "sports-cards": "Sports cards",
  other: "Other Finds",
};

export function normalize(value) {
  return String(value)
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function aliasesFor(category) {
  return HUB_ALIASES[category] || [];
}

/** True when a tag, topic, or category string refers to this hub. */
export function matchesAlias(value, category) {
  const normalized = normalize(value);
  if (!normalized) return false;
  return aliasesFor(category).some((alias) => (
    normalized === alias
    || normalized.startsWith(`${alias} `)
    || normalized.endsWith(` ${alias}`)
    || normalized.includes(` ${alias} `)
  ));
}

/**
 * Resolve an explicit category string to a hub id.
 * Accepts hub ids (`sports-cards`), display names (`Sports cards`, `Pokémon`), and aliases (`Pocket Monsters`).
 * Returns null when the value is not a known hub label.
 */
export function resolveHubCategory(value) {
  if (typeof value !== "string" || !value.trim()) return null;
  const normalized = normalize(value);
  for (const id of HUB_IDS) {
    if (normalized === normalize(id) || matchesAlias(value, id)) return id;
  }
  return null;
}

export function allowedCategoryHint() {
  return HUB_IDS.map((id) => `${HUB_CATEGORY_LABELS[id]} (${id})`).join(", ");
}

/**
 * Parse optional blog frontmatter `category`. Empty/missing returns undefined.
 * An unrecognized value fails so typos are caught before deploy.
 */
export function parseBlogCategory(value, source) {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string" || !value.trim()) {
    throw new Error(`${source}: category must be a nonempty string when set.`);
  }
  const resolved = resolveHubCategory(value);
  if (!resolved) {
    throw new Error(`${source}: category "${value}" is not a known hub. Use one of: ${allowedCategoryHint()}.`);
  }
  return resolved;
}

/**
 * Match an item to a hub from loose labels (report category, topics, tags).
 * The `other` hub is the residual bucket: items that match no named hub.
 */
export function labelsBelongToHub(category, labels) {
  const values = (labels || []).filter((value) => typeof value === "string" && value.trim());
  const namedHits = NAMED_HUB_IDS.filter((id) => values.some((label) => matchesAlias(label, id)));
  if (category === "other") return namedHits.length === 0;
  return namedHits.includes(category);
}

/**
 * Blog matching: an explicit `category` frontmatter value (already resolved to a hub id)
 * is authoritative and exclusive. Otherwise the post is matched by its tags.
 * Posts with no category and no tags belong on `/other`.
 */
export function blogBelongsToHub(category, post) {
  if (post.category) return post.category === category;
  return labelsBelongToHub(category, post.tags || []);
}
