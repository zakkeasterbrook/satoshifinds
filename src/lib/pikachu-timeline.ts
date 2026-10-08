import type { Card } from "./pikachu";

export const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

/** Read only the precision already present in a record. Never invent a day. */
export function timelineDate(card: Pick<Card, "date" | "year">) {
  const text = card.date.trim().toUpperCase();
  let month: number | null = null;
  let day: number | null = null;
  const iso = text.match(/^(\d{4})-(\d{2})(?:-(\d{2}))?/);
  const namedDay = text.match(/^(\d{1,2})\s+([A-Z]{3,9})\s+(\d{4})/);
  const namedMonth = text.match(/^([A-Z]{3,9})(?:[–-][A-Z]{3,9})?\s+(\d{4})/);
  if (iso && Number(iso[1]) === card.year) {
    month = Number(iso[2]);
    day = iso[3] ? Number(iso[3]) : null;
  } else if (namedDay && Number(namedDay[3]) === card.year) {
    month = MONTHS.findIndex(value => value.toUpperCase().startsWith(namedDay[2])) + 1;
    day = Number(namedDay[1]);
  } else if (namedMonth && Number(namedMonth[2]) === card.year) {
    month = MONTHS.findIndex(value => value.toUpperCase().startsWith(namedMonth[1])) + 1;
  }
  if (month === null || month < 1 || month > 12 || (day !== null && (day < 1 || day > 31))) {
    month = null;
    day = null;
  }
  const hasWindow = text.includes("–") || /^\d{4}-\d{2}-\d{2}-/.test(text);
  let label = month === null ? "Timing unresolved" : hasWindow ? "Recorded window" : day === null ? "Month recorded" : "Date recorded";
  if (/ANNOUNC/.test(text)) label = "Announcement";
  else if (/AWARD|FINALS/.test(text)) label = "Award context";
  else if (/INSERT CONTEXT/.test(text)) label = "Insert context";
  else if (/REPORTED DISTRIBUTION/.test(text)) label = "Reported distribution";
  else if (/ISSUE DATE/.test(text)) label = "Issue date";
  else if (/LATER PRINT/.test(text)) label = "Printing context";
  else if (/ERROR|PRINT CONTEXT|CONTEXT/.test(text)) label = "Production context";
  return { month, day, label, hasWindow };
}

export function sortTimeline(input: Card[]): Card[] {
  return [...input].sort((a, b) => {
    const first = timelineDate(a);
    const second = timelineDate(b);
    return a.year - b.year || (first.month ?? 13) - (second.month ?? 13) || (first.day ?? 0) - (second.day ?? 0);
  });
}
