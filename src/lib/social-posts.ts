import entries from "../data/social-posts.json";

type SocialPhoto = { src: string; alt: string; credit: string; source?: string };

export type Publication = {
  network: string;
  url: string;
  date: string;
  publishedAt?: string;
  label?: string;
  caption?: string;
  correction?: string;
  image?: SocialPhoto;
  media?: { type: string; url: string; alt?: string }[];
  quotedPost?: string;
};

export type SocialFind = {
  id: string;
  title: string;
  summary: string;
  record?: string;
  featured?: boolean;
  shoppingGuide?: boolean;
  comparison?: { query: string; label: string; note: string };
  sources?: { label: string; url: string }[];
  image?: SocialPhoto;
  detailImage?: SocialPhoto;
  posts: Publication[];
};

function sortDate(post: Publication) {
  return post.publishedAt || `${post.date}T14:00:00Z`;
}

export const socialFinds = (entries as SocialFind[]).map((find) => ({
  ...find,
  posts: [...find.posts].sort((a, b) => sortDate(b).localeCompare(sortDate(a))),
})).sort((a, b) => sortDate(b.posts[0]).localeCompare(sortDate(a.posts[0])));

export const publications = socialFinds.flatMap((find) => find.posts.map((post) => ({ find, post })))
  .sort((a, b) => sortDate(b.post).localeCompare(sortDate(a.post)));

export const socialMonths = [...new Set(publications.map(({ post }) => post.date.slice(0, 7)))];

const monthFormat = new Intl.DateTimeFormat("en-US", { year: "numeric", month: "long", timeZone: "UTC" });
const dateFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" });

export function monthName(month: string) {
  return monthFormat.format(new Date(`${month}-01T12:00:00Z`));
}

export function postDate(date: string) {
  return dateFormat.format(new Date(`${date}T12:00:00Z`));
}

export function postAnchor(post: Publication) {
  const url = new URL(post.url);
  const id = url.searchParams.get("story_fbid") || url.pathname.split("/").filter(Boolean).at(-1);
  return `${post.network.toLowerCase()}-${id}`;
}
