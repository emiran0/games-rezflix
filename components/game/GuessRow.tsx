"use client";

import { motion } from "framer-motion";
import type { GuessComparison } from "@/lib/types";
import { tmdbPosterUrl } from "@/lib/movies";
import { ChipCell, ClueCell } from "./ClueCell";

/**
 * Grid template shared by the header row and every guess row. All columns use
 * minmax(0, …fr) so the table always fits its container — no horizontal scroll;
 * content wraps/clamps instead of clipping.
 */
export const GRID_TEMPLATE =
  "minmax(0,1.7fr) minmax(0,0.7fr) minmax(0,1.2fr) minmax(0,1.45fr) minmax(0,1.1fr) minmax(0,0.95fr) minmax(0,1fr)";

const CELL_DELAY = 0.09;

function Cell({
  index,
  animate,
  children,
}: {
  index: number;
  animate: boolean;
  children: React.ReactNode;
}) {
  if (!animate) return <div>{children}</div>;
  return (
    <motion.div
      initial={{ rotateX: -90, opacity: 0 }}
      animate={{ rotateX: 0, opacity: 1 }}
      transition={{ delay: index * CELL_DELAY, duration: 0.4, ease: "easeOut" }}
      style={{ transformPerspective: 600 }}
    >
      {children}
    </motion.div>
  );
}

export function GuessRow({
  guess,
  animate = true,
}: {
  guess: GuessComparison;
  animate?: boolean;
}) {
  const poster = tmdbPosterUrl(guess.posterPath, "w185");
  return (
    <div
      className="grid gap-1.5"
      style={{ gridTemplateColumns: GRID_TEMPLATE }}
    >
      <Cell index={0} animate={animate}>
        <div
          className={`flex h-full min-h-[3.25rem] items-stretch gap-2.5 overflow-hidden rounded-lg border ${
            guess.correct
              ? "border-clue-greenDark bg-clue-green text-white"
              : "border-ink-700 bg-ink-850 text-sand-100"
          }`}
        >
          {/* Poster fills the full row height (its absolute child can't inflate the row). */}
          <div className="relative w-16 shrink-0 self-stretch bg-ink-800">
            {poster && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={poster}
                alt=""
                className="absolute inset-0 h-full w-full object-cover"
              />
            )}
          </div>
          <span className="line-clamp-3 self-center py-1.5 pr-1 text-sm font-semibold leading-tight">
            {guess.title}
          </span>
        </div>
      </Cell>
      <Cell index={1} animate={animate}>
        <ClueCell clue={guess.releaseYear} />
      </Cell>
      <Cell index={2} animate={animate}>
        <ClueCell clue={guess.director} />
      </Cell>
      <Cell index={3} animate={animate}>
        <ChipCell chips={guess.cast} />
      </Cell>
      <Cell index={4} animate={animate}>
        <ChipCell chips={guess.genres} />
      </Cell>
      <Cell index={5} animate={animate}>
        <ClueCell clue={guess.revenue} />
      </Cell>
      <Cell index={6} animate={animate}>
        <ClueCell clue={guess.country} />
      </Cell>
    </div>
  );
}
