import { prisma } from "@/lib/prisma";
import { LeaderboardView } from "@/components/leaderboard/LeaderboardView";

export const dynamic = "force-dynamic";

export default async function LeaderboardPage() {
  const games = await prisma.game.findMany({
    where: { active: true },
    orderBy: { createdAt: "asc" },
    select: { slug: true, name: true },
  });

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-4xl font-semibold text-sand-50">
        Leaderboard
      </h1>
      <p className="mt-2 text-sand-400">
        See who&apos;s on top — globally or per game, this week, month or year.
      </p>
      <div className="mt-8">
        <LeaderboardView games={games} />
      </div>
    </div>
  );
}
