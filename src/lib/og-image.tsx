import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";
import sharp from "sharp";

export const ogSize = { width: 1200, height: 630 };
export const ogContentType = "image/jpeg";

export type OgImageProps = {
  title: string;
  label: string;
  description?: string;
  image?: string;
  rotation?: number;
  date?: string;
};

type LoadedImage = { src: string; width: number; height: number };

function publicFile(src: string): string | undefined {
  if (!src.startsWith("/") || src.startsWith("//")) return;
  const publicDir = path.resolve(process.cwd(), "public");
  let relative: string;
  try {
    relative = src
      .slice(1)
      .split("/")
      .map((segment) => decodeURIComponent(segment))
      .join(path.sep);
  } catch {
    return;
  }
  const filePath = path.resolve(publicDir, relative);
  if (filePath !== publicDir && !filePath.startsWith(publicDir + path.sep)) return;
  if (!existsSync(filePath)) return;
  return filePath;
}

async function loadCardImage(src?: string, rotation?: number): Promise<LoadedImage | undefined> {
  if (!src) return;
  const filePath = publicFile(src);
  if (!filePath) return;
  try {
    const rendered = await sharp(await readFile(filePath))
      .rotate(rotation || 0)
      .resize({ width: 280, height: 320, fit: "inside" })
      .jpeg({ quality: 72, mozjpeg: true })
      .toBuffer({ resolveWithObject: true });
    return {
      src: `data:image/jpeg;base64,${rendered.data.toString("base64")}`,
      width: rendered.info.width,
      height: rendered.info.height,
    };
  } catch {
    return;
  }
}

function clip(text: string, limit: number): string {
  const trimmed = text.trim();
  if (trimmed.length <= limit) return trimmed;
  return `${trimmed.slice(0, limit - 1).trimEnd()}…`;
}

export async function finalizeOgResponse(image: ImageResponse, cacheHeaders?: string) {
  const raw = Buffer.from(await image.arrayBuffer());
  const compressed = await sharp(raw)
    .jpeg({ quality: 70, mozjpeg: true, chromaSubsampling: "4:2:0" })
    .toBuffer();
  return new Response(new Uint8Array(compressed), {
    headers: {
      "Content-Type": ogContentType,
      "Cache-Control": cacheHeaders || "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
    },
  });
}

export async function ogImageResponse({ title, label, description, image, rotation, date }: OgImageProps) {
  const source = await loadCardImage(image, rotation);
  const heading = clip(title, 120);
  const dek = description ? clip(description, 170) : "";
  const kicker = clip(label, 100);
  const titleSize = source ? (heading.length > 65 ? 34 : 44) : heading.length > 65 ? 50 : 72;

  return finalizeOgResponse(
    new ImageResponse(
      (
        <div
          style={{
            display: "flex",
            width: "100%",
            height: "100%",
            background: "#f5f2e9",
            color: "#254536",
            padding: 40,
          }}
        >
          {source ? (
            <div
              style={{
                display: "flex",
                width: 360,
                height: 550,
                background: "#e7ecde",
                alignItems: "center",
                justifyContent: "center",
                flexShrink: 0,
              }}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={source.src} alt={heading} width={source.width} height={source.height} />
            </div>
          ) : null}
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              width: source ? 720 : 1120,
              height: 550,
              marginLeft: source ? 40 : 0,
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", flexDirection: "column" }}>
              <div style={{ display: "flex", fontSize: 24, fontWeight: 700 }}>satoshi finds</div>
              <div style={{ display: "flex", marginTop: 28, fontSize: 14, letterSpacing: 1.2, color: "#738065" }}>
                {kicker}
              </div>
              <div
                style={{
                  display: "flex",
                  fontSize: titleSize,
                  fontWeight: 700,
                  lineHeight: 1.12,
                  letterSpacing: -1.2,
                  marginTop: 20,
                }}
              >
                {heading}
              </div>
              {dek ? (
                <div style={{ display: "flex", fontSize: source ? 18 : 24, lineHeight: 1.5, color: "#66765a", marginTop: 22 }}>
                  {dek}
                </div>
              ) : null}
              {date ? (
                <div style={{ display: "flex", fontSize: 17, color: "#66765a", marginTop: 18 }}>
                  {date}
                </div>
              ) : null}
            </div>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                paddingTop: 20,
                borderTop: "1px solid #bcc9ae",
                fontSize: 18,
              }}
            >
              <span>Rare finds. Real history.</span>
              <span>@satoshifinds</span>
            </div>
          </div>
        </div>
      ),
      ogSize,
    ),
  );
}
