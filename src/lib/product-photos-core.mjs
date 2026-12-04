// Partner product photos use their own provenance registry, never the editorial image ledger.
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DIGITS = /^\d+$/;
const record = (value) => typeof value === "object" && value !== null && !Array.isArray(value);
const text = (value) => typeof value === "string" && value.trim().length > 0;

function httpsUrl(value) {
  if (!text(value)) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password && !url.port ? url : undefined;
  } catch {
    return undefined;
  }
}

function officialEbayUrl(value) {
  const url = httpsUrl(value);
  return url && (url.hostname === "ebay.com" || url.hostname.endsWith(".ebay.com")) ? url : undefined;
}

function realDate(value) {
  if (!text(value) || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.valueOf()) && parsed.toISOString().slice(0, 10) === value;
}

function ebayIdentity(value) {
  const url = httpsUrl(value);
  if (!url || !["www.ebay.com", "ebay.com"].includes(url.hostname) || url.search || url.hash) return undefined;
  const match = url.pathname.match(/^\/(p|itm)\/(\d+)\/?$/);
  return match ? { kind: match[1], id: match[2] } : undefined;
}

function permissionProblems(registry) {
  const errors = [];
  if (!record(registry) || registry.version !== 1) errors.push("Product-photo registry must have version: 1.");
  const permission = record(registry?.permission) ? registry.permission : {};
  if (!officialEbayUrl(permission.sourceUrl)) errors.push("Product-photo permission needs its official HTTPS eBay source URL.");
  if (!realDate(permission.reviewedAt)) errors.push("Product-photo permission needs a real reviewedAt date (YYYY-MM-DD).");
  if (!realDate(permission.sourcePublishedAt)) errors.push("Product-photo permission needs the source article's publication date.");
  for (const field of ["program", "basis", "evidenceMethod"]) {
    if (!text(permission[field])) errors.push(`Product-photo permission needs ${field}.`);
  }
  return errors;
}

