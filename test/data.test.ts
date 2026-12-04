import { describe, expect, it } from "vitest";
import {
  clampHistoryLength,
  HISTORY_DEFAULT,
  pickNonEmptyString,
  pickNumber,
  pickString,
  sanitizeQuestions,
  slugify,
  uniqueId,
} from "../src/data";

describe("slugify", () => {
  it("lowercases and dashes free text", () => {
    expect(slugify("Did I do my best at exercise?")).toBe("did-i-do-my-best-at-exercise");
  });

  it("collapses repeated separators", () => {
    expect(slugify("  Hello   World!  ")).toBe("hello-world");
  });

  it("returns an empty id for symbol-only text", () => {
    expect(slugify("***")).toBe("");
  });

  it("caps the id length", () => {
    expect(slugify("a".repeat(80))).toHaveLength(40);
  });
});

describe("uniqueId", () => {
  it("keeps a free base", () => {
    expect(uniqueId("piano", ["exercise"])).toBe("piano");
  });

  it("numbers a taken base", () => {
    expect(uniqueId("piano", ["piano"])).toBe("piano-2");
  });

  it("counts past existing suffixes", () => {
    expect(uniqueId("piano", ["piano", "piano-2"])).toBe("piano-3");
  });

  it("falls back for an empty base", () => {
    expect(uniqueId("", ["piano"])).toBe("question");
  });
});

describe("sanitizeQuestions", () => {
  it("falls back to defaults for unknown shapes", () => {
    const questions = sanitizeQuestions("junk");
    expect(questions.map((question) => question.id)).toEqual(["exercise", "piano", "work"]);
  });

  it("drops empty entries and slugs missing ids", () => {
    const questions = sanitizeQuestions([
      { id: "", text: "Did I do my best at sleep?" },
      { id: "", text: "" },
    ]);
    expect(questions).toEqual([{ id: "did-i-do-my-best-at-sleep", text: "Did I do my best at sleep?" }]);
  });

  it("makes duplicate ids unique", () => {
    const questions = sanitizeQuestions([
      { id: "x", text: "A" },
      { id: "x", text: "B" },
    ]);
    expect(questions.map((question) => question.id)).toEqual(["x", "x-2"]);
  });
});

describe("clampHistoryLength", () => {
  it("clamps below and above the range", () => {
    expect(clampHistoryLength(5)).toBe(14);
    expect(clampHistoryLength(200)).toBe(100);
  });

  it("rounds and keeps values inside the range", () => {
    expect(clampHistoryLength(30.6)).toBe(31);
    expect(clampHistoryLength(HISTORY_DEFAULT)).toBe(30);
  });
});

describe("pick helpers", () => {
  it("picks strings only", () => {
    expect(pickString(7, "x")).toBe("x");
    expect(pickString("y", "x")).toBe("y");
    expect(pickNonEmptyString("", "x")).toBe("x");
  });

  it("picks numbers only", () => {
    expect(pickNumber("7", 30)).toBe(30);
    expect(pickNumber(7, 30)).toBe(7);
  });
});
