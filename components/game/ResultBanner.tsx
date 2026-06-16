"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { tmdbPosterUrl } from "@/lib/movies";

export type AnswerView = {
  id: number;
  title: string;
  year: number | null;
  posterPath: string | null;
  director: string | null;
};

export function ResultBanner({
  solved,
  score,
  answer,
  guessCount,
  authenticated,
}: {
  solved: boolean;
  score: number;
  answer: AnswerView;
  guessCount: number;
  authenticated: boolean;
}) {
  const poster = tmdbPosterUrl(answer.posterPath, "w185");
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4 }}
      className="card overflow-hidden"
    >
      <div className="flex items-center gap-4 p-5">
        {poster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={poster}
            alt={answer.title}
            className="h-28 w-20 shrink-0 rounded-lg object-cover shadow-soft"
          />
        ) : null}
        <div className="flex-1">
          <p
            className={`text-sm font-semibold uppercase tracking-wide ${
              solved ? "text-clue-green" : "text-clue-red"
            }`}
          >
            {solved ? `Solved in ${guessCount} ${guessCount === 1 ? "guess" : "guesses"}!` : "Out of guesses"}
          </p>
          <h3 className="mt-1 font-display text-2xl font-semibold text-sand-50">
            {answer.title}{" "}
            {answer.year && (
              <span className="text-sand-400">({answer.year})</span>
            )}
          </h3>
          {answer.director && (
            <p className="mt-0.5 text-sm text-sand-400">
              Directed by {answer.director}
            </p>
          )}
          {authenticated ? (
            <p className="mt-2 text-sm text-sand-200">
              You earned{" "}
              <span className="font-semibold text-accent-400">{score} pts</span>.
              Come back tomorrow for a new movie.
            </p>
          ) : (
            <p className="mt-2 text-sm text-sand-300">
              <Link href="/signup" className="text-accent-400 hover:underline">
                Create an account
              </Link>{" "}
              to save scores and join the leaderboard.
            </p>
          )}
        </div>
      </div>
    </motion.div>
  );
}
