import type { Metadata } from "next";
import CollectionHub from "../../components/CollectionHub";
import { pageMetadata } from "../../lib/page-metadata";
export const metadata: Metadata = pageMetadata({ title: "One Piece Collectible Research", description: "One Piece collectibles, unusual finds, and research reports from Satoshi Finds. Explore published reports as the collection grows.", path: "/one-piece" });
export default function OnePiecePage() { return <CollectionHub category="one-piece" name="One Piece" subtitle="Follow the story." description="A home for One Piece cards, collectible discoveries, and the questions behind them. Each documented find has room for its images, sources, and history." upcoming="One Piece reports are coming to Satoshi Finds. Published research will appear here, with a dedicated page for each documented story." />; }
