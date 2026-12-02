import type { Metadata } from "next";
import CollectionHub from "../../components/CollectionHub";
import { pageMetadata } from "../../lib/page-metadata";
export const metadata: Metadata = pageMetadata({ title: "SpongeBob Collectible Research", description: "SpongeBob cards, unusual collectibles, and research reports from Satoshi Finds. A growing home for documented discoveries.", path: "/spongebob" });
export default function SpongeBobPage() { return <CollectionHub category="spongebob" name="SpongeBob" subtitle="Look a little closer." description="Cards, promotional objects, unexpected finds, and the details worth documenting. A dedicated place for SpongeBob collectible research." upcoming="SpongeBob reports are coming to Satoshi Finds. This collection will grow with documented specimens, source material, and detailed reports." />; }
