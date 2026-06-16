import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getOrCreateDailyPuzzle } from "@/lib/dailyPuzzle";
import { compare } from "@/lib/compare";
import {
  answerView,
  getActiveGame,
  getMovieData,
  parseGuessIds,
} from "@/lib/game";
import { toMovieData } from "@/lib/movies";
import { scoreFor } from "@/lib/scoring";
import { todayUTC } from "@/lib/date";

const schema = z.object({
  game: z.string().default("popular-movies"),
  movieId: z.number().int(),
  // Anonymous players send their current guess number so the server can decide
  // when the game is lost (signed-in players are tracked server-side instead).
  guessNumber: z.number().int().min(1).optional(),
});

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid input" }, { status: 400 });
  }
  const { game: slug, movieId, guessNumber } = parsed.data;

  const game = await getActiveGame(slug);
  if (!game) return NextResponse.json({ error: "Game not found" }, { status: 404 });

  const maxGuesses = game.maxGuesses;
  const puzzle = await getOrCreateDailyPuzzle(game.id, todayUTC());
  const answer = toMovieData(puzzle.movie);

  const guessMovie = await getMovieData(movieId);
  if (!guessMovie) {
    return NextResponse.json({ error: "Unknown movie" }, { status: 400 });
  }

  const comparison = compare(guessMovie, answer);
  const session = await auth();

  // ---- Anonymous: stateless, no scoring ----
  if (!session?.user?.id) {
    const n = guessNumber ?? 1;
    const solved = comparison.correct;
    const finished = solved || n >= maxGuesses;
    return NextResponse.json({
      comparison,
      solved,
      finished,
      score: 0,
      answer: finished ? answerView(answer) : null,
    });
  }

  // ---- Signed-in: authoritative server-side attempt ----
  const userId = session.user.id;
  const attempt = await prisma.puzzleAttempt.findUnique({
    where: { userId_dailyPuzzleId: { userId, dailyPuzzleId: puzzle.id } },
  });

  if (attempt?.finished) {
    return NextResponse.json({
      comparison,
      solved: attempt.solved,
      finished: true,
      score: attempt.score,
      alreadyFinished: true,
      answer: answerView(answer),
    });
  }

  const prevIds = attempt ? parseGuessIds(attempt.guesses) : [];
  if (prevIds.includes(movieId)) {
    return NextResponse.json(
      { error: "You already guessed that movie" },
      { status: 400 }
    );
  }

  const ids = [...prevIds, movieId];
  const guessCount = ids.length;
  const solved = comparison.correct;
  const finished = solved || guessCount >= maxGuesses;
  const score = finished ? scoreFor(solved, guessCount) : 0;

  await prisma.puzzleAttempt.upsert({
    where: { userId_dailyPuzzleId: { userId, dailyPuzzleId: puzzle.id } },
    create: {
      userId,
      gameId: game.id,
      dailyPuzzleId: puzzle.id,
      guesses: JSON.stringify(ids),
      guessCount,
      solved,
      finished,
      score,
      completedAt: finished ? new Date() : null,
    },
    update: {
      guesses: JSON.stringify(ids),
      guessCount,
      solved,
      finished,
      score,
      completedAt: finished ? new Date() : null,
    },
  });

  return NextResponse.json({
    comparison,
    solved,
    finished,
    score,
    guessCount,
    answer: finished ? answerView(answer) : null,
  });
}
