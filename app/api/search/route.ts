import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

/**
 * Autocomplete against the cached movie pool. Returns title + year so the user
 * picks a real movie id (no live TMDb call during play).
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const q = (searchParams.get("q") ?? "").trim();
  if (q.length < 2) return NextResponse.json({ results: [] });

  const rows = await prisma.movie.findMany({
    where: { title: { contains: q } }, // SQLite contains is case-insensitive for ASCII
    orderBy: [{ popularity: "desc" }],
    take: 8,
    select: { id: true, title: true, releaseYear: true, posterPath: true },
  });

  return NextResponse.json({
    results: rows.map((r) => ({
      id: r.id,
      title: r.title,
      year: r.releaseYear,
      posterPath: r.posterPath,
    })),
  });
}
