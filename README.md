# Rezflix — Movie & TV Minigames

A platform for daily Wordle-style movie guessing games. Play free; sign up to
save scores, add an avatar, and climb global & per-game leaderboards.

The first game, **Popular Movies**, picks one movie per day. You type a guess,
pick a real title from the autocomplete, and each guess reveals a colored clue
table comparing the guess to the answer across **release year, director, cast,
genres, revenue and origin country**.

## Stack

- **Next.js 14** (App Router) · React · TypeScript · Tailwind CSS · Framer Motion
- **Prisma** ORM. Local dev uses **SQLite** (zero setup); the schema is portable
  to Postgres for production (change `datasource` provider + `DATABASE_URL`).
- **Auth.js (NextAuth v4)** — username/email + password (JWT sessions, bcrypt).
- **TMDb** for movie data (cached into the DB; no live calls during play).

## Getting started

```bash
npm install
npx prisma migrate dev        # create the SQLite db + tables (already applied)

# Option A — instant demo data (no API key needed): ~10 well-known movies
npm run seed:fixtures

# Option B — real, broad pool from TMDb (add TMDB_API_KEY to .env first)
npm run seed                  # defaults: 12 top_rated + 8 popular pages
npm run seed -- --rated 25 --popular 15

npm run dev                   # http://localhost:3000
```

`.env` is created with a generated `NEXTAUTH_SECRET`. To use the real seed, set
`TMDB_API_KEY` (your TMDb v3 key). See `.env.example`.

## Scripts

| Script | Purpose |
| --- | --- |
| `npm run dev` / `build` / `start` | Next.js dev / production build / serve |
| `npm run seed` | Populate the movie pool from TMDb (needs `TMDB_API_KEY`) |
| `npm run seed:fixtures` | Seed a small offline set of real movies for testing |
| `npm test` | Vitest unit tests (clue engine + scoring) |
| `npm run db:migrate` / `db:studio` | Prisma migrate / Prisma Studio |

## How it works

- **Daily answer** is chosen lazily per `(game, date)` in `lib/dailyPuzzle.ts`
  (UTC reset, avoids recent repeats) — no cron needed.
- **The answer never reaches the browser.** Guesses POST a movie id to
  `/api/guess`; the server compares server-side (`lib/compare.ts`) and returns
  only the colored clues. The answer is revealed only on win/loss.
- **Clue coloring** (`lib/compare.ts`, tunable via `COMPARE_CONFIG`):
  year — green exact / yellow ±5y / red + arrow beyond; director & country —
  green/red; cast (top 4) & genres (top 3) — green if shared; revenue —
  green ≤5% / yellow ≤15% / red + arrow beyond; gray for missing data.
- **Scoring** (`lib/scoring.ts`): solved in 1 guess = 1000 … 8 = 300 (floor 200);
  unsolved = 0. Profile shows totals, per-game breakdown and recent results.
- **Leaderboards** (`/api/leaderboard`): global or per-game, for this
  week / month / year (UTC windows), aggregated from finished attempts.
- **Signed-in progress** is authoritative server-side (`PuzzleAttempt`).
  Anonymous progress is kept in `localStorage`.

## Adding another game

Insert a `Game` row (unique `slug`, a `poolFilter` describing eligible movies)
and mark the relevant movies `eligibleForDaily`. The play page
(`/play/<slug>`), board, leaderboard scope and profile breakdown all pick it up
automatically.

## Going to production

1. Switch `prisma/schema.prisma` datasource `provider` to `postgresql` and set
   `DATABASE_URL`; run `prisma migrate deploy`.
2. Replace the dev disk avatar storage in `lib/storage.ts` with object storage
   (Vercel Blob / Supabase / S3) — keep the `(userId, file) -> url` contract.
3. Set `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `TMDB_API_KEY` in the host env.
4. Optionally pre-generate daily puzzles with a scheduled job.

Movie data and images courtesy of [TMDb](https://www.themoviedb.org/).
