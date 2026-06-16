import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { GameCard } from "@/components/ui/GameCard";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const games = await prisma.game.findMany({
    where: { active: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <div className="mx-auto max-w-6xl px-4">
      {/* Hero */}
      <section className="flex flex-col items-center py-24 text-center">
        <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-ink-700 bg-ink-900 px-3.5 py-1.5 text-xs font-medium text-sand-300">
          <span className="h-1.5 w-1.5 rounded-full bg-clue-green" />
          A new movie every day
        </span>
        <h1 className="max-w-3xl text-5xl font-semibold leading-[1.1] tracking-tight text-sand-50 sm:text-6xl">
          Guess the movie,
          <span className="text-accent-400"> one clue at a time.</span>
        </h1>
        <p className="mt-6 max-w-xl text-lg leading-relaxed text-sand-400">
          Wordle-style guessing games for film lovers. Each guess reveals how
          close you are — by year, director, cast, genre, revenue and more.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/play/popular-movies" className="btn-primary px-6 py-3 text-base">
            Play today&apos;s puzzle
          </Link>
          <Link href="/leaderboard" className="btn-ghost px-6 py-3 text-base">
            View leaderboard
          </Link>
        </div>
        <p className="mt-4 text-sm text-sand-500">
          No account needed to play · sign up to save scores & rank up.
        </p>
      </section>

      {/* Games */}
      <section className="pb-24">
        <div className="mb-6 flex items-end justify-between">
          <h2 className="text-2xl font-semibold tracking-tight text-sand-50">
            Today&apos;s games
          </h2>
        </div>
        {games.length === 0 ? (
          <div className="card p-8 text-center text-sand-400">
            No games yet. Run{" "}
            <code className="rounded bg-ink-850 px-1.5 py-0.5 text-accent-400">
              npm run seed
            </code>{" "}
            to load movies and create the first game.
          </div>
        ) : (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {games.map((g) => (
              <GameCard
                key={g.id}
                slug={g.slug}
                name={g.name}
                description={g.description}
                badge="Daily"
              />
            ))}
            {/* Teaser for upcoming games. */}
            <div className="card flex flex-col items-center justify-center gap-2 border-dashed p-6 text-center opacity-70">
              <span className="font-display text-lg text-sand-200">
                More on the way
              </span>
              <span className="text-sm text-sand-500">
                Decades, TV shows & themed lists coming soon.
              </span>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