export function productPhotoRecordProblems(photo, label = photo?.id || "Unnamed product photo") {
  const errors = [];
  const fail = (message) => errors.push(`${label}: ${message}`);
  if (!record(photo)) return [`${label}: expected an object.`];
  if (!text(photo.id) || !ID.test(photo.id)) fail("id must be a lowercase canonical product identifier.");
  if (!Array.isArray(photo.aliases) || photo.aliases.some((id) => !text(id) || !ID.test(id))) fail("aliases must be a list of lowercase product identifiers.");
  for (const field of ["alt", "caption", "brand", "model", "variant"]) {
    if (!text(photo[field])) fail(`${field} must identify the pictured product.`);
  }
  if (photo.name !== undefined && !text(photo.name)) fail("name must be nonempty when supplied.");
  if (photo.destinationLabel !== undefined && (!text(photo.destinationLabel) || photo.destinationLabel.length > 100)) fail("destinationLabel must be a concise, explicit description of the linked offer.");
  for (const field of ["width", "height"]) {
    if (!Number.isInteger(photo[field]) || photo[field] <= 0 || photo[field] > 20000) fail(`${field} must be the measured positive image dimension.`);
  }
  if (!(photo.quantity === null || text(photo.quantity) || (Number.isFinite(photo.quantity) && photo.quantity > 0))) fail("quantity must be a positive count, an explicit quantity description, or null.");
  if (!realDate(photo.verificationDate)) fail("verificationDate must be a real YYYY-MM-DD date.");
  const image = httpsUrl(photo.src);
  // eBay catalog Stock photos also use the observed legacy /00/s/<encoded-size>/z/<id>/$_57.JPG form.
  // Accept only that original media path, alongside the established /images/ paths.
  const imagePath = image && (/^\/(?:thumbs\/)?images\//.test(image.pathname)
    || /^\/00\/s\/[A-Za-z0-9=]+\/z\/[A-Za-z0-9_~=-]+\/\$_\d+\.(?:jpe?g|png|webp)$/i.test(image.pathname));
  if (!image || image.hostname !== "i.ebayimg.com" || !imagePath || !/\.(?:jpe?g|png|webp)$/i.test(image.pathname)) {
    fail("src must be the original HTTPS i.ebayimg.com JPEG, PNG or WebP image URL.");
  }
  if (photo.modified === true) fail("partner images must remain unmodified.");
  if (photo.observedSha256 !== undefined && !/^[a-f0-9]{64}$/i.test(photo.observedSha256)) fail("observedSha256 must be a SHA-256 digest when recorded.");
  if (photo.imageBytes !== undefined && (!Number.isInteger(photo.imageBytes) || photo.imageBytes <= 0)) fail("imageBytes must be a positive integer when recorded.");

  const destination = ebayIdentity(photo.destinationUrl);
  const source = ebayIdentity(photo.sourceUrl);
  const kind = photo.sourceKind ?? "ebay-catalog";
  if (photo.catalogSearchQuery !== undefined && (kind !== "ebay-catalog" || !text(photo.catalogSearchQuery) || photo.catalogSearchQuery.length > 250)) {
    fail("catalogSearchQuery must be a concise keyword search for a reviewed catalog photo, never a tool-listing photo.");
  }
  if (kind === "ebay-catalog") {
    if (!text(photo.epid) || !DIGITS.test(photo.epid)) fail("catalog photos need the observed numeric epid.");
    if (destination?.kind !== "p" || destination.id !== photo.epid) fail("destinationUrl must be the exact canonical eBay /p/<epid> page, without tracking parameters.");
    if (source?.kind !== "p" || source.id !== photo.epid) fail("sourceUrl must identify the same eBay catalog product.");
    const evidence = record(photo.stockPhotoEvidence) ? photo.stockPhotoEvidence : {};
    const evidencePage = ebayIdentity(evidence.sourceUrl);
    if (!text(evidence.label) || evidence.label.toLowerCase().replace(/[^a-z]/g, "") !== "stockphoto") fail("stockPhotoEvidence must record the observed Stock photo label, with an English translation if needed.");
    if (evidencePage?.kind !== "p" || evidencePage.id !== photo.epid) fail("stockPhotoEvidence.sourceUrl must identify the same catalog product.");
    if (!text(evidence.identity)) fail("stockPhotoEvidence.identity must explain the checked image/model match.");
  } else if (kind === "ebay-tool-listing") {
    if (!text(photo.listingId) || !DIGITS.test(photo.listingId)) fail("tool photos need the observed numeric listingId.");
    if (destination?.kind !== "itm" || destination.id !== photo.listingId) fail("destinationUrl must be the exact canonical eBay /itm/<listingId> page, without tracking parameters.");
    if (source?.kind !== "itm" || source.id !== photo.listingId) fail("sourceUrl must identify the same eBay listing.");
    const evidence = record(photo.toolEvidence) ? photo.toolEvidence : {};
    if (!text(evidence.tool) || !/(?:ebay|epn)/i.test(evidence.tool)) fail("toolEvidence.tool must identify the authorized eBay/EPN tool or feed.");
    if (!officialEbayUrl(evidence.sourceUrl)) fail("toolEvidence.sourceUrl must record the official eBay tool/feed location.");
    if (!realDate(evidence.observedAt)) fail("toolEvidence.observedAt must record a real observation date.");
    if (evidence.listingId !== photo.listingId) fail("toolEvidence.listingId must match the displayed listing.");
    if (evidence.imageUrl !== photo.src) fail("toolEvidence.imageUrl must be the exact image URL returned for the listing.");
    if (evidence.destinationUrl !== photo.destinationUrl) fail("toolEvidence.destinationUrl must be the matching listing destination.");
  } else {
    fail("sourceKind must be ebay-catalog or ebay-tool-listing.");
  }
  return errors;
}

export function productPhotoRegistryProblems(registry) {
  const errors = permissionProblems(registry);
  if (!Array.isArray(registry?.photos)) return [...errors, "Product-photo registry needs a photos array."];
  const aliases = new Map();
  for (const [index, photo] of registry.photos.entries()) {
    errors.push(...productPhotoRecordProblems(photo, photo?.id || `Photo ${index + 1}`));
    if (!record(photo)) continue;
    for (const id of [photo.id, ...(Array.isArray(photo.aliases) ? photo.aliases : [])]) {
      if (!text(id)) continue;
      if (aliases.has(id)) errors.push(`${photo.id}: identifier/alias "${id}" is already used by ${aliases.get(id)}.`);
      else aliases.set(id, photo.id);
    }
  }
  return errors;
}

/** Rendering stays empty for an unapproved registry or an incomplete individual record. */
export function approvedProductPhotoRecords(registry) {
  if (permissionProblems(registry).length || !Array.isArray(registry?.photos)) return [];
  return registry.photos
    .filter((photo) => productPhotoRecordProblems(photo).length === 0)
    .map((photo) => ({ ...photo, sourceKind: photo.sourceKind ?? "ebay-catalog" }));
}
