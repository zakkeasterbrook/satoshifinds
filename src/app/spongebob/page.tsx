import type { Metadata } from "next";

import CollectionHub from "../../components/CollectionHub";
import { collectionHubMetadata } from "../../lib/categories";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return collectionHubMetadata("spongebob");
}

export default function SpongeBobPage() {
  return <CollectionHub category="spongebob" />;
}
