import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrCreateDailyPuzzle } from "@/lib/dailyPuzzle";
import {
  answerView,
  comparisonsForGuessIds,
  getActiveGame,
  parseGuessIds,
} from "@/lib/game";
import { toMovieData } from "@/lib/movies";
import { todayUTC } from "@/lib/date";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("game") ?? "popular-movies";

  const game = await getActiveGame(slug);
  if (!game) {
    return NextResponse.json({ error: "Game not found" }, { status: 404 });
  }

  const date = todayUTC();
  const puzzle = await getOrCreateDailyPuzzle(game.id, date);
  const answer = toMovieData(puzzle.movie);

  const base = {
    game: { slug: game.slug, name: game.name, description: game.description },
    date,
    maxGuesses: game.maxGuesses,
  };

  // Anonymous players keep progress client-side; nothing to restore.
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ ...base, authenticated: false, attempt: null });
  }

  const attempt = await prisma.puzzleAttempt.findUnique({
    where: {
      userId_dailyPuzzleId: {
        userId: session.user.id,
        dailyPuzzleId: puzzle.id,
      },
    },
  });

  if (!attempt) {
    return NextResponse.json({ ...base, authenticated: true, attempt: null });
  }

  const ids = parseGuessIds(attempt.guesses);
  const guesses = await comparisonsForGuessIds(ids, answer);

  return NextResponse.json({
    ...base,
    authenticated: true,
    attempt: {
      guesses,
      finished: attempt.finished,
      solved: attempt.solved,
      score: attempt.score,
      answer: attempt.finished ? answerView(answer) : null,
    },
  });
}
