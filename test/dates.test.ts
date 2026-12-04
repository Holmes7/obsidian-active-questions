import momentLib from "moment";
import { describe, expect, it } from "vitest";

import { dailyNotePath, heatRange, noteStem, parseNoteDate, resolveBlockDate } from "../src/dates";

describe("parseNoteDate", () => {
  it("parses a matching filename", () => {
    const date = parseNoteDate("2026-12-05", "YYYY-MM-DD");
    expect(date?.format("YYYY-MM-DD")).toBe("2026-12-05");
  });

  it("rejects a partial match", () => {
    expect(parseNoteDate("2026-12-5", "YYYY-MM-DD")).toBeNull();
  });

  it("rejects non-dates", () => {
    expect(parseNoteDate("meeting-notes", "YYYY-MM-DD")).toBeNull();
  });

  it("supports other formats", () => {
    const date = parseNoteDate("05.12.2026", "DD.MM.YYYY");
    expect(date?.date()).toBe(5);
    expect(date?.month()).toBe(11);
  });
});

describe("noteStem", () => {
  it("strips the folder and extension", () => {
    expect(noteStem("daily-notes/2026-12-05.md")).toBe("2026-12-05");
  });

  it("keeps names without an extension", () => {
    expect(noteStem("projects/ideas")).toBe("ideas");
  });
});

describe("dailyNotePath", () => {
  it("builds the path inside the folder", () => {
    expect(dailyNotePath("daily-notes", momentLib("2026-12-05"), "YYYY-MM-DD")).toBe("daily-notes/2026-12-05.md");
  });

  it("trims trailing slashes and supports the vault root", () => {
    expect(dailyNotePath("daily-notes/", momentLib("2026-12-05"), "YYYY-MM-DD")).toBe("daily-notes/2026-12-05.md");
    expect(dailyNotePath("", momentLib("2026-12-05"), "YYYY-MM-DD")).toBe("2026-12-05.md");
  });

  it("normalizes the folder the user typed", () => {
    expect(dailyNotePath("daily-notes\\", momentLib("2026-12-05"), "YYYY-MM-DD")).toBe("daily-notes/2026-12-05.md");
    expect(dailyNotePath("/daily-notes//", momentLib("2026-12-05"), "YYYY-MM-DD")).toBe("daily-notes/2026-12-05.md");
  });
});

describe("resolveBlockDate", () => {
  it("binds to the host daily note's date", () => {
    expect(resolveBlockDate("daily-notes/2026-12-05.md", "YYYY-MM-DD").format("YYYY-MM-DD")).toBe("2026-12-05");
  });

  it("falls back to today in any other note", () => {
    expect(resolveBlockDate("journal/weekly.md", "YYYY-MM-DD").format("YYYY-MM-DD")).toBe(
      momentLib().format("YYYY-MM-DD"),
    );
  });
});

describe("heatRange", () => {
  it("spans the given number of days ending at end", () => {
    const range = heatRange(momentLib("2026-12-05"), 14);
    expect(range).toHaveLength(14);
    expect(range[0]?.format("YYYY-MM-DD")).toBe("2026-11-22");
    expect(range[13]?.format("YYYY-MM-DD")).toBe("2026-12-05");
  });
});
