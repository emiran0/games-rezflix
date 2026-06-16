// Shared domain types for movie data and guess comparisons.

export type Person = { id: number; name: string };
export type CastMember = { id: number; name: string; order: number };
export type Genre = { id: number; name: string };

/** A fully-parsed movie (JSON columns deserialized). */
export type MovieData = {
  id: number;
  title: string;
  releaseDate: string | null;
  releaseYear: number | null;
  revenue: number | null;
  originCountry: string | null;
  posterPath: string | null;
  popularity: number;
  director: Person | null;
  cast: CastMember[];
  genres: Genre[];
};

/** Lightweight shape used by the autocomplete search box. */
export type MovieSuggestion = {
  id: number;
  title: string;
  year: number | null;
};

export type CellState = "green" | "yellow" | "red" | "gray";
export type Arrow = "up" | "down" | null;

export type ScalarClue = {
  state: CellState;
  display: string;
  arrow: Arrow;
};

export type ChipClue = {
  label: string;
  state: CellState;
};

/** Result of comparing one guessed movie against the answer. */
export type GuessComparison = {
  movieId: number;
  title: string;
  posterPath: string | null;
  correct: boolean;
  releaseYear: ScalarClue;
  director: ScalarClue;
  cast: ChipClue[];
  genres: ChipClue[];
  revenue: ScalarClue;
  country: ScalarClue;
};
