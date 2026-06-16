import type { GuessComparison } from "@/lib/types";
import { GuessRow, GRID_TEMPLATE } from "./GuessRow";

const HEADERS = [
  "Movie",
  "Year",
  "Director",
  "Cast",
  "Genres",
  "Revenue",
  "Country",
];

export function GuessTable({
  guesses,
  animate = true,
}: {
  guesses: GuessComparison[];
  animate?: boolean;
}) {
  if (guesses.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <div
        className="grid gap-1.5 px-1 text-[0.65rem] font-semibold uppercase tracking-wide text-sand-500"
        style={{ gridTemplateColumns: GRID_TEMPLATE }}
      >
        {HEADERS.map((h) => (
          <div key={h} className="truncate px-0.5">
            {h}
          </div>
        ))}
      </div>
      {/* Newest guess first. */}
      {[...guesses].reverse().map((g, i) => (
        <GuessRow
          key={`${g.movieId}-${guesses.length - i}`}
          guess={g}
          animate={animate}
        />
      ))}
    </div>
  );
}
