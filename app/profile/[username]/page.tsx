import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { Avatar } from "@/components/ui/Avatar";
import { tmdbPosterUrl } from "@/lib/movies";

export const dynamic = "force-dynamic";

export default async function ProfilePage({
  params,
}: {
  params: { username: string };
}) {
  const user = await prisma.user.findUnique({
    where: { username: params.username },
  });
  if (!user) notFound();

  const [totals, perGameRaw, recent, games] = await Promise.all([
    prisma.puzzleAttempt.aggregate({
      where: { userId: user.id, finished: true },
      _sum: { score: true },
      _count: { _all: true },
    }),
    prisma.puzzleAttempt.groupBy({
      by: ["gameId"],
      where: { userId: user.id, finished: true },
      _sum: { score: true },
      _count: { _all: true },
    }),
    prisma.puzzleAttempt.findMany({
      where: { userId: user.id, finished: true },
      orderBy: { completedAt: "desc" },
      take: 10,
      include: {
        game: { select: { name: true } },
        dailyPuzzle: {
          select: {
            date: true,
            movie: { select: { title: true, releaseYear: true, posterPath: true } },
          },
        },
      },
    }),
    prisma.game.findMany({ select: { id: true, name: true } }),
  ]);

  const gameName = new Map(games.map((g) => [g.id, g.name]));
  const totalScore = totals._sum.score ?? 0;
  const solvedCount = await prisma.puzzleAttempt.count({
    where: { userId: user.id, solved: true },
  });
  const played = totals._count._all;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      {/* Header */}
      <div className="flex items-center gap-5">
        <Avatar username={user.username} src={user.avatarUrl} size="lg" />
        <div>
          <h1 className="font-display text-3xl font-semibold text-sand-50">
            {user.username}
          </h1>
          <p className="text-sm text-sand-500">
            Member since{" "}
            {user.createdAt.toLocaleDateString(undefined, {
              month: "long",
              year: "numeric",
            })}
          </p>
        </div>
      </div>

      {/* Stat cards */}
      <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <Stat label="Total score" value={totalScore.toLocaleString()} accent />
        <Stat label="Puzzles solved" value={`${solvedCount}/${played}`} />
        <Stat
          label="Win rate"
          value={played ? `${Math.round((solvedCount / played) * 100)}%` : "—"}
        />
      </div>

      {/* Per-game breakdown */}
      {perGameRaw.length > 0 && (
        <section className="mt-10">
          <h2 className="font-display text-xl font-semibold text-sand-50">
            By game
          </h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {perGameRaw.map((g) => (
              <div
                key={g.gameId}
                className="card flex items-center justify-between p-4"
              >
                <div>
                  <p className="font-medium text-sand-100">
                    {gameName.get(g.gameId) ?? "Game"}
                  </p>
                  <p className="text-sm text-sand-500">
                    {g._count._all} played
                  </p>
                </div>
                <p className="font-display text-xl font-semibold text-accent-400">
                  {(g._sum.score ?? 0).toLocaleString()}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Recent results */}
      <section className="mt-10">
        <h2 className="font-display text-xl font-semibold text-sand-50">
          Recent results
        </h2>
        {recent.length === 0 ? (
          <div className="card mt-3 p-6 text-center text-sand-400">
            No finished puzzles yet.{" "}
            <Link href="/play/popular-movies" className="text-accent-400 hover:underline">
              Play today&apos;s puzzle →
            </Link>
          </div>
        ) : (
          <ul className="mt-3 space-y-2">
            {recent.map((a) => {
              const poster = tmdbPosterUrl(a.dailyPuzzle.movie.posterPath, "w92");
              return (
                <li key={a.id} className="card flex items-center gap-4 p-3">
                  {poster ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={poster}
                      alt=""
                      className="h-14 w-10 shrink-0 rounded object-cover"
                    />
                  ) : (
                    <div className="h-14 w-10 shrink-0 rounded bg-ink-800" />
                  )}
                  <div className="flex-1">
                    <p className="font-medium text-sand-100">
                      {a.dailyPuzzle.movie.title}
                    </p>
                    <p className="text-sm text-sand-500">
                      {a.game.name} · {a.dailyPuzzle.date}
                    </p>
                  </div>
                  <div className="text-right">
                    <span
                      className={`block text-sm font-semibold ${
                        a.solved ? "text-clue-green" : "text-clue-red"
                      }`}
                    >
                      {a.solved ? `Solved · ${a.guessCount} tries` : "Missed"}
                    </span>
                    <span className="text-sm text-accent-400">
                      +{a.score}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  accent,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="card p-5">
      <p className="text-sm text-sand-500">{label}</p>
      <p
        className={`mt-1 font-display text-3xl font-semibold ${
          accent ? "text-accent-400" : "text-sand-50"
        }`}
      >
        {value}
      </p>
    </div>
  );
}
