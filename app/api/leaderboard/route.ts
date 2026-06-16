import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isRangeKey, startOfRangeUTC } from "@/lib/date";

/**
 * Rankings aggregated from finished attempts.
 *   ?scope=global | <gameSlug>      (default global)
 *   ?range=week | month | year      (default week)
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const scope = searchParams.get("scope") ?? "global";
  const rangeParam = searchParams.get("range");
  const range = isRangeKey(rangeParam) ? rangeParam : "week";

  const where: {
    finished: boolean;
    completedAt: { gte: Date };
    gameId?: string;
  } = {
    finished: true,
    completedAt: { gte: startOfRangeUTC(range) },
  };

  if (scope !== "global") {
    const game = await prisma.game.findUnique({ where: { slug: scope } });
    if (!game) {
      return NextResponse.json({ error: "Game not found" }, { status: 404 });
    }
    where.gameId = game.id;
  }

  const grouped = await prisma.puzzleAttempt.groupBy({
    by: ["userId"],
    where,
    _sum: { score: true },
    _count: { _all: true },
    orderBy: { _sum: { score: "desc" } },
    take: 100,
  });

  const users = await prisma.user.findMany({
    where: { id: { in: grouped.map((g) => g.userId) } },
    select: { id: true, username: true, avatarUrl: true },
  });
  const byId = new Map(users.map((u) => [u.id, u]));

  const rankings = grouped.map((g, i) => {
    const u = byId.get(g.userId);
    return {
      rank: i + 1,
      userId: g.userId,
      username: u?.username ?? "unknown",
      avatarUrl: u?.avatarUrl ?? null,
      score: g._sum.score ?? 0,
      gamesPlayed: g._count._all,
    };
  });

  return NextResponse.json({ scope, range, rankings });
}
