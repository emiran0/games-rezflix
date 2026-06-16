// Minimal TMDb v3 API client + mapping helpers used by the seed script.

const TMDB_BASE = "https://api.themoviedb.org/3";

type TmdbListResult = { id: number; popularity: number };
type TmdbListResponse = { results: TmdbListResult[]; total_pages: number };

type TmdbMovieDetails = {
  id: number;
  title: string;
  release_date: string | null;
  revenue: number | null;
  poster_path: string | null;
  popularity: number;
  origin_country?: string[];
  production_countries?: { iso_3166_1: string; name: string }[];
  genres?: { id: number; name: string }[];
  credits?: {
    cast?: { id: number; name: string; order: number }[];
    crew?: { id: number; name: string; job: string }[];
  };
};

function apiKey(): string {
  const key = process.env.TMDB_API_KEY;
  if (!key) {
    throw new Error(
      "TMDB_API_KEY is not set. Add it to .env to run the seed script."
    );
  }
  return key;
}

async function tmdbGet<T>(path: string, params: Record<string, string> = {}): Promise<T> {
  const url = new URL(`${TMDB_BASE}${path}`);
  url.searchParams.set("api_key", apiKey());
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);

  const res = await fetch(url, { headers: { accept: "application/json" } });
  if (!res.ok) {
    throw new Error(`TMDb ${path} failed: ${res.status} ${res.statusText}`);
  }
  return (await res.json()) as T;
}

/** Fetch a page of a TMDb list endpoint (e.g. /movie/top_rated). */
export async function fetchMovieListPage(
  list: "top_rated" | "popular",
  page: number
): Promise<TmdbListResponse> {
  return tmdbGet<TmdbListResponse>(`/movie/${list}`, {
    language: "en-US",
    page: String(page),
  });
}

type TmdbSearchResult = {
  id: number;
  title: string;
  release_date: string | null;
  popularity: number;
};
type TmdbSearchResponse = { results: TmdbSearchResult[] };

/**
 * Resolve a movie title (optionally a release year) to a TMDb id.
 * Tries an exact year match first, then falls back to a yearless search.
 */
export async function searchMovieId(
  title: string,
  year?: number | null
): Promise<{ id: number; matchedTitle: string; matchedYear: number | null } | null> {
  const base: Record<string, string> = {
    query: title,
    include_adult: "false",
    language: "en-US",
  };

  const tryParams = year
    ? [{ ...base, primary_release_year: String(year) }, base]
    : [base];

  for (const params of tryParams) {
    const res = await tmdbGet<TmdbSearchResponse>("/search/movie", params);
    const hit = res.results[0];
    if (hit) {
      const matchedYear = hit.release_date
        ? Number(hit.release_date.slice(0, 4))
        : null;
      return { id: hit.id, matchedTitle: hit.title, matchedYear };
    }
  }
  return null;
}

/** Movie details + credits in a single request. */
export async function fetchMovieDetails(id: number): Promise<TmdbMovieDetails> {
  return tmdbGet<TmdbMovieDetails>(`/movie/${id}`, {
    language: "en-US",
    append_to_response: "credits",
  });
}

/** Shape ready to upsert into our Movie table (JSON columns serialized). */
export type SeedMovie = {
  id: number;
  title: string;
  releaseDate: string | null;
  releaseYear: number | null;
  revenue: number | null;
  originCountry: string | null;
  posterPath: string | null;
  popularity: number;
  director: string | null;
  cast: string;
  genres: string;
};

export function mapDetailsToSeed(d: TmdbMovieDetails): SeedMovie {
  const directorCrew = d.credits?.crew?.find((c) => c.job === "Director");
  const cast = (d.credits?.cast ?? [])
    .slice(0, 10)
    .map((c) => ({ id: c.id, name: c.name, order: c.order }));
  const genres = (d.genres ?? []).map((g) => ({ id: g.id, name: g.name }));
  const origin =
    d.origin_country?.[0] ?? d.production_countries?.[0]?.iso_3166_1 ?? null;
  const year = d.release_date ? Number(d.release_date.slice(0, 4)) : null;

  return {
    id: d.id,
    title: d.title,
    releaseDate: d.release_date || null,
    releaseYear: Number.isFinite(year) ? year : null,
    revenue: d.revenue && d.revenue > 0 ? d.revenue : null,
    originCountry: origin,
    posterPath: d.poster_path,
    popularity: d.popularity ?? 0,
    director: directorCrew
      ? JSON.stringify({ id: directorCrew.id, name: directorCrew.name })
      : null,
    cast: JSON.stringify(cast),
    genres: JSON.stringify(genres),
  };
}
