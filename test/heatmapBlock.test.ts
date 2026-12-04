import momentLib from "moment";
import { describe, expect, it } from "vitest";
import { TFile } from "obsidian";
import type { App } from "obsidian";
import { heatRange } from "../src/dates";
import type { SettingsHost } from "../src/settings";
import { collectCells } from "../src/heatmapBlock";

const host = { settings: { dailyNoteFolder: "daily-notes", dateFormat: "YYYY-MM-DD" } } as unknown as SettingsHost;

function appWith(paths: Record<string, TFile | null>, frontmatter: Record<string, unknown>): App {
  return {
    vault: { getAbstractFileByPath: (path: string) => paths[path] ?? null },
    metadataCache: { getFileCache: (file: TFile) => (file instanceof TFile ? { frontmatter } : undefined) },
  } as unknown as App;
}

describe("collectCells", () => {
  it("reads scores for days with a note and leaves the rest unanswered", () => {
    const file = new TFile();
    const range = heatRange(momentLib("2026-12-05"), 3);
    const app = appWith({ "daily-notes/2026-12-05.md": file }, { exercise: 7 });
    const cells = collectCells(app, host, "exercise", range);
    expect(cells).toHaveLength(3);
    expect(cells[0]?.score).toBeNull();
    expect(cells[1]?.score).toBeNull();
    expect(cells[2]?.score).toBe(7);
    expect(cells[2]?.file).toBe(file);
  });

  it("returns unanswered for days whose note is missing", () => {
    const cells = collectCells(appWith({}, {}), host, "exercise", heatRange(momentLib("2026-12-05"), 2));
    expect(cells.map((cell) => cell.score)).toEqual([null, null]);
  });
});
