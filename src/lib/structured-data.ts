import { site, siteOrigin } from "./site";

function absolute(path: string) {
  return new URL(path, siteOrigin()).href;
}

function compact<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(Object.entries(value).filter(([, item]) => item !== undefined && item !== "" && !(Array.isArray(item) && item.length === 0))) as T;
}

export function logoImageObject() {
  return {
    "@type": "ImageObject" as const,
    url: absolute(site.logo),
    width: 512,
    height: 512,
  };
}

export function organizationId() {
  return `${siteOrigin()}/#organization`;
}

export function webSiteId() {
  return `${siteOrigin()}/#website`;
}

/** Sitewide Organization + WebSite. SearchAction is omitted because there is no crawlable search URL. */
export function siteJsonLd() {
  const origin = siteOrigin();
  return {
    "@context": "https://schema.org",
    "@graph": [
      compact({
        "@type": "Organization",
        "@id": organizationId(),
        name: site.name,
        alternateName: ["SatoshiFinds", "satoshifinds.org"],
        url: origin,
        logo: logoImageObject(),
        sameAs: [site.x, site.instagram, site.facebook, site.youtube],
      }),
      compact({
        "@type": "WebSite",
        "@id": webSiteId(),
        name: site.name,
        alternateName: ["SatoshiFinds", "satoshifinds.org"],
        url: origin,
        publisher: { "@id": organizationId() },
        inLanguage: "en",
      }),
    ],
  };
}

export function publisherOrganization() {
  return compact({
    "@type": "Organization",
    "@id": organizationId(),
    name: site.name,
    url: siteOrigin(),
    logo: logoImageObject(),
  });
}

function citationUrls(sources: string[] = []) {
  return [...new Set(sources.map(absolute))];
}

function articleAuthor(name: string) {
  if (name === site.name) {
    return { "@type": "Organization", "@id": organizationId(), name, url: absolute("/about") };
  }
  if (name === site.author) {
    const url = absolute("/about#satoshi");
    return { "@type": "Person", "@id": url, name, url };
  }
  return { "@type": "Person", name };
}

/** The catalog record is an editorial work. Its subject is the published card. */
export function creativeWorkJsonLd(input: {
  name: string;
  description?: string;
  image?: string | string[];
  url: string;
  subjectName: string;
  brand?: string;
  sources?: string[];
  category?: string;
  sku?: string;
}) {
  const images = (Array.isArray(input.image) ? input.image : input.image ? [input.image] : []).map(absolute);
  return compact({
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    "@id": `${absolute(input.url)}#record`,
    mainEntityOfPage: absolute(input.url),
    name: input.name,
    description: input.description,
    image: images.length === 1 ? images[0] : images.length ? images : undefined,
    url: absolute(input.url),
    creator: { "@type": "Organization", "@id": organizationId(), name: site.name },
    about: compact({
      "@type": input.brand ? "CreativeWork" : "Thing",
      name: input.subjectName,
      creator: input.brand ? { "@type": "Organization", name: input.brand } : undefined,
    }),
    citation: citationUrls(input.sources),
    genre: input.category,
    identifier: input.sku,
    isPartOf: { "@id": webSiteId() },
  });
}

export function articleJsonLd(input: {
  headline: string;
  description?: string;
  datePublished?: string;
  dateModified?: string;
  image?: string | string[];
  url: string;
  type?: "Article" | "BlogPosting";
  keywords?: string;
  authorName?: string;
  sources?: string[];
  wordCount?: number;
  articleSection?: string;
}) {
  const url = absolute(input.url);
  const images = (Array.isArray(input.image) ? input.image : input.image ? [input.image] : []).map(absolute);
  return compact({
    "@context": "https://schema.org",
    "@type": input.type || "Article",
    headline: input.headline,
    description: input.description,
    datePublished: input.datePublished,
    dateModified: input.dateModified || input.datePublished,
    image: images.length === 1 ? images[0] : images.length ? images : undefined,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    isPartOf: { "@id": webSiteId() },
    inLanguage: "en-US",
    author: articleAuthor(input.authorName || site.author),
    citation: citationUrls(input.sources),
    publisher: publisherOrganization(),
    keywords: input.keywords,
    wordCount: input.wordCount,
    articleSection: input.articleSection,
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
    isPartOf: { "@id": webSiteId() },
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

export function breadcrumbJsonLd(items: { name: string; url: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absolute(item.url),
    })),
  };
}

/** FAQPage built only from question headings and answers already visible on the page. */
export function faqPageJsonLd(input: { url: string; faqs: { question: string; answer: string }[] }) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    url: absolute(input.url),
    mainEntity: input.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };
}
