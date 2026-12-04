import { describe, expect, it } from "vitest";
import { scoreBand } from "../src/colors";

describe("scoreBand", () => {
  it.each([
    [1, 1],
    [2, 1],
    [3, 2],
    [4, 2],
    [5, 3],
    [6, 3],
    [7, 4],
    [8, 4],
    [9, 5],
    [10, 5],
  ])("maps %d to band %d", (score, band) => {
    expect(scoreBand(score)).toBe(band);
  });

  it("maps fractional scores into the band they fall in", () => {
    expect(scoreBand(6.9)).toBe(4);
    expect(scoreBand(8.5)).toBe(5);
  });
});
