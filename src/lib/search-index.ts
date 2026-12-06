import { getVisibleBlogPosts } from "./blog";
import { getCardSearchIndex } from "./card-index";
import { loadChecklistSearchEntries } from "./search-checklists";
import { makeSearchEntry, type SearchEntry, type SearchIndexResponse, type SearchType } from "./search-query";

export async function buildSearchIndex(): Promise<SearchIndexResponse> {
  const posts = getVisibleBlogPosts().map((post) =>
    makeSearchEntry({
      type: "post",
      id: `post:${post.slug}`,
      title: post.title,
      href: `/blog/${encodeURIComponent(post.slug)}`,
      subtitle: [post.date, ...post.tags].filter(Boolean).join(" · "),
      q: `${post.description} ${post.tags.join(" ")}`,
    }),
  );

  const entries: SearchEntry[] = [
    ...[
      {type:"tool" as const,id:"tool:population",title:"Population report worksheet",href:"/tools/population",subtitle:"PSA census shares and dated comparisons",q:"grading pop rarity sample"},
      {type:"tool" as const,id:"tool:buying-cost",title:"Total purchase cost calculator",href:"/tools/buying-cost",subtitle:"Buyer’s premium, shipping, tax and maximum bid",q:"budget bid auction price"},
      {type:"tool" as const,id:"tool:data",title:"Pikachu archive data and downloads",href:"/data",subtitle:"Complete CSV, JSON and source-linked index",q:"data research counts statistics"},
      {type:"tool" as const,id:"tool:buying-guides",title:"Pokémon card buying guides",href:"/buying-guides",subtitle:"Protection, binders, gifts and collecting decisions",q:"buy shop sleeves supplies"},
      {type:"tool" as const,id:"tool:shop",title:"Shop live eBay listings",href:"/shop",subtitle:"Graded cards and sealed product: Pokémon, One Piece, sports, Magic, Yu-Gi-Oh, Lorcana, Star Wars",q:"shop buy ebay pokemon one piece sports cards magic mtg yugioh lorcana star wars marvel graded sealed booster box etb"},{type:"tool" as const,id:"tool:collector-supplies",title:"Collector supplies & gift picks",href:"/collector-supplies",subtitle:"Product photos, retailer comparisons and buying guides",q:"supplies gifts sleeves holders grading binders storage battle academy"},
    ],
    makeSearchEntry({type:"checklist",id:"checklist:luffy-files",title:"The Luffy Files · Monkey D. Luffy card archive",href:"/luffy-files",subtitle:"Vintage Bandai, promos and modern One Piece card printings",q:"luffey ruffy monkey d luffy one piece scans carddass hyper battle panini bandai manga gear 5 jump festa luffytaro"}),
    ...getCardSearchIndex(),
    ...posts,
    ...(await loadChecklistSearchEntries()),
  ];

  const counts = entries.reduce(
    (summary, entry) => {
      summary[entry.type] += 1;
      return summary;
    },
    { card: 0, post: 0, checklist: 0, tool: 0 } as Record<SearchType, number>,
  );

  return { generatedAt: new Date().toISOString(), entries, counts };
}
