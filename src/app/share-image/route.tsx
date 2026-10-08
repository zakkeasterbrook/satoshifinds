import { ImageResponse } from "next/og";
import sharp from "sharp";
import { getPagePreview } from "../../lib/page-preview";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const route = url.searchParams.get("page");
  const preview = route ? getPagePreview(route) : undefined;
  if (!preview) return new Response("Page not found", { status: 404 });
  let source: string | undefined;
  let width = 0, height = 0;
  if (preview.image) {
    const imageUrl = new URL(preview.image, process.env.NEXT_PUBLIC_SITE_URL || url.origin);
    const response = await fetch(imageUrl, { cache: "no-store" });
    if (!response.ok) return new Response("Source image unavailable", { status: 502 });
    const original = Buffer.from(await response.arrayBuffer());
    // Convert a display copy only. The original scan remains untouched.
    const rendered = await sharp(original).rotate(preview.rotation || 0).resize({ width: 430, height: 470, fit: "inside" }).png().toBuffer({ resolveWithObject: true });
    source = `data:image/png;base64,${rendered.data.toString("base64")}`;
    width = rendered.info.width; height = rendered.info.height;
  }
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", background: "#f5f2e9", color: "#254536", padding: 40 }}>
      {source && <div style={{ display: "flex", width: 460, height: 550, background: "#e7ecde", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={source} alt={preview.title} width={width} height={height} />
      </div>}
      <div style={{ display: "flex", flexDirection: "column", width: source ? 620 : 1120, height: 550, marginLeft: source ? 40 : 0, justifyContent: "space-between" }}>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 24, fontWeight: 700 }}>satoshi finds</div>
          <div style={{ display: "flex", marginTop: 28, fontSize: 14, letterSpacing: 1.2, color: "#738065" }}>{preview.label.slice(0, 100)}</div>
          <div style={{ display: "flex", fontSize: source ? preview.title.length > 65 ? 34 : 44 : preview.title.length > 65 ? 50 : 72, fontWeight: 700, lineHeight: 1.12, letterSpacing: -1.2, marginTop: 20 }}>{preview.title}</div>
          <div style={{ display: "flex", fontSize: source ? 18 : 24, lineHeight: 1.5, color: "#66765a", marginTop: 22 }}>{preview.description.length > 170 ? `${preview.description.slice(0, 167)}…` : preview.description}</div>
          {preview.date && <div style={{ display: "flex", fontSize: 17, color: "#66765a", marginTop: 18 }}>{preview.date}</div>}
        </div>
        <div style={{ display: "flex", justifyContent: "space-between", paddingTop: 20, borderTop: "1px solid #bcc9ae", fontSize: 18 }}><span>Rare finds. Real history.</span><span>@satoshifinds</span></div>
      </div>
    </div>,
    { width: 1200, height: 630, headers: { "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800" } },
  );
}
