import type { CellState } from "@/lib/types";

/** Background/border/text classes for each clue state (muted, no neon). */
export function cellClasses(state: CellState): string {
  switch (state) {
    case "green":
      return "bg-clue-green border-clue-greenDark text-white";
    case "yellow":
      return "bg-clue-yellow border-clue-yellowDark text-ink-950";
    case "red":
      return "bg-clue-red border-clue-redDark text-white";
    case "gray":
    default:
      return "bg-clue-gray border-ink-700 text-sand-400";
  }
}
