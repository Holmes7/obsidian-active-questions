import type { App, TFile } from "obsidian";

/** True when a value is a usable 1-10 score. */
function usableScore(value: number): boolean {
  return Number.isFinite(value) && value >= 1 && value <= 10;
}

/**
 * Read one question's score from a file's cached frontmatter. Numbers and
 * numeric strings count; anything outside 1-10 is treated as unanswered.
 */
export function readScore(app: App, file: TFile, id: string): number | null {
  const cache = app.metadataCache.getFileCache(file);
  const record = cache?.frontmatter as Record<string, unknown> | undefined | null;
  const raw = record?.[id];
  const parsed = typeof raw === "string" ? Number(raw) : raw;
  return typeof parsed === "number" && usableScore(parsed) ? parsed : null;
}
