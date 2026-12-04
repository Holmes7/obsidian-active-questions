import { describe, expect, it } from "vitest";
import { TFile } from "obsidian";
import type { App } from "obsidian";
import { readScore } from "../src/frontmatter";

const file = new TFile();

function appWithFrontmatter(frontmatter: Record<string, unknown> | null): App {
  const cache = frontmatter === null ? undefined : { frontmatter };
  return { metadataCache: { getFileCache: () => cache } } as unknown as App;
}

describe("readScore", () => {
  it("reads numbers", () => {
    expect(readScore(appWithFrontmatter({ exercise: 7 }), file, "exercise")).toBe(7);
  });

  it("reads numeric strings", () => {
    expect(readScore(appWithFrontmatter({ piano: "8" }), file, "piano")).toBe(8);
  });

  it("reads fractional scores", () => {
    expect(readScore(appWithFrontmatter({ work: 7.5 }), file, "work")).toBe(7.5);
  });

  it("treats words as unanswered", () => {
    expect(readScore(appWithFrontmatter({ work: "seven" }), file, "work")).toBeNull();
  });

  it("treats out-of-range values as unanswered", () => {
    expect(readScore(appWithFrontmatter({ work: 0 }), file, "work")).toBeNull();
    expect(readScore(appWithFrontmatter({ work: 11 }), file, "work")).toBeNull();
  });

  it("treats missing keys and missing frontmatter as unanswered", () => {
    expect(readScore(appWithFrontmatter({}), file, "work")).toBeNull();
    expect(readScore(appWithFrontmatter(null), file, "work")).toBeNull();
  });
});
