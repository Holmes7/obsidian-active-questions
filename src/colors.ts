export type ScoreBand = 1 | 2 | 3 | 4 | 5;

/**
 * Map a 1-10 score to a color band: 1-2 red, 3-4 orange, 5-6 amber,
 * 7-8 light green, 9-10 deep green.
 */
export function scoreBand(score: number): ScoreBand {
  if (score <= 2) return 1;
  if (score <= 4) return 2;
  if (score <= 6) return 3;
  if (score <= 8) return 4;
  return 5;
}
