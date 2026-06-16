import { prisma } from "./prisma";
import { todayUTC } from "./date";

/**
 * Resolve the daily puzzle for a game + date, creating it lazily if missing.
 * Picks a random `eligibleForDaily` movie that hasn't been used by this game in
 * the last `avoidLastDays` days. No cron required.
 */
export async function getOrCreateDailyPuzzle(
  gameId: string,
  date: string = todayUTC(),
  avoidLastDays = 30
) {
  const existing = await prisma.dailyPuzzle.findUnique({
    where: { gameId_date: { gameId, date } },
    include: { movie: true },
  });
  if (existing) return existing;

  // Movie ids used recently for this game, to avoid quick repeats.
  const recent = await prisma.dailyPuzzle.findMany({
    where: { gameId },
    orderBy: { date: "desc" },
    take: avoidLastDays,
    select: { movieId: true },
  });
  const recentIds = new Set(recent.map((r) => r.movieId));

  const candidates = await prisma.movie.findMany({
    where: { eligibleForDaily: true },
    select: { id: true },
  });
  const pool = candidates.filter((c) => !recentIds.has(c.id));
  const usablePool = pool.length > 0 ? pool : candidates;
  if (usablePool.length === 0) {
    throw new Error(
      "No eligible movies. Run the seed script (npm run seed) first."
    );
  }

  const pick = usablePool[Math.floor(Math.random() * usablePool.length)];

  // Upsert guards against a race where two requests create the same day.
  return prisma.dailyPuzzle.upsert({
    where: { gameId_date: { gameId, date } },
    create: { gameId, date, movieId: pick.id },
    update: {},
    include: { movie: true },
  });
}
