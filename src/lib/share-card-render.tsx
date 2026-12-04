import { readFile } from "node:fs/promises";
import path from "node:path";

import { ImageResponse } from "next/og";
import sharp from "sharp";

import { SHARE_SIZE } from "./share-card.mjs";
import type { ShareSpec } from "./share-card";

// Brand palette (dark collector look): ink green-black, cream type, antique gold accent.
const INK = "#09100d";
const PANEL = "#0f1b15";
const CREAM = "#f7f4e8";
const GOLD = "#e0b95c";
const LOGO_GREEN = "#224735";

const fontDir = path.join(process.cwd(), "src", "assets", "fonts");
let fontCache: Promise<{ name: string; data: Buffer; weight: 400 | 600 | 800 | 700; style: "normal" | "italic" }[]> | undefined;
function fonts() {
  fontCache ??= Promise.all([
    readFile(path.join(fontDir, "inter-latin-400-normal.woff")),
    readFile(path.join(fontDir, "inter-latin-600-normal.woff")),
    readFile(path.join(fontDir, "inter-latin-800-normal.woff")),
    readFile(path.join(fontDir, "playfair-display-latin-700-italic.woff")),
  ]).then(([r, s, x, p]) => [
    { name: "Inter", data: r, weight: 400 as const, style: "normal" as const },
    { name: "Inter", data: s, weight: 600 as const, style: "normal" as const },
    { name: "Inter", data: x, weight: 800 as const, style: "normal" as const },
    { name: "Playfair", data: p, weight: 700 as const, style: "italic" as const },
  ]);
  return fontCache;
}

