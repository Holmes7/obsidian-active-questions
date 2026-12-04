import momentLib from "moment";
import { describe, expect, it } from "vitest";
import { TFile } from "obsidian";
import type { App } from "obsidian";
import { dailyNotePath } from "../src/dates";
import type { SettingsHost } from "../src/settings";
import { resolveTarget } from "../src/questionsBlock";

const host = { settings: { dailyNoteFolder: "daily-notes", dateFormat: "YYYY-MM-DD" } } as unknown as SettingsHost;

function appWith(paths: Record<string, TFile | null>): App {
  return {
    vault: { getAbstractFileByPath: (path: string) => paths[path] ?? null },
  } as unknown as App;
}

describe("resolveTarget", () => {
  it("binds to the host note when it is a daily note", () => {
    const file = new TFile();
    const app = appWith({ "daily-notes/2026-12-05.md": file });
    const target = resolveTarget(app, host, "daily-notes/2026-12-05.md");
    expect(target.date.format("YYYY-MM-DD")).toBe("2026-12-05");
    expect(target.file).toBe(file);
  });

  it("keeps the note's date when the file is missing", () => {
    const target = resolveTarget(appWith({}), host, "daily-notes/2026-12-05.md");
    expect(target.date.format("YYYY-MM-DD")).toBe("2026-12-05");
    expect(target.file).toBeNull();
  });

  it("falls back to today in any other note", () => {
    const today = new TFile();
    const todayPath = dailyNotePath("daily-notes", momentLib(), "YYYY-MM-DD");
    const app = appWith({ [todayPath]: today });
    const target = resolveTarget(app, host, "journal/weekly.md");
    expect(target.date.format("YYYY-MM-DD")).toBe(momentLib().format("YYYY-MM-DD"));
    expect(target.file).toBe(today);
  });

  it("reports a missing daily note for today", () => {
    const target = resolveTarget(appWith({}), host, "journal/weekly.md");
    expect(target.file).toBeNull();
  });
});
