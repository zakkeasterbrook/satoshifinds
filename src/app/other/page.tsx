import type { Metadata } from "next";
import CollectionHub from "../../components/CollectionHub";
import { pageMetadata } from "../../lib/page-metadata";
export const metadata: Metadata = pageMetadata({ title: "Other Finds & Collectible Research", description: "Games, toys, pop culture collectibles, and unexpected discoveries. Explore research beyond the main collections at Satoshi Finds.", path: "/other" });
export default function OtherFindsPage() { return <CollectionHub category="other" name="Other Finds" subtitle="Curiosity keeps going." description="Games, toys, cards, pop culture, and whatever turns up next. Collecting doesn't stay in one category, and neither does the research." upcoming="More collections and reports are coming. Every documented find can have its own page here, with room for the images and evidence behind its story." />; }
