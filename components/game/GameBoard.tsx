"use client";

import { useCallback, useEffect, useState } from "react";
import type { GuessComparison } from "@/lib/types";
import { GuessTable } from "./GuessTable";
import { SearchBox } from "./SearchBox";
import { ResultBanner, type AnswerView } from "./ResultBanner";
import { Legend } from "./Legend";

type PuzzleState = {
  guesses: GuessComparison[];
  finished: boolean;
  solved: boolean;
  score: number;
  answer: AnswerView | null;
};

const EMPTY: PuzzleState = {
  guesses: [],
  finished: false,
  solved: false,
  score: 0,
  answer: null,
};

export function GameBoard({ slug }: { slug: string }) {
  const [loading, setLoading] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [date, setDate] = useState<string>("");
  const [maxGuesses, setMaxGuesses] = useState(8);
  const [meta, setMeta] = useState<{ name: string; description: string } | null>(
    null
  );
  const [state, setState] = useState<PuzzleState>(EMPTY);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const storageKey = date ? `rezflix:${slug}:${date}` : "";

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const res = await fetch(`/api/puzzle/today?game=${slug}`);
      const data = await res.json();
      if (cancelled) return;
      if (data.error) {
        setError(data.error);
        setLoading(false);
        return;
      }
      setAuthenticated(Boolean(data.authenticated));
      setDate(data.date);
      setMaxGuesses(data.maxGuesses);
      setMeta(data.game);

      if (data.authenticated && data.attempt) {
        setState({
          guesses: data.attempt.guesses,
          finished: data.attempt.finished,
          solved: data.attempt.solved,
          score: data.attempt.score,
          answer: data.attempt.answer,
        });
      } else if (!data.authenticated) {
        // Anonymous: restore from localStorage for today.
        const raw = localStorage.getItem(`rezflix:${slug}:${data.date}`);
        if (raw) {
          try {
            setState(JSON.parse(raw));
          } catch {
            /* ignore */
          }
        }
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [slug]);

  const persistAnon = useCallback(
    (next: PuzzleState) => {
      if (!authenticated && storageKey) {
        localStorage.setItem(storageKey, JSON.stringify(next));
      }
    },
    [authenticated, storageKey]
  );

  async function handlePick(movieId: number) {
    if (state.finished || submitting) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch("/api/guess", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          game: slug,
          movieId,
          guessNumber: state.guesses.length + 1,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong");
        return;
      }
      setState((prev) => {
        const next: PuzzleState = {
          guesses: [...prev.guesses, data.comparison],
          finished: data.finished,
          solved: data.solved,
          score: data.score,
          answer: data.answer ?? prev.answer,
        };
        persistAnon(next);
        return next;
      });
    } catch {
      setError("Network error — try again");
    } finally {
      setSubmitting(false);
    }
  }

  const guessedIds = state.guesses.map((g) => g.movieId);
  const remaining = Math.max(0, maxGuesses - state.guesses.length);

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-12 animate-pulse rounded-xl bg-ink-900" />
        <div className="h-24 animate-pulse rounded-xl bg-ink-900" />
      </div>
    );
  }

  if (error && state.guesses.length === 0 && !meta) {
    return (
      <div className="card p-6 text-center text-sand-300">{error}</div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold text-sand-50">
            {meta?.name}
          </h1>
          <p className="mt-1 max-w-xl text-sm text-sand-400">
            {meta?.description}
          </p>
        </div>
        <div className="flex items-center gap-1.5" aria-label="guesses remaining">
          {Array.from({ length: maxGuesses }).map((_, i) => (
            <span
              key={i}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                i < state.guesses.length
                  ? state.solved && i === state.guesses.length - 1
                    ? "bg-clue-green"
                    : "bg-accent-500/80"
                  : "bg-ink-700"
              }`}
            />
          ))}
        </div>
      </div>

      {!state.finished && (
        <div>
          <SearchBox
            onPick={handlePick}
            disabled={state.finished || submitting}
            guessedIds={guessedIds}
          />
          <p className="mt-2 text-xs text-sand-500">
            {remaining} {remaining === 1 ? "guess" : "guesses"} left · pick a movie
            from the suggestions
          </p>
        </div>
      )}

      {error && state.guesses.length > 0 && (
        <p className="text-sm text-clue-red">{error}</p>
      )}

      {state.finished && state.answer && (
        <ResultBanner
          solved={state.solved}
          score={state.score}
          answer={state.answer}
          guessCount={state.guesses.length}
          authenticated={authenticated}
        />
      )}

      <GuessTable guesses={state.guesses} />

      {state.guesses.length === 0 && <Legend />}
    </div>
  );
}
