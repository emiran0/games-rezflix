// UTC date helpers. The "daily" reset and leaderboard windows are all UTC-based.

export type RangeKey = "week" | "month" | "year";

/** Today's puzzle date as YYYY-MM-DD in UTC. */
export function todayUTC(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

/** Start (inclusive) of the given range in UTC, as a Date. */
export function startOfRangeUTC(range: RangeKey, now: Date = new Date()): Date {
  const d = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  );
  switch (range) {
    case "week": {
      // ISO week: Monday as the first day.
      const day = d.getUTCDay(); // 0 = Sun
      const diff = (day + 6) % 7; // days since Monday
      d.setUTCDate(d.getUTCDate() - diff);
      return d;
    }
    case "month":
      return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    case "year":
      return new Date(Date.UTC(now.getUTCFullYear(), 0, 1));
  }
}

export function isRangeKey(value: string | null): value is RangeKey {
  return value === "week" || value === "month" || value === "year";
}
