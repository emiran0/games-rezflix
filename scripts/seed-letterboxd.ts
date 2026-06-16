/**
 * Import a movie pool from a Letterboxd list CSV.
 *
 * Export your list on Letterboxd ( list page -> "..." menu -> Export ) and pass
 * the CSV. We read the `Name` (or `Title`) and `Year` columns, resolve each to a
 * TMDb id by search, then enrich with full details (cast, director, revenue,
 * genres, country) and mark them eligible to be the daily answer.
 *
 *   npm run seed:letterboxd -- --csv data/letterboxd.csv
 *   npm run seed:letterboxd -- --csv data/list.csv --exclusive   # make THIS the only daily pool
 *   npm run seed:letterboxd -- --csv data/list.csv --game popular-movies --limit 300
 *
 * Requires TMDB_API_KEY in .env.
 */
import "dotenv/config";
import { readFileSync } from "fs";
import { prisma } from "../lib/prisma";
import {
  fetchMovieDetails,
  mapDetailsToSeed,
  searchMovieId,
} from "../lib/tmdb";

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function strArg(name: string): string | undefined {
  const i = process.argv.indexOf(`--${name}`);
  return i >= 0 ? process.argv[i + 1] : undefined;
}
function flag(name: string): boolean {
  return process.argv.includes(`--${name}`);
}

/** Minimal RFC-4180-ish CSV parser (handles quoted fields, commas, newlines). */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ",") {
      row.push(field);
      field = "";
    } else if (c === "\n" || c === "\r") {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(field);
      field = "";
      if (row.some((f) => f.length > 0)) rows.push(row);
      row = [];
    } else {
      field += c;
    }
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((f) => f.length > 0)) rows.push(row);
  }
  return rows;
}

type ListEntry = { title: string; year: number | null };

function readEntries(csvPath: string): ListEntry[] {
  const rows = parseCsv(readFileSync(csvPath, "utf8"));
  if (rows.length === 0) throw new Error("CSV is empty");

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const nameIdx = header.findIndex((h) => h === "name" || h === "title");
  const yearIdx = header.findIndex((h) => h === "year");
  if (nameIdx === -1) {
    throw new Error(
      `Could not find a "Name"/"Title" column. Header was: ${rows[0].join(", ")}`
    );
  }

  const entries: ListEntry[] = [];
  for (const row of rows.slice(1)) {
    const title = row[nameIdx]?.trim();
    if (!title) continue;
    const yearRaw = yearIdx >= 0 ? row[yearIdx]?.trim() : "";
    const year = yearRaw && /^\d{4}$/.test(yearRaw) ? Number(yearRaw) : null;
    entries.push({ title, year });
  }
  return entries;
}

async function ensureGame(slug: string) {
  await prisma.game.upsert({
    where: { slug },
    update: {},
    create: {
      slug,
      name: "Popular Movies",
      description:
        "Guess today's movie from a curated pool of acclaimed films. Each guess reveals clues.",
      poolFilter: JSON.stringify({ source: "letterboxd" }),
    },
  });
}

async function main() {
  const csvPath = strArg("csv");
  if (!csvPath) {
    console.error("Usage: npm run seed:letterboxd -- --csv <path> [--exclusive] [--game slug] [--limit N]");
    process.exit(1);
  }
  const gameSlug = strArg("game") ?? "popular-movies";
  const exclusive = flag("exclusive");
  const limit = Number(strArg("limit") ?? "0");

  let entries = readEntries(csvPath);
  if (limit > 0) entries = entries.slice(0, limit);
  console.log(`Read ${entries.length} entries from ${csvPath}.`);

  await ensureGame(gameSlug);

  if (exclusive) {
    await prisma.movie.updateMany({ data: { eligibleForDaily: false } });
    console.log("Cleared previous daily eligibility (exclusive mode).");
  }

  let imported = 0;
  const unmatched: ListEntry[] = [];

  for (const entry of entries) {
    try {
      const match = await searchMovieId(entry.title, entry.year);
      if (!match) {
        unmatched.push(entry);
        continue;
      }
      const details = await fetchMovieDetails(match.id);
      const seed = mapDetailsToSeed(details);
      const data = { ...seed, eligibleForDaily: true };
      await prisma.movie.upsert({
        where: { id: match.id },
        update: data,
        create: data,
      });
      imported++;
      if (imported % 25 === 0) console.log(`  ...${imported}/${entries.length}`);
    } catch (err) {
      unmatched.push(entry);
      console.warn(`  ! "${entry.title}" (${entry.year ?? "?"}):`, (err as Error).message);
    }
    await sleep(80);
  }

  const eligibleCount = await prisma.movie.count({ where: { eligibleForDaily: true } });
  console.log(
    `\nDone. Imported ${imported}/${entries.length}. ${eligibleCount} movies eligible for daily.`
  );
  if (unmatched.length) {
    console.log(`\n${unmatched.length} not matched on TMDb (fix titles/years and re-run):`);
    for (const u of unmatched) console.log(`  - ${u.title} (${u.year ?? "?"})`);
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
