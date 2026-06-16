// Per-puzzle scoring. Pure functions — unit tested.

/** Fallback guess limit when a game doesn't specify one. */
export const MAX_GUESSES = 6;
const BASE_SCORE = 1000;
const PENALTY_PER_GUESS = 100;
const MIN_SOLVED_SCORE = 200;

/**
 * Score for a finished puzzle. Fewer guesses = more points.
 *   1 guess -> 1000 ... 8 guesses -> 300, never below 200. Unsolved -> 0.
 */
export function scoreFor(solved: boolean, guessCount: number): number {
  if (!solved) return 0;
  const raw = BASE_SCORE - (guessCount - 1) * PENALTY_PER_GUESS;
  return Math.max(MIN_SOLVED_SCORE, raw);
}
