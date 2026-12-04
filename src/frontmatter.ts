import type { App, TFile } from "obsidian";

/** Read one question's score from a file's cached frontmatter. */
export function readScore(app: App, file: TFile, id: string): number | null {
  const cache = app.metadataCache.getFileCache(file);
  const record = cache?.frontmatter as Record<string, unknown> | undefined | null;
  const value = record?.[id];
  return typeof value === "number" ? value : null;
}
