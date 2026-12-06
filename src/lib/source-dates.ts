import { execFileSync } from "node:child_process";
import path from "node:path";

const cache = new Map<string, Date | undefined>();
let shallow: boolean | undefined;

/**
 * Vercel builds from a shallow clone, where every file's "last commit" is the
 * deploy commit. Those dates describe the build, not the content, so a shallow
 * (or missing) history means "no honest file date".
 */
function historyIsReliable(): boolean {
  if (shallow === undefined) {
    try {
      const out = execFileSync("git", ["rev-parse", "--is-shallow-repository"], {
        cwd: process.cwd(), encoding: "utf8", stdio: ["ignore", "pipe", "ignore"],
      }).trim();
      shallow = out !== "false";
    } catch {
      shallow = true;
    }
  }
  return !shallow;
}
const SRC_ROOT = path.join(process.cwd(), "src");
const DATA_ROOT = path.join(process.cwd(), "data");

function resolveSourcePath(relativePath: string): string {
  if (path.isAbsolute(relativePath)) return relativePath;
  const normalized = relativePath.replace(/\\/g, "/");
  if (normalized === "src" || normalized.startsWith("src/")) {
    return path.join(SRC_ROOT, normalized === "src" ? "" : normalized.slice(4));
  }
  if (normalized === "data" || normalized.startsWith("data/")) {
    return path.join(DATA_ROOT, normalized === "data" ? "" : normalized.slice(5));
  }
  throw new Error(`sourceLastModified path must be under src/ or data/: ${relativePath}`);
}

function fileLastModified(relativePath: string): Date | undefined {
  const filePath = resolveSourcePath(relativePath);
  if (!historyIsReliable()) return undefined;
  if (cache.has(filePath)) return cache.get(filePath);

  let date: Date | undefined;
  try {
    const iso = execFileSync(
      "git",
      ["log", "-1", "--format=%cI", "--", path.relative(process.cwd(), filePath) || filePath],
      {
        cwd: process.cwd(),
        encoding: "utf8",
        stdio: ["ignore", "pipe", "ignore"],
      },
    ).trim();
    if (iso) date = new Date(iso);
  } catch {
    // No git history for this path, or git is unavailable.
  }

  if (date && Number.isNaN(date.getTime())) date = undefined;
  cache.set(filePath, date);
  return date;
}

/** Latest commit date from git history for the given source files. Undefined when git has no date. */
export function sourceLastModified(...relativePaths: string[]): Date | undefined {
  const dates = relativePaths
    .map(fileLastModified)
    .filter((date): date is Date => date instanceof Date && !Number.isNaN(date.getTime()));
  if (dates.length === 0) return undefined;
  return new Date(Math.max(...dates.map((date) => date.getTime())));
}

/** Parse a content date such as 2026-10-07 or an ISO timestamp. Rejects free-text labels. */
export function parseContentDate(value?: string | null): Date | undefined {
  if (!value) return undefined;
  if (!/^\d{4}-\d{2}-\d{2}/.test(value.trim())) return undefined;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}
