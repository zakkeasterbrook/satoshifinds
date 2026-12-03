import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";

const parser = unified().use(remarkParse).use(remarkGfm);
const textOf = (node) => node.value ?? (node.children || []).map(textOf).join("");

/** Keep source offsets so exhibits cannot silently discard surrounding prose. */
export function articleBlocks(content) {
  return parser.parse(content).children.map((node) => ({
    type: node.type,
    text: textOf(node),
    start: node.position.start.offset,
    end: node.position.end.offset,
    node,
  }));
}

export function anchorOffset(blocks, anchor, label) {
  const matches = blocks.filter((block) => anchor.kind === "after-paragraph"
    ? block.type === "paragraph" && block.text.startsWith(anchor.match)
    : block.type === "heading" && block.text === anchor.match);
  if (matches.length !== 1) throw new Error(`Visual exhibit ${label}: expected one anchor, found ${matches.length}: ${anchor.match}`);
  return anchor.kind === "before-heading" ? matches[0].start : matches[0].end;
}

/** Read existing sourced tables as profiles, without maintaining a second manuscript. */
export function cardProfiles(blocks, kind) {
  const header = kind === "holo" ? "Number and cardA reason to look closer" : "CardWhat its original rule doesWhy it helps explain the set";
  const table = blocks.find((block) => block.type === "table" && textOf(block.node.children[0]) === header);
  if (!table) return undefined;
  const rows = table.node.children.slice(1).map((row) => {
    const cells = row.children;
    const link = cells[0].children.find((node) => node.type === "link");
    if (!link) throw new Error(`Missing source link in ${kind} profile`);
    const label = textOf(link);
    const number = Number(link.url.match(/base1-(\d+)$/)?.[1]);
    if (!number) throw new Error(`Unrecognized card source in ${kind} profile: ${link.url}`);
    const name = kind === "holo" ? label.replace(/^\d+\s*·\s*/, "") : label.replace(/\s+\d+$/, "");
    return kind === "holo"
      ? { number, name, sourceUrl: link.url, description: textOf(cells[1]) }
      : { number, name, sourceUrl: link.url, rule: textOf(cells[1]), why: textOf(cells[2]) };
  });
  const expected = kind === "holo" ? 16 : 8;
  if (rows.length !== expected || new Set(rows.map((row) => row.number)).size !== expected) throw new Error(`Incomplete ${kind} profiles`);
  return { start: table.start, end: table.end, rows };
}

/** Insertions leave all bytes intact; a replacement must identify its exact source range. */
export function interleaveArticle(content, inserts, replacements = []) {
  const events = [
    ...inserts.map((insert) => ({ ...insert, end: insert.start })),
    ...replacements,
  ].sort((a, b) => a.start - b.start || a.end - b.end);
  const segments = [];
  let cursor = 0;
  for (const event of events) {
    if (event.start < cursor || event.end > content.length) throw new Error(`Overlapping article visual: ${event.id}`);
    if (event.start > cursor) segments.push({ kind: "prose", content: content.slice(cursor, event.start) });
    segments.push(event);
    cursor = event.end;
  }
  if (cursor < content.length) segments.push({ kind: "prose", content: content.slice(cursor) });
  return segments;
}
