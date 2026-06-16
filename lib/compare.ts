import { countryName } from "./movies";
import type {
  ChipClue,
  GuessComparison,
  MovieData,
  ScalarClue,
} from "./types";

/** Tunable thresholds for clue coloring (per-game overridable later). */
export const COMPARE_CONFIG = {
  /** Within this many years of the answer -> yellow (0 -> green). */
  yearCloseWithinYears: 5,
  /** Within this revenue %-distance -> green. */
  revenueGreenPct: 0.05,
  /** Within this revenue %-distance -> yellow (beyond -> red). */
  revenueYellowPct: 0.15,
  /** How many top-billed actors to show per guess. */
  castCount: 4,
  /** How many genres to show per guess. */
  genreCount: 3,
};

function formatRevenue(value: number | null): string {
  if (!value || value <= 0) return "Unknown";
  if (value >= 1_000_000_000)
    return `$${(value / 1_000_000_000).toFixed(2)}B`;
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(1)}M`;
  if (value >= 1_000) return `$${(value / 1_000).toFixed(0)}K`;
  return `$${value}`;
}

function compareYear(guess: MovieData, answer: MovieData): ScalarClue {
  const g = guess.releaseYear;
  const a = answer.releaseYear;
  if (g == null || a == null) {
    return { state: "gray", display: g != null ? String(g) : "—", arrow: null };
  }
  const diff = Math.abs(g - a);
  if (diff === 0) return { state: "green", display: String(g), arrow: null };
  if (diff <= COMPARE_CONFIG.yearCloseWithinYears)
    return { state: "yellow", display: String(g), arrow: null };
  // Far apart: red + arrow pointing toward the answer.
  return { state: "red", display: String(g), arrow: a > g ? "up" : "down" };
}

function compareDirector(guess: MovieData, answer: MovieData): ScalarClue {
  const g = guess.director;
  const a = answer.director;
  if (!g) return { state: "gray", display: "Unknown", arrow: null };
  if (!a) return { state: "gray", display: g.name, arrow: null };
  return {
    state: g.id === a.id ? "green" : "red",
    display: g.name,
    arrow: null,
  };
}

function compareCast(guess: MovieData, answer: MovieData): ChipClue[] {
  const answerIds = new Set(answer.cast.map((c) => c.id));
  return [...guess.cast]
    .sort((x, y) => x.order - y.order)
    .slice(0, COMPARE_CONFIG.castCount)
    .map((c) => ({
      label: c.name,
      state: answerIds.has(c.id) ? "green" : "red",
    }));
}

function compareGenres(guess: MovieData, answer: MovieData): ChipClue[] {
  const answerIds = new Set(answer.genres.map((g) => g.id));
  return guess.genres.slice(0, COMPARE_CONFIG.genreCount).map((g) => ({
    label: g.name,
    state: answerIds.has(g.id) ? "green" : "red",
  }));
}

function compareRevenue(guess: MovieData, answer: MovieData): ScalarClue {
  const g = guess.revenue;
  const a = answer.revenue;
  if (!g || !a) {
    return { state: "gray", display: formatRevenue(g), arrow: null };
  }
  const pct = Math.abs(g - a) / a;
  if (pct <= COMPARE_CONFIG.revenueGreenPct)
    return { state: "green", display: formatRevenue(g), arrow: null };
  if (pct <= COMPARE_CONFIG.revenueYellowPct)
    return { state: "yellow", display: formatRevenue(g), arrow: null };
  return { state: "red", display: formatRevenue(g), arrow: a > g ? "up" : "down" };
}

function compareCountry(guess: MovieData, answer: MovieData): ScalarClue {
  const g = guess.originCountry;
  const a = answer.originCountry;
  if (!g) return { state: "gray", display: "Unknown", arrow: null };
  if (!a) return { state: "gray", display: countryName(g), arrow: null };
  return {
    state: g === a ? "green" : "red",
    display: countryName(g),
    arrow: null,
  };
}

/**
 * Compare a guessed movie against the answer, producing all colored clues.
 * Pure function — no IO. The answer is never derivable from the output beyond
 * the clues themselves (and `correct` only when the guess actually matches).
 */
export function compare(guess: MovieData, answer: MovieData): GuessComparison {
  return {
    movieId: guess.id,
    title: guess.title,
    posterPath: guess.posterPath,
    correct: guess.id === answer.id,
    releaseYear: compareYear(guess, answer),
    director: compareDirector(guess, answer),
    cast: compareCast(guess, answer),
    genres: compareGenres(guess, answer),
    revenue: compareRevenue(guess, answer),
    country: compareCountry(guess, answer),
  };
}