type Loaded = { src: string; width: number; height: number };
async function loadImage(src: string, fit: { width: number; height: number; mode: "cover" | "inside" }): Promise<Loaded> {
  const file = path.join(process.cwd(), "public", ...src.replace(/^\//, "").split("/").map(decodeURIComponent));
  const out = await sharp(await readFile(file))
    .rotate()
    .resize({ width: fit.width, height: fit.height, fit: fit.mode, position: "attention" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer({ resolveWithObject: true });
  return { src: `data:image/jpeg;base64,${out.data.toString("base64")}`, width: out.info.width, height: out.info.height };
}

function Wordmark() {
  return (
    <div style={{ display: "flex", alignItems: "center" }}>
      <div style={{ display: "flex", width: 46, height: 46, borderRadius: 23, background: LOGO_GREEN, color: CREAM, alignItems: "center", justifyContent: "center", fontFamily: "Playfair", fontStyle: "italic", fontSize: 30, paddingBottom: 3 }}>
        s.
      </div>
      <div style={{ display: "flex", marginLeft: 14, fontFamily: "Playfair", fontStyle: "italic", fontSize: 34, color: CREAM }}>satoshi finds</div>
    </div>
  );
}

function titleSize(t: string, width: number, lines: number) {
  // Largest size that keeps the headline within `lines` lines (Inter 800 averages ~0.56em per character).
  for (const size of [84, 76, 68, 62, 56, 52, 48, 44, 40]) {
    const perLine = Math.floor(width / (size * 0.56));
    if (Math.ceil(t.length / perLine) <= lines) return size;
  }
  return 38;
}

function Footer({ right }: { right?: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", borderTop: `2px solid ${GOLD}`, paddingTop: 16, fontFamily: "Inter", fontWeight: 600, fontSize: 24, color: CREAM }}>
      <span>satoshifinds.org</span>
      {right ? <span style={{ color: GOLD }}>{right}</span> : <span style={{ color: GOLD }}>@satoshifinds</span>}
    </div>
  );
}

function PhotoCard({ spec, panel }: { spec: ShareSpec; panel: Loaded[] }) {
  const size = titleSize(spec.title, 540, spec.stat ? 3 : 4);
  const fan = panel.length > 1;
  return (
    <div style={{ display: "flex", width: "100%", height: "100%", background: `linear-gradient(135deg, ${PANEL} 0%, ${INK} 70%)`, position: "relative", color: CREAM, fontFamily: "Inter" }}>
      {/* right: licensed photo (or a fan of our own scans) */}
      <div style={{ display: "flex", position: "absolute", top: 0, right: 0, width: 640, height: 630, background: "#14231b", overflow: "hidden", alignItems: "center", justifyContent: "center" }}>
        {fan ? (
          panel.slice(0, 3).map((im, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={im.src} width={im.width} height={im.height} alt="" style={{ position: "absolute", top: [60, 80, 120][i], left: [60, 190, 330][i], transform: `rotate(${[-9, 3, 11][i]}deg)`, border: "6px solid #f7f4e8", borderRadius: 10, boxShadow: "0 18px 40px rgba(0,0,0,.55)" }} />
          ))
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={panel[0].src} width={640} height={630} alt="" style={{ objectFit: "cover" }} />
        )}
        <div style={{ display: "flex", position: "absolute", top: 0, left: 0, width: 300, height: 630, background: `linear-gradient(90deg, ${INK} 0%, rgba(9,16,13,0) 100%)` }} />
        {spec.credit ? (
          <div style={{ display: "flex", position: "absolute", right: 0, bottom: 0, padding: "6px 14px", background: "rgba(9,16,13,0.72)", fontSize: 14, color: "#d9d6c8" }}>{spec.credit}</div>
        ) : null}
        {spec.stat ? (
          <div style={{ display: "flex", flexDirection: "column", position: "absolute", right: 36, top: 44, maxWidth: 420, padding: "14px 22px", background: "rgba(9,16,13,0.88)", border: `2px solid ${GOLD}`, borderRadius: 14 }}>
            <div style={{ display: "flex", fontWeight: 800, fontSize: 66, lineHeight: 1.12, color: GOLD, letterSpacing: -2 }}>{spec.stat.value}</div>
            <div style={{ display: "flex", marginTop: 4, fontSize: 20, fontWeight: 600, lineHeight: 1.25, color: CREAM }}>{spec.stat.label}</div>
          </div>
        ) : null}
      </div>
      {/* left: brand + headline */}
      <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: 700, height: 630, padding: "48px 56px 44px 64px", position: "relative" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <Wordmark />
          <div style={{ display: "flex", marginTop: 34, fontSize: 20, fontWeight: 600, letterSpacing: 3, color: GOLD }}>{spec.kicker}</div>
          <div style={{ display: "flex", marginTop: 16, fontSize: size, fontWeight: 800, lineHeight: 1.04, letterSpacing: -1.5, maxWidth: 560 }}>{spec.title}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", width: 540 }}>
          <Footer />
        </div>
      </div>
    </div>
  );
}

function StatCard({ spec }: { spec: ShareSpec }) {
  const stat = spec.stat!;
  const num = Math.min(210, Math.floor(1070 / Math.max(3.4, stat.value.length * 0.66)));
  const size = titleSize(spec.title, 1070, 2);
  return (
    <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", width: "100%", height: "100%", padding: "44px 64px 40px", color: CREAM, fontFamily: "Inter", background: `radial-gradient(circle at 85% 18%, #1f3a2c 0%, ${INK} 62%)` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <Wordmark />
        <div style={{ display: "flex", fontSize: 20, fontWeight: 600, letterSpacing: 3, color: GOLD }}>{spec.kicker}</div>
      </div>
      <div style={{ display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", whiteSpace: "nowrap", fontSize: num, lineHeight: 1, fontWeight: 800, letterSpacing: -4, color: GOLD }}>{stat.value}</div>
        {stat.label ? <div style={{ display: "flex", marginTop: 10, fontSize: 32, fontWeight: 600, lineHeight: 1.2, maxWidth: 1000 }}>{stat.label}</div> : null}
        <div style={{ display: "flex", marginTop: 26, fontSize: size > 52 ? 52 : size, fontWeight: 800, lineHeight: 1.05, letterSpacing: -1, color: "#cfe0d2", maxWidth: 1070 }}>{spec.title}</div>
      </div>
      <Footer />
    </div>
  );
}

function PhotographicCover({ spec, photo }: { spec: ShareSpec; photo: Loaded }) {
  return <div style={{ display: "flex", width: "100%", height: "100%", background: "linear-gradient(130deg, #071426, #102b43)", color: "#f5f8fa", fontFamily: "Inter", position: "relative" }}>
    <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 44, top: 42, width: 365, height: 544, justifyContent: "space-between" }}>
      <div style={{ display: "flex", fontSize: 20, letterSpacing: 2, fontWeight: 600, color: "#9fd5ec" }}>SATOSHI FINDS</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ display: "flex", fontSize: 16, letterSpacing: 1.5, lineHeight: 1.5, color: "#9fd5ec" }}>THE COLLECTOR’S MUSEUM</div>
        <div style={{ display: "flex", fontSize: 61, fontWeight: 800, lineHeight: 1.04, letterSpacing: -2 }}>{spec.title}</div>
      </div>
      <div style={{ display: "flex", fontSize: 17, color: "#c1d5e2" }}>satoshifinds.org</div>
    </div>
    <div style={{ display: "flex", position: "absolute", left: 439, top: 57, width: 720, height: 480, alignItems: "center", justifyContent: "center", border: "1px solid #557289", borderRadius: 18, overflow: "hidden", background: "#071426" }}>
      {/* A complete licensed photograph, with no synthetic product details. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} width={photo.width} height={photo.height} alt="" />
    </div>
    <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 439, top: 551, width: 720, gap: 9 }}>
      <div style={{ display: "flex", fontSize: 17, fontWeight: 600, color: "#dcecf5" }}>{spec.photoLabel}</div>
      <div style={{ display: "flex", fontSize: 14, color: "#adc6d6" }}>{spec.credit}</div>
      <div style={{ display: "flex", fontSize: 12, color: "#adc6d6" }}>{/CC BY-SA/.test(spec.credit) ? "Share graphic: CC BY-SA 4.0 · creativecommons.org/licenses/by-sa/4.0" : "Photograph attribution and license: see the article."}</div>
    </div>
  </div>;
}

function PhotographCard({ spec, photo }: { spec: ShareSpec; photo: Loaded }) {
  const compactUrl = (url: string) => url.replace(/^https?:\/\/(?:www\.)?/, "").replace(/\/$/, "");
  // Keep the actual pack artwork prominent at phone-feed sizes. This is a
  // photographic crop; no package artwork, stamps or other details are generated.
  return <div style={{ display: "flex", width: "100%", height: "100%", background: "#091426", color: "#f7fafc", fontFamily: "Inter", position: "relative" }}>
    <div style={{ display: "flex", position: "absolute", left: 28, right: 28, top: 0, height: 80, alignItems: "center", justifyContent: "space-between" }}>
      <div style={{ display: "flex", fontSize: 43, fontWeight: 800, letterSpacing: -1.4 }}>{spec.title}</div>
      <div style={{ display: "flex", fontSize: 22, fontWeight: 600, color: "#b5e6fa" }}>satoshifinds.org</div>
    </div>
    <div style={{ display: "flex", position: "absolute", left: 0, top: 80, width: 1200, height: 480, overflow: "hidden" }}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={photo.src} width={photo.width} height={photo.height} alt="" style={{ position: "absolute", left: (1200 - photo.width) / 2, top: Math.round((480 - photo.height) * .68) }} />
    </div>
    <div style={{ display: "flex", flexDirection: "column", position: "absolute", left: 24, right: 24, top: 571, gap: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 18 }}>
        <span style={{ fontWeight: 600 }}>{spec.photoLabel}</span>
        <span style={{ color: "#c8dbe7" }}>{spec.credit}</span>
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, color: "#b5cbd9" }}>
        <span>Source: {compactUrl(spec.sourceUrl || "")}</span>
        <span>Share graphic: {compactUrl(spec.licenseUrl || "")}</span>
      </div>
    </div>
  </div>;
}

/** Render a card to a JPEG Response (1200x630, ~100-250 KB). Used at build time by the /share routes. */
export async function renderShareCard(spec: ShareSpec): Promise<Response> {
  if (spec.layout === "cover" && !spec.credit) {
    const file = path.join(process.cwd(), "public", spec.images[0].replace(/^\//, ""));
    const jpeg = await sharp(await readFile(file)).resize({ ...SHARE_SIZE, fit: "contain", background: "#04142d" }).jpeg({ quality: 90, mozjpeg: true, chromaSubsampling: "4:4:4" }).toBuffer();
    return new Response(new Uint8Array(jpeg), {
      headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
    });
  }
  let element;
  if (spec.layout === "photograph") {
    element = <PhotographCard spec={spec} photo={await loadImage(spec.images[0], { width: 1200, height: 1200, mode: "inside" })} />;
  } else if (spec.layout === "cover") {
    element = <PhotographicCover spec={spec} photo={await loadImage(spec.images[0], { width: 720, height: 480, mode: "inside" })} />;
  } else if (spec.layout === "photo") {
    const imgs = spec.images || [];
    const fan = imgs.length > 1;
    const panel = await Promise.all(imgs.map((s: string) => (fan ? loadImage(s, { width: 300, height: 420, mode: "inside" }) : loadImage(s, { width: 640, height: 630, mode: "cover" }))));
    element = <PhotoCard spec={spec} panel={panel} />;
  } else {
    element = <StatCard spec={spec} />;
  }
  const raw = Buffer.from(await new ImageResponse(element, { ...SHARE_SIZE, fonts: await fonts() }).arrayBuffer());
  const jpeg = await sharp(raw).jpeg({ quality: 88, mozjpeg: true, chromaSubsampling: "4:4:4" }).toBuffer();
  return new Response(new Uint8Array(jpeg), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" },
  });
}
