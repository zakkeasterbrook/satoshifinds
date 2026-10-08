import { ImageResponse } from "next/og";
export const alt = "Satoshi Finds — Rare Finds. Real History.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default function Image() { return new ImageResponse(<div style={{ width: "100%", height: "100%", background: "#f5f2e9", color: "#233c2e", padding: "64px 72px", display: "flex", flexDirection: "column", justifyContent: "space-between" }}><div style={{ display: "flex", fontSize: 32, fontWeight: 700 }}>satoshi finds</div><div style={{ display: "flex", fontSize: 90, lineHeight: 1.05, letterSpacing: -4, fontWeight: 700, maxWidth: 1000 }}>Rare finds. Real history.</div><div style={{ display: "flex", justifyContent: "space-between", paddingTop: 28, borderTop: "2px solid #bcc7b4", fontSize: 22 }}><span>INDEPENDENT COLLECTIBLE RESEARCH</span><span>@satoshifinds</span></div></div>, size); }
