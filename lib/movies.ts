import type { Movie } from "@prisma/client";
import type { CastMember, Genre, MovieData, Person } from "./types";

// Country code -> display name (covers the common origins; falls back to code).
const COUNTRY_NAMES: Record<string, string> = {
  US: "United States",
  GB: "United Kingdom",
  FR: "France",
  DE: "Germany",
  IT: "Italy",
  ES: "Spain",
  JP: "Japan",
  KR: "South Korea",
  CN: "China",
  HK: "Hong Kong",
  IN: "India",
  CA: "Canada",
  AU: "Australia",
  NZ: "New Zealand",
  RU: "Russia",
  SE: "Sweden",
  DK: "Denmark",
  NO: "Norway",
  IE: "Ireland",
  MX: "Mexico",
  BR: "Brazil",
  AR: "Argentina",
  NL: "Netherlands",
  BE: "Belgium",
  PL: "Poland",
  TR: "Turkey",
  IR: "Iran",
  TH: "Thailand",
  ZA: "South Africa",
};

export function countryName(code: string | null): string {
  if (!code) return "Unknown";
  return COUNTRY_NAMES[code] ?? code;
}

function safeParse<T>(value: string | null | undefined, fallback: T): T {
  if (!value) return fallback;
  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

/** Convert a Prisma Movie row (with serialized JSON columns) to MovieData. */
export function toMovieData(row: Movie): MovieData {
  return {
    id: row.id,
    title: row.title,
    releaseDate: row.releaseDate,
    releaseYear: row.releaseYear,
    revenue: row.revenue && row.revenue > 0 ? row.revenue : null,
    originCountry: row.originCountry,
    posterPath: row.posterPath,
    popularity: row.popularity,
    director: safeParse<Person | null>(row.director, null),
    cast: safeParse<CastMember[]>(row.cast, []),
    genres: safeParse<Genre[]>(row.genres, []),
  };
}

export function tmdbPosterUrl(
  posterPath: string | null,
  size: "w92" | "w154" | "w185" | "w342" | "w500" = "w185"
): string | null {
  if (!posterPath) return null;
  return `https://image.tmdb.org/t/p/${size}${posterPath}`;
}
