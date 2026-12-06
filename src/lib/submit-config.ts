// Environment checks for photo submissions, kept free of storage imports so
// static pages can read them without pulling the Blob SDK into their trace.
const localStore = !process.env.VERCEL && process.env.SUBMIT_LOCAL_STORE ? process.env.SUBMIT_LOCAL_STORE : "";

export function storageMode(): "blob" | "local" | null {
  if (process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID) return "blob";
  if (localStore) return "local";
  return null;
}

export function reviewToken() {
  const token = process.env.REVIEW_TOKEN || "";
  return token.length >= 16 ? token : "";
}

/** Submissions open only when storage exists and someone can review them. */
export function submissionsEnabled() {
  return Boolean(storageMode() && reviewToken());
}

export const reviewEnabled = submissionsEnabled;
