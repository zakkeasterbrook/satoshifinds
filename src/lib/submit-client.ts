import { MAX_FILE_BYTES, inputType, readExifSummary, stripMetadata, type ExifSummary } from "./submit-core.mjs";

type PhotoRecord = { originalFilename: string; originalType: string; convertedToJpeg: boolean; exif: ExifSummary | null };

/**
 * Prepares one photo for upload in the browser:
 * - JPEG/PNG/WebP: metadata removed losslessly (EXIF incl. GPS, XMP, IPTC,
 *   comments, PNG text chunks); pixels untouched. JPEG orientation is kept.
 * - HEIC/HEIF, or a file the parser can't read: decoded by the browser and
 *   re-encoded as a high-quality JPEG (a canvas carries no metadata).
 */
export async function preparePhoto(file: File): Promise<{ blob: Blob; type: string; record: PhotoRecord }> {
  const type = inputType(file);
  const original = new Uint8Array(await file.arrayBuffer());
  // Camera make/model/dates (never GPS values) for the reviewer's authenticity check.
  const exif = readExifSummary(original);
  const record = (convertedToJpeg: boolean): PhotoRecord => ({ originalFilename: file.name, originalType: type, convertedToJpeg, exif });
  if (type !== "image/heic" && type !== "image/heif") {
    try {
      const { type: detected, bytes } = stripMetadata(original);
      const blob = new Blob([bytes as BlobPart], { type: detected });
      if (blob.size > MAX_FILE_BYTES) throw new Error(`${file.name} is over 25 MB.`);
      return { blob, type: detected, record: record(false) };
    } catch (error) {
      if ((error as Error).message.includes("25 MB")) throw error;
      // Fall through to a browser re-encode.
    }
  }
  const blob = await reencodeAsJpeg(file);
  if (blob.size > MAX_FILE_BYTES) throw new Error(`${file.name} is over 25 MB after conversion. Try a smaller photo.`);
  return { blob, type: "image/jpeg", record: record(true) };
}

async function reencodeAsJpeg(file: File): Promise<Blob> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`This browser can't read ${file.name}. On iPhone, set Camera › Formats to "Most Compatible", or export the photo as JPEG and try again.`);
  }
  const canvas = document.createElement("canvas");
  canvas.width = bitmap.width;
  canvas.height = bitmap.height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error(`We couldn't convert ${file.name}. Please upload a JPEG instead.`);
  context.drawImage(bitmap, 0, 0);
  bitmap.close();
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.92));
  if (!blob) throw new Error(`We couldn't convert ${file.name}. Please upload a JPEG instead.`);
  return blob;
}
