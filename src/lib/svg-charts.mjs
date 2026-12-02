// Tiny dependency-free SVG helpers for ORIGINAL explainer graphics and price charts.
// Everything drawn here is ours: no card art, no logos, no third-party images.
export const PALETTE = { paper: "#f5f2e9", ink: "#253c2e", green: "#254c3a", muted: "#545f51", line: "#d5d9cb", accent: "#b85c32", yellow: "#dedba0", cream: "#fffaf0" };
const FONT = "Arial, Helvetica, sans-serif";
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
// unit: "usd" ($1,234), "count" (1,234), "pct" (97.5%), "yen" (¥1,234) or any other word, printed after the number ("26 days", "35 pt").
const fmt = (n, unit) => {
  if (unit === "usd") return "$" + Math.round(n).toLocaleString("en-US");
  if (unit === "yen") return "¥" + Math.round(n).toLocaleString("en-US");
  if (unit === "pct") return (Math.round(n * 10) / 10).toLocaleString("en-US") + "%";
  const v = Number.isInteger(n) ? n.toLocaleString("en-US") : (Math.round(n * 100) / 100).toLocaleString("en-US");
  return !unit || unit === "count" ? v : `${v} ${unit}`;
};

export function svgDoc(w, h, title, desc, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-labelledby="t d" font-family="${FONT}">\n<title id="t">${esc(title)}</title>\n<desc id="d">${esc(desc)}</desc>\n<rect width="${w}" height="${h}" fill="${PALETTE.paper}"/>\n${body}\n</svg>\n`;
}

export const text = (x, y, s, o = {}) =>
  `<text x="${x}" y="${y}" font-size="${o.size || 14}" fill="${o.fill || PALETTE.ink}" font-weight="${o.weight || 400}" text-anchor="${o.anchor || "start"}"${o.italic ? ' font-style="italic"' : ""}>${esc(s)}</text>`;

// Horizontal bar chart. spec: { title, subtitle, unit: "usd"|"count", bars: [{label, sublabel?, value, highlight?}], source, note }
export function barChartSvg(spec) {
  const W = 1000, left = 330, right = 150, top = 110, rowH = 56, barH = 30;
  const H = top + spec.bars.length * rowH + 100;
  const max = Math.max(...spec.bars.map((b) => b.value));
  const plot = W - left - right;
  let body = text(40, 48, spec.title, { size: 26, weight: 700, fill: PALETTE.green });
  if (spec.subtitle) body += text(40, 76, spec.subtitle, { size: 14, fill: PALETTE.muted });
  spec.bars.forEach((b, i) => {
    const y = top + i * rowH;
    const w = Math.max(3, (b.value / max) * plot);
    body += text(left - 14, y + 20, b.label, { anchor: "end", size: 15, weight: 600 });
    if (b.sublabel) body += text(left - 14, y + 38, b.sublabel, { anchor: "end", size: 12, fill: PALETTE.muted });
    body += `<rect x="${left}" y="${y}" width="${w.toFixed(1)}" height="${barH}" rx="2" fill="${b.highlight ? PALETTE.accent : PALETTE.green}"/>`;
    body += text(left + w + 10, y + 21, fmt(b.value, spec.unit), { size: 15, weight: 700 });
  });
  const base = H - 70;
  body += `<line x1="${left}" y1="${top - 12}" x2="${left}" y2="${top + spec.bars.length * rowH - 12}" stroke="${PALETTE.ink}" stroke-width="1.5"/>`;
  body += text(40, base + 8, spec.source, { size: 12, fill: PALETTE.muted });
  if (spec.note) body += text(40, base + 28, spec.note, { size: 12, fill: PALETTE.muted, italic: true });
  body += text(W - 40, H - 14, "Satoshi Finds · satoshifinds.org", { size: 11, anchor: "end", fill: PALETTE.muted });
  const desc = spec.bars.map((b) => `${b.label}${b.sublabel ? " (" + b.sublabel + ")" : ""}: ${fmt(b.value, spec.unit)}`).join("; ");
  return svgDoc(W, H, spec.title, `${spec.subtitle || ""} ${desc}. ${spec.source}`.trim(), body);
}

// Line chart for price history. spec: { title, subtitle, unit, points:[{x:"2026-01", y:123}], source }
export function lineChartSvg(spec) {
  const W = 1000, H = 520, L = 90, R = 40, T = 110, B = 110;
  const ys = spec.points.map((p) => p.y), min = 0, max = Math.max(...ys) * 1.1;
  const X = (i) => L + (spec.points.length === 1 ? 0 : (i / (spec.points.length - 1)) * (W - L - R));
  const Y = (v) => T + (1 - (v - min) / (max - min)) * (H - T - B);
  let body = text(40, 48, spec.title, { size: 26, weight: 700, fill: PALETTE.green });
  if (spec.subtitle) body += text(40, 76, spec.subtitle, { size: 14, fill: PALETTE.muted });
  for (let g = 0; g <= 4; g++) {
    const v = (max / 4) * g, y = Y(v);
    body += `<line x1="${L}" y1="${y}" x2="${W - R}" y2="${y}" stroke="${PALETTE.line}"/>` + text(L - 10, y + 4, fmt(v, spec.unit), { anchor: "end", size: 12, fill: PALETTE.muted });
  }
  body += `<polyline fill="none" stroke="${PALETTE.green}" stroke-width="3" points="${spec.points.map((p, i) => `${X(i).toFixed(1)},${Y(p.y).toFixed(1)}`).join(" ")}"/>`;
  spec.points.forEach((p, i) => {
    body += `<circle cx="${X(i).toFixed(1)}" cy="${Y(p.y).toFixed(1)}" r="4.5" fill="${PALETTE.accent}"/>`;
    body += text(X(i), H - B + 22, p.x, { anchor: "middle", size: 12, fill: PALETTE.muted });
  });
  body += text(40, H - 40, spec.source, { size: 12, fill: PALETTE.muted });
  body += text(W - 40, H - 14, "Satoshi Finds · satoshifinds.org", { size: 11, anchor: "end", fill: PALETTE.muted });
  return svgDoc(W, H, spec.title, `${spec.subtitle || ""} ${spec.points.map((p) => `${p.x}: ${fmt(p.y, spec.unit)}`).join("; ")}. ${spec.source}`.trim(), body);
}
