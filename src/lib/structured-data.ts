import { site, siteOrigin } from "./site";

function absolute(path: string) {
  return new URL(path, siteOrigin()).href;
}

function compact<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined && item !== "" && !(Array.isArray(item) && item.length === 0))) as T;
}

export function productJsonLd(input: {
  name: string;
  description?: string;
  image?: string | string[];
  url: string;
  brand?: string;
  category?: string;
  sku?: string;
}) {
  const images = (Array.isArray(input.image) ? input.image : input.image ? [input.image] : []).map(absolute);
  return compact({
    "@context": "https://schema.org",
    "@type": "Product",
    name: input.name,
    description: input.description,
    image: images.length === 1 ? images[0] : images.length ? images : undefined,
    url: absolute(input.url),
    brand: input.brand ? { "@type": "Brand", name: input.brand } : undefined,
    category: input.category,
    sku: input.sku,
  });
}

export function articleJsonLd(input: {
  headline: string;
  description?: string;
  datePublished?: string;
  dateModified?: string;
  image?: string;
  url: string;
}) {
  const url = absolute(input.url);
  return compact({
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    datePublished: input.datePublished,
    dateModified: input.dateModified || input.datePublished,
    image: input.image ? absolute(input.image) : undefined,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    author: { "@type": "Person", name: site.author, url: site.x },
    publisher: { "@type": "Organization", name: site.name, url: siteOrigin() },
  });
}

export function collectionPageJsonLd(input: {
  name: string;
  description?: string;
  url: string;
  items: { name: string; url: string; image?: string }[];
}) {
  const url = absolute(input.url);
  return compact({
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url,
    isPartOf: { "@type": "WebSite", name: site.name, url: siteOrigin() },
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: input.items.length,
      itemListOrder: "https://schema.org/ItemListOrderAscending",
      itemListElement: input.items.map((item, index) => compact({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: item.url ? absolute(item.url) : undefined,
        image: item.image ? absolute(item.image) : undefined,
      })),
    },
  });
}

export function itemListJsonLd(input: {
  name: string;
  description?: string;
  url: string;
  items: { name: string; url?: string }[];
}) {
  return compact({
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: input.name,
    description: input.description,
    url: absolute(input.url),
    numberOfItems: input.items.length,
    itemListElement: input.items.map((item, index) =>
      compact({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: item.url ? absolute(item.url) : undefined,
      }),
    ),
  });
}
