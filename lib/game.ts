import { prisma } from "./prisma";
import { compare } from "./compare";
import { toMovieData } from "./movies";
import type { GuessComparison, MovieData } from "./types";

export async function getActiveGame(slug: string) {
  return prisma.game.findFirst({ where: { slug, active: true } });
}

export async function getMovieData(id: number): Promise<MovieData | null> {
  const row = await prisma.movie.findUnique({ where: { id } });
  return row ? toMovieData(row) : null;
}

/** Recompute clue rows for a list of previously-guessed movie ids. */
export async function comparisonsForGuessIds(
  ids: number[],
  answer: MovieData
): Promise<GuessComparison[]> {
  if (ids.length === 0) return [];
  const rows = await prisma.movie.findMany({ where: { id: { in: ids } } });
  const byId = new Map(rows.map((r) => [r.id, toMovieData(r)]));
  // Preserve guess order.
  return ids
    .map((id) => byId.get(id))
    .filter((m): m is MovieData => Boolean(m))
    .map((m) => compare(m, answer));
}

/** Minimal answer payload, only ever returned once a puzzle is finished. */
export function answerView(movie: MovieData) {
  return {
    id: movie.id,
    title: movie.title,
    year: movie.releaseYear,
    posterPath: movie.posterPath,
    director: movie.director?.name ?? null,
  };
}

export function parseGuessIds(serialized: string): number[] {
  try {
    const parsed = JSON.parse(serialized);
    return Array.isArray(parsed) ? parsed.filter((n) => typeof n === "number") : [];
  } catch {
    return [];
  }
}
