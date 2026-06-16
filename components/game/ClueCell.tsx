import type { ChipClue, ScalarClue } from "@/lib/types";
import { cellClasses } from "./clueStyles";

function Arrow({ dir }: { dir: "up" | "down" }) {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 16 16"
      aria-label={dir === "up" ? "answer is higher" : "answer is lower"}
      className="shrink-0"
    >
      {dir === "up" ? (
        <path d="M8 3l5 8H3z" fill="currentColor" />
      ) : (
        <path d="M8 13L3 5h10z" fill="currentColor" />
      )}
    </svg>
  );
}

/** A single scalar clue tile (year, director, revenue, country). */
export function ClueCell({ clue }: { clue: ScalarClue }) {
  return (
    <div
      className={`flex h-full min-h-[3.25rem] items-center justify-center gap-1 rounded-lg border px-1.5 py-1.5 text-center text-[0.8rem] font-semibold leading-tight ${cellClasses(
        clue.state
      )}`}
    >
      <span className="line-clamp-2">{clue.display}</span>
      {clue.arrow && <Arrow dir={clue.arrow} />}
    </div>
  );
}

/** A stacked list of small chips (cast, genres). */
export function ChipCell({ chips }: { chips: ChipClue[] }) {
  if (chips.length === 0) {
    return (
      <div className="flex h-full min-h-[3.25rem] items-center justify-center rounded-lg border border-ink-700 bg-clue-gray/70 px-2 text-xs text-sand-400">
        —
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col gap-1">
      {chips.map((chip, i) => (
        <div
          key={`${chip.label}-${i}`}
          className={`flex flex-1 items-center justify-center rounded-md border px-1.5 py-1 text-center text-[0.7rem] font-medium leading-tight ${cellClasses(
            chip.state
          )}`}
        >
          <span className="line-clamp-1">{chip.label}</span>
        </div>
      ))}
    </div>
  );
}
