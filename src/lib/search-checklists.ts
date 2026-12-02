import type { SearchEntry } from "./search-query";
import { makeSearchEntry } from "./search-query";

type ChecklistSetLike = {
  slug: string;
  title: string;
  description?: string;
  cards?: Array<{ name?: string; title?: string }>;
};

/**
 * Optional checklist source. PR #6 adds src/lib/checklists.ts and /checklists
 * routes. The specifier is computed at runtime so a missing module does not
 * fail typecheck or the production build; when the file is present (after a
 * merge and redeploy that includes both), sets are included in the index.
 */
export async function loadChecklistSearchEntries(): Promise<SearchEntry[]> {
  let sets: ChecklistSetLike[] = [];
  try {
    const specifier: string = "./checklists";
    const mod = (await import(specifier)) as { getChecklistSets?: () => ChecklistSetLike[] };
    sets = typeof mod.getChecklistSets === "function" ? mod.getChecklistSets() : [];
  } catch {
    return [];
  }

  return sets
    .filter((set) => set && typeof set.slug === "string" && typeof set.title === "string")
    .map((set) => {
      const names = (set.cards ?? [])
        .map((card) => card.name || card.title || "")
        .filter(Boolean);
      return makeSearchEntry({
        type: "checklist",
        id: `checklist:${set.slug}`,
        title: set.title,
        href: `/checklists/${encodeURIComponent(set.slug)}`,
        subtitle: names.length ? `${names.length} cards` : "Set checklist",
        q: `checklist set ${set.description ?? ""} ${names.join(" ")}`,
      });
    });
}
