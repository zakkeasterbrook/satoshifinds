import type { Metadata } from "next";

import CollectionHub from "../../components/CollectionHub";
import { collectionHubMetadata } from "../../lib/categories";

export const revalidate = 3600;

export function generateMetadata(): Metadata {
  return collectionHubMetadata("other");
}

export default function OtherFindsPage() {
  return <CollectionHub category="other" />;
}
