/**
 * Seed the Movie pool from TMDb and ensure the first Game exists.
 *
 *   npm run seed                 # defaults: 12 top_rated pages + 8 popular pages
 *   npm run seed -- --rated 20 --popular 10
 *
 * Top-rated movies become the daily-answer pool (eligibleForDaily = true).
 * Popular movies are added to widen the guessable/autocomplete set.
 * Requires TMDB_API_KEY in .env.
 */
import "dotenv/config";
import { prisma } from "../lib/prisma";
import {
  fetchMovieDetails,
  fetchMovieListPage,
  mapDetailsToSeed,
} from "../lib/tmdb";

function arg(name: string, fallback: number): number {
  const i = process.argv.indexOf(`--${name}`);
  if (i >= 0 && process.argv[i + 1]) {
    const n = Number(process.argv[i + 1]);
    if (Number.isFinite(n)) return n;
  }
  return fallback;
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function ensureGame() {
  await prisma.game.upsert({
    where: { slug: "popular-movies" },
    update: {},
    create: {
      slug: "popular-movies",
      name: "Popular Movies",
      description:
        "Guess today's movie from a pool of acclaimed and popular films. Each guess reveals clues.",
      poolFilter: JSON.stringify({ list: "top_rated" }),
    },
  });
}

async function collectIds(
  list: "top_rated" | "popular",
  pages: number
): Promise<number[]> {
  const ids: number[] = [];
  for (let page = 1; page <= pages; page++) {
    const res = await fetchMovieListPage(list, page);
    for (const r of res.results) ids.push(r.id);
    if (page >= res.total_pages) break;
    await sleep(120);
  }
  return ids;
}

async function main() {
  const ratedPages = arg("rated", 12);
  const popularPages = arg("popular", 8);

  await ensureGame();

  console.log(`Fetching ${ratedPages} top_rated pages...`);
  const ratedIds = await collectIds("top_rated", ratedPages);
  console.log(`Fetching ${popularPages} popular pages...`);
  const popularIds = await collectIds("popular", popularPages);

  const eligible = new Set(ratedIds);
  const allIds = Array.from(new Set([...ratedIds, ...popularIds]));
  console.log(
    `Collected ${allIds.length} unique movies (${eligible.size} eligible for daily). Fetching details...`
  );

  let done = 0;
  let failed = 0;
  for (const id of allIds) {
    try {
      const details = await fetchMovieDetails(id);
      const seed = mapDetailsToSeed(details);
      const data = { ...seed, eligibleForDaily: eligible.has(id) };
      await prisma.movie.upsert({
        where: { id },
        update: data,
        create: data,
      });
      done++;
    } catch (err) {
      failed++;
      console.warn(`  ! movie ${id} failed:`, (err as Error).message);
    }
    if (done % 25 === 0 && done > 0) console.log(`  ...${done}/${allIds.length}`);
    await sleep(60);
  }

  const total = await prisma.movie.count();
  const eligibleCount = await prisma.movie.count({
    where: { eligibleForDaily: true },
  });
  console.log(
    `\nDone. Upserted ${done} (failed ${failed}). DB now has ${total} movies, ${eligibleCount} eligible for daily.`
  );
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
