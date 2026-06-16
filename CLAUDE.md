# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev              # dev server at http://localhost:3000
npm run build            # production build (also runs lint + type-check)
npm test                 # Vitest unit tests (clue engine + scoring)
npx vitest run lib/compare.test.ts    # run a single test file
npx vitest run -t "yellow within 5"   # run tests matching a name
npx tsc --noEmit         # type-check only
npm run lint             # ESLint (next lint)

npm run seed:fixtures    # seed ~10 hardcoded real movies — NO API key needed (use for local testing)
npm run seed             # seed real pool from TMDb — requires TMDB_API_KEY in .env
npm run seed -- --rated 25 --popular 15   # override page counts
npm run db:migrate       # prisma migrate dev
npm run db:studio        # prisma studio
```

After changing `prisma/schema.prisma`, run `npm run db:migrate` (regenerates the client too).

## Environment

`.env` (gitignored) holds `DATABASE_URL`, `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `TMDB_API_KEY`.
Local dev DB is **SQLite** at `prisma/dev.db`. `TMDB_API_KEY` is only needed for `npm run seed`
(the real pool); fixtures and all gameplay work without it.

## Architecture

Next.js 14 App Router + Prisma + NextAuth v4 (credentials). It's a daily Wordle-style movie
guessing platform: anonymous play, accounts with scored play, profiles, and leaderboards.

### The core invariant: the answer is never sent to the client
`/api/puzzle/today` returns the puzzle date and (for signed-in users) their saved guesses, but
**never the answer movie**. Guessing flows through `POST /api/guess`, which loads today's answer
server-side, runs the comparison, and returns only colored clues. The answer object is included
in a response **only** once the puzzle is won or lost. Preserve this when editing game endpoints.

### Data flow / ownership
- **Movies** are cached from TMDb into the `Movie` table. JSON-ish fields (`director`, `cast`,
  `genres`) are stored as **serialized JSON strings**, not native JSON, so the schema stays
  portable from SQLite (dev) to Postgres (prod). Always go through `toMovieData()` (`lib/movies.ts`)
  to parse a `Movie` row into the `MovieData` domain type before using it.
- **Daily answer**: `lib/dailyPuzzle.ts#getOrCreateDailyPuzzle` lazily creates a `DailyPuzzle`
  row per `(gameId, date)` on first request — no cron. Dates are **UTC** (`lib/date.ts#todayUTC`).
- **Signed-in progress is authoritative on the server** (`PuzzleAttempt`, unique per
  `(userId, dailyPuzzleId)`); the guess list is stored as movie ids and clue rows are
  **recomputed** on load via `comparisonsForGuessIds`. **Anonymous progress lives in
  `localStorage`** only (key `rezflix:<slug>:<date>` in `GameBoard.tsx`) and is unscored.

### Two pure, unit-tested cores (keep them pure — no IO)
- `lib/compare.ts` — `compare(guess, answer)` produces every clue cell. Color thresholds live in
  `COMPARE_CONFIG` (year ±5, revenue 5%/15%, top-4 cast, top-3 genres). Arrows appear only on `red`.
- `lib/scoring.ts` — `scoreFor(solved, guessCount)`. `MAX_GUESSES = 8`.

### Auth
`lib/auth.ts` exports `authOptions` and `auth()` (= `getServerSession`). JWT sessions; the
callbacks put `id`/`username` onto the session (typed in `types/next-auth.d.ts`). API routes call
`auth()` to branch anonymous vs signed-in. Signup is a separate route (`/api/auth/signup`) that
hashes with bcrypt; sign-in then uses the NextAuth credentials provider.

### Leaderboards
`/api/leaderboard?scope=global|<gameSlug>&range=week|month|year` aggregates finished
`PuzzleAttempt`s with Prisma `groupBy`, summing score per user. Range windows come from
`lib/date.ts#startOfRangeUTC` (week = ISO Monday). `global` omits the `gameId` filter.

### Adding a new game (the extensibility path)
Insert a `Game` row (unique `slug`, a `poolFilter` JSON) and mark its movies
`eligibleForDaily = true`. The play page `/play/<slug>`, the board, leaderboard scope tabs, and
profile per-game breakdown all derive from `Game` rows — no per-game UI code needed.

## Conventions

- Import alias `@/*` maps to the repo root (e.g. `@/lib/compare`, `@/components/game/GameBoard`).
- Server logic lives in `lib/` and `app/api/`; client components are marked `"use client"`
  (game board, search box, leaderboard view, auth forms). Pages that read the DB are server
  components.
- Styling: Tailwind with a custom warm palette in `tailwind.config.ts` (`ink`/`sand`/`accent`,
  and `clue.green|yellow|red|gray`). Reusable classes (`.btn-primary`, `.card`, `.input`) are in
  `app/globals.css`. Clue cell colors come from `components/game/clueStyles.ts#cellClasses`.
- TMDb posters render via plain `<img>`; local avatars via `next/image`. Node 18 has no global
  `File` — treat uploaded form files as `Blob` (see `lib/storage.ts`, `app/api/profile`).

### Going to production (not yet done)
Switch the Prisma datasource to `postgresql`, and replace the local-disk avatar storage in
`lib/storage.ts` (writes to `/public/uploads`) with object storage, keeping the
`(userId, file) -> url` contract.
