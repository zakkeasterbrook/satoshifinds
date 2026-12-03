import registry from "../../data/product-photos.json";
import { buildAffiliateLink, withEbayPlacement } from "./affiliates";
import { approvedProductPhotoRecords } from "./product-photos-core.mjs";

export type ProductPhotoSourceKind = "ebay-catalog" | "ebay-tool-listing";

export type ProductPhotoRecord = {
  id: string;
  aliases: readonly string[];
  sourceKind: ProductPhotoSourceKind;
  name?: string;
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
  destinationLabel?: string;
  destinationUrl: string;
  sourceUrl: string;
  epid?: string;
  listingId?: string;
  brand: string;
  model: string;
  variant: string;
  quantity: number | string | null;
  verificationDate: string;
  stockPhotoEvidence?: unknown;
  toolEvidence?: unknown;
};

// Runtime and the build gate share the same source, identity and provenance checks.
const records = approvedProductPhotoRecords(registry) as ProductPhotoRecord[];

const byId = new Map<string, ProductPhotoRecord>();
const ambiguousIds = new Set<string>();
for (const photo of records) {
  for (const id of new Set([photo.id, ...photo.aliases])) {
    if (ambiguousIds.has(id)) continue;
    if (byId.has(id)) {
      byId.delete(id);
      ambiguousIds.add(id);
    } else {
      byId.set(id, photo);
    }
  }
}

export function getProductPhoto(id: string): ProductPhotoRecord | undefined {
  return byId.get(id.trim());
}

export function getProductPhotos(ids: readonly string[]): ProductPhotoRecord[] {
  const seen = new Set<string>();
  return ids.flatMap((id) => {
    const photo = getProductPhoto(id);
    if (!photo || seen.has(photo.id)) return [];
    seen.add(photo.id);
    return [photo];
  });
}

export function productPhotoLink(photo: ProductPhotoRecord, placement: string) {
  return withEbayPlacement(
    buildAffiliateLink("ebay", photo.destinationUrl),
    `product-photo-${placement}-${photo.id}`,
  );
}
