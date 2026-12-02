import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import matter from "gray-matter";

import {
  HUB_IDS,
  blogBelongsToHub,
  labelsBelongToHub,
  matchesAlias,
  parseBlogCategory,
  resolveHubCategory,
} from "../src/lib/categories-core.mjs";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

test("resolveHubCategory accepts ids, display names, and aliases", () => {
  assert.equal(resolveHubCategory("pokemon"), "pokemon");
  assert.equal(resolveHubCategory("Pokémon"), "pokemon");
  assert.equal(resolveHubCategory("Pocket Monsters"), "pokemon");
  assert.equal(resolveHubCategory("one-piece"), "one-piece");
  assert.equal(resolveHubCategory("One Piece"), "one-piece");
  assert.equal(resolveHubCategory("spongebob"), "spongebob");
  assert.equal(resolveHubCategory("SpongeBob"), "spongebob");
  assert.equal(resolveHubCategory("sports-cards"), "sports-cards");
  assert.equal(resolveHubCategory("Sports cards"), "sports-cards");
  assert.equal(resolveHubCategory("other"), "other");
  assert.equal(resolveHubCategory("Other Finds"), "other");
  assert.equal(resolveHubCategory("baseball"), null);
  assert.equal(resolveHubCategory("Trading cards"), null);
});

test("parseBlogCategory is optional and rejects unknown hubs", () => {
  assert.equal(parseBlogCategory(undefined, "post.md"), undefined);
  assert.equal(parseBlogCategory("", "post.md"), undefined);
  assert.equal(parseBlogCategory("Sports cards", "post.md"), "sports-cards");
  assert.throws(() => parseBlogCategory("baseball", "post.md"), /not a known hub/);
  assert.throws(() => parseBlogCategory("   ", "post.md"), /nonempty string/);
});

test("tags match named hubs, and other is the residual bucket", () => {
  assert.equal(labelsBelongToHub("pokemon", ["Pokémon", "Price guide"]), true);
  assert.equal(labelsBelongToHub("one-piece", ["One Piece"]), true);
  assert.equal(labelsBelongToHub("sports-cards", ["Vintage Sports cards"]), true);
  assert.equal(labelsBelongToHub("sports-cards", ["Trading cards"]), false);
  assert.equal(labelsBelongToHub("spongebob", ["SpongeBob"]), true);
  assert.equal(labelsBelongToHub("other", ["Research methods"]), true);
  assert.equal(labelsBelongToHub("other", ["Pokémon"]), false);
  assert.equal(labelsBelongToHub("other", []), true);
  // A crossover can appear on more than one named hub.
  assert.equal(labelsBelongToHub("pokemon", ["Pokémon", "One Piece"]), true);
  assert.equal(labelsBelongToHub("one-piece", ["Pokémon", "One Piece"]), true);
  assert.equal(labelsBelongToHub("other", ["Pokémon", "One Piece"]), false);
});

test("explicit blog category is exclusive; tags are used only when category is omitted", () => {
  const taggedPokemon = { tags: ["Pokémon"] };
  assert.equal(blogBelongsToHub("pokemon", taggedPokemon), true);
  assert.equal(blogBelongsToHub("sports-cards", taggedPokemon), false);
  assert.equal(blogBelongsToHub("other", taggedPokemon), false);

  const sportsGuide = { category: "sports-cards", tags: ["Pokémon", "Sports cards"] };
  assert.equal(blogBelongsToHub("sports-cards", sportsGuide), true);
  assert.equal(blogBelongsToHub("pokemon", sportsGuide), false);
  assert.equal(blogBelongsToHub("other", sportsGuide), false);

  const uncategorized = { tags: [] };
  assert.equal(blogBelongsToHub("other", uncategorized), true);
  for (const id of HUB_IDS) {
    if (id !== "other") assert.equal(blogBelongsToHub(id, uncategorized), false);
  }
});

test("matchesAlias keeps the existing Pokémon / One Piece phrasing", () => {
  assert.equal(matchesAlias("pokemon", "pokemon"), true);
  assert.equal(matchesAlias("Pocket Monsters Carddass", "pokemon"), true);
  assert.equal(matchesAlias("onepiece", "one-piece"), true);
  assert.equal(matchesAlias("sport card", "sports-cards"), true);
});

test("existing published blog posts with a Pokémon tag would appear on /pokemon", () => {
  const directory = path.join(root, "content", "blog");
  const files = fs.readdirSync(directory).filter((name) => /\.(md|mdx)$/i.test(name) && name.toLowerCase() !== "readme.md");
  const pokemonPosts = [];
  for (const name of files) {
    const { data } = matter(fs.readFileSync(path.join(directory, name), "utf8"));
    const category = data.category ? parseBlogCategory(data.category, name) : undefined;
    const post = { category, tags: Array.isArray(data.tags) ? data.tags : [] };
    if (data.draft === true) continue;
    if (blogBelongsToHub("pokemon", post)) pokemonPosts.push(name);
  }
  assert.ok(pokemonPosts.length > 0, "expected at least one Pokémon-tagged post in content/blog");
  assert.equal(files.some((name) => name.includes("one-piece") && pokemonPosts.includes(name)), false);
});
