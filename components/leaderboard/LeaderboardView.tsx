"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { Avatar } from "@/components/ui/Avatar";

type Ranking = {
  rank: number;
  userId: string;
  username: string;
  avatarUrl: string | null;
  score: number;
  gamesPlayed: number;
};

type GameOption = { slug: string; name: string };
type Range = "week" | "month" | "year";

const RANGES: { key: Range; label: string }[] = [
  { key: "week", label: "This week" },
  { key: "month", label: "This month" },
  { key: "year", label: "This year" },
];

const MEDALS = ["text-accent-400", "text-sand-300", "text-clue-yellow"];

export function LeaderboardView({ games }: { games: GameOption[] }) {
  const scopes = [{ slug: "global", name: "Global" }, ...games];
  const [scope, setScope] = useState("global");
  const [range, setRange] = useState<Range>("week");
  const [rankings, setRankings] = useState<Ranking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/leaderboard?scope=${scope}&range=${range}`)
      .then((r) => r.json())
      .then((d) => {
        if (!cancelled) setRankings(d.rankings ?? []);
      })
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [scope, range]);

  return (
    <div className="space-y-6">
      {/* Scope tabs */}
      <div className="flex flex-wrap gap-2">
        {scopes.map((s) => (
          <button
            key={s.slug}
            onClick={() => setScope(s.slug)}
            className={`rounded-full px-4 py-1.5 text-sm font-medium transition-all ${
              scope === s.slug
                ? "bg-accent-500 text-ink-950"
                : "border border-ink-700 bg-ink-850/60 text-sand-300 hover:border-accent-500/50 hover:text-sand-100"
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Range segmented control */}
      <div className="inline-flex rounded-xl border border-ink-700 bg-ink-900 p-1">
        {RANGES.map((r) => (
          <button
            key={r.key}
            onClick={() => setRange(r.key)}
            className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
              range === r.key
                ? "bg-ink-800 text-sand-50"
                : "text-sand-400 hover:text-sand-100"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="space-y-px">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-14 animate-pulse bg-ink-900" />
            ))}
          </div>
        ) : rankings.length === 0 ? (
          <div className="p-10 text-center text-sand-400">
            No scores in this period yet. Be the first!
          </div>
        ) : (
          <ul className="divide-y divide-ink-800">
            {rankings.map((r, i) => (
              <motion.li
                key={r.userId}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: Math.min(i, 12) * 0.03 }}
                className="flex items-center gap-4 px-5 py-3 transition-colors hover:bg-ink-850/60"
              >
                <span
                  className={`w-7 text-center font-display text-lg font-semibold ${
                    MEDALS[r.rank - 1] ?? "text-sand-500"
                  }`}
                >
                  {r.rank}
                </span>
                <Avatar username={r.username} src={r.avatarUrl} size="sm" />
                <span className="flex-1 font-medium text-sand-100">
                  {r.username}
                </span>
                <span className="text-sm text-sand-500">
                  {r.gamesPlayed} {r.gamesPlayed === 1 ? "game" : "games"}
                </span>
                <span className="w-20 text-right font-semibold text-accent-400">
                  {r.score.toLocaleString()}
                </span>
              </motion.li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
