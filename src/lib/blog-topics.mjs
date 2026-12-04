// Topic hubs: curated clusters of blog posts, served at /blog/tag/<slug>.
// A post joins a topic when it carries any of the topic's tags. Some topic
// slugs match an existing tag slug (japanese, grading, gift-guide, market-news);
// the hub replaces that plain tag page at the same URL.
import { tagSlug } from "./blog-publish.mjs";

export const TOPICS = [
  {
    slug: "vintage-pokemon",
    name: "Vintage Pokémon cards",
    title: "Vintage Pokémon Card Guides",
    description: "Vintage Pokémon card guides: 1st Edition, No Rarity, Carddass and Japanese promos, how to identify them, spot fakes, and what they sold for.",
    intro: "How to identify, authenticate and value the first generation of Pokémon cards, with every sale dated and linked to its source.",
    tags: ["1st Edition", "Base Set", "No Rarity", "Carddass", "Japanese promos", "Counterfeits", "Authentication"],
  },
  {
    slug: "japanese",
    name: "Japanese Pokémon cards",
    title: "Japanese Pokémon Card Guides",
    description: "Guides to Japanese Pokémon cards: No Rarity Base Set, Bandai Carddass, vintage promos and how to buy cards from Japan through proxy services like Buyee.",
    intro: "Japanese prints, promos and the practical side of buying from Japan.",
    tags: ["Japanese", "Japan", "Japanese promos", "Carddass", "Buyee", "Proxy services"],
  },
  {
    slug: "grading",
    name: "Grading and graded cards",
    title: "Pokémon Card Grading Guides: PSA, CGC, TAG",
    description: "Pokémon card grading guides: PSA vs CGC vs TAG fees and turnaround, PSA 10 populations, authentication checks and how to display graded slabs.",
    intro: "Grading companies compared, population data, and what to do with a slab once it comes back.",
    tags: ["Grading", "PSA", "CGC", "TAG", "Graded cards", "Slabs", "Authentication"],
  },
  {
    slug: "storage-supplies",
    name: "Storage and supplies",
    title: "Pokémon Card Storage and Supplies Guides",
    description: "How to store and protect Pokémon cards: sleeves, top loaders, ONE-TOUCH sizes, binders, display cases and long-term storage, from makers' specs.",
    intro: "Sleeves, holders, binders and storage, checked against the makers' own specs and conservation sources.",
    tags: ["Storage", "Supplies", "Binders", "Display", "Card protection", "Preservation"],
  },
  {
    slug: "gift-guide",
    name: "Pokémon gift guides",
    title: "Pokémon Gift Guides for Kids and Collectors",
    description: "Choose Pokémon gifts for a first game, a favorite character or a longtime collector. Compare pack counts, match a wishlist card and check delivery.",
    intro: "Start with what the recipient enjoys. These guides cover first games, surprise packs, and the details that help you buy the right card for an established collection.",
    tags: ["Gift guide"],
  },
  {
    slug: "market-news",
    name: "Market news and prices",
    title: "Pokémon Card Market News and Prices",
    description: "Pokémon and One Piece card market news: auction results, release dates, PSA population reports and price guides, with every figure dated and sourced.",
    intro: "Auction results, release news and price guides, dated so you know how fresh each number is.",
    tags: ["Market news", "Auction results", "Release news", "Price guide"],
  },
];

export const TOPIC_INDEX_MINIMUM = 2;

export function getTopic(slug) {
  return TOPICS.find((topic) => topic.slug === slug);
}

export function postInTopic(post, topic) {
  const wanted = new Set(topic.tags.map(tagSlug));
  return post.tags.some((tag) => wanted.has(tagSlug(tag)));
}

export function postsForTopic(posts, slug) {
  const topic = getTopic(slug);
  return topic ? posts.filter((post) => postInTopic(post, topic)) : [];
}

export function topicsForPost(post) {
  return TOPICS.filter((topic) => postInTopic(post, topic));
}

/** Topics with enough posts to be indexed, with their posts. */
export function liveTopics(posts) {
  return TOPICS.map((topic) => ({ ...topic, posts: postsForTopic(posts, topic.slug) })).filter((t) => t.posts.length >= TOPIC_INDEX_MINIMUM);
}
