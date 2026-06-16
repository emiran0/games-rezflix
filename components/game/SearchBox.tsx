"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { tmdbPosterUrl } from "@/lib/movies";

type Suggestion = {
  id: number;
  title: string;
  year: number | null;
  posterPath: string | null;
};

export function SearchBox({
  onPick,
  disabled,
  guessedIds,
}: {
  onPick: (movieId: number) => void;
  disabled?: boolean;
  guessedIds: number[];
}) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Suggestion[]>([]);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [loading, setLoading] = useState(false);
  const boxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const q = query.trim();
    if (q.length < 2) {
      setResults([]);
      return;
    }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(async () => {
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(q)}`, {
          signal: ctrl.signal,
        });
        const data = await res.json();
        setResults(data.results ?? []);
        setActive(0);
        setOpen(true);
      } catch {
        /* aborted */
      } finally {
        setLoading(false);
      }
    }, 180);
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [query]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  function pick(s: Suggestion) {
    if (guessedIds.includes(s.id)) return;
    onPick(s.id);
    setQuery("");
    setResults([]);
    setOpen(false);
  }

  function onKeyDown(e: React.KeyboardEvent) {
    if (!open || results.length === 0) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((a) => (a + 1) % results.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => (a - 1 + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      const s = results[active];
      if (s) pick(s);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  return (
    <div ref={boxRef} className="relative">
      <div className="relative">
        <svg
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sand-500"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.3-4.3" />
        </svg>
        <input
          className="input pl-11"
          placeholder={disabled ? "Game over" : "Type a movie title…"}
          value={query}
          disabled={disabled}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => results.length > 0 && setOpen(true)}
          onKeyDown={onKeyDown}
          autoComplete="off"
          aria-label="Guess a movie"
        />
        {loading && (
          <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-sand-500">
            …
          </span>
        )}
      </div>

      <AnimatePresence>
        {open && results.length > 0 && (
          <motion.ul
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
            className="absolute z-30 mt-2 w-full overflow-hidden rounded-xl border border-ink-700 bg-ink-900 shadow-lift"
          >
            {results.map((s, i) => {
              const used = guessedIds.includes(s.id);
              const poster = tmdbPosterUrl(s.posterPath, "w92");
              return (
                <li key={s.id}>
                  <button
                    type="button"
                    disabled={used}
                    onMouseEnter={() => setActive(i)}
                    onClick={() => pick(s)}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${
                      used
                        ? "cursor-not-allowed opacity-40"
                        : i === active
                        ? "bg-ink-800"
                        : "hover:bg-ink-850"
                    }`}
                  >
                    {poster ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={poster}
                        alt=""
                        className="h-12 w-8 shrink-0 rounded object-cover"
                      />
                    ) : (
                      <div className="h-12 w-8 shrink-0 rounded bg-ink-800" />
                    )}
                    <span className="flex-1 text-sm font-medium text-sand-100">
                      {s.title}
                    </span>
                    <span className="text-sm text-sand-500">{s.year ?? "—"}</span>
                    {used && (
                      <span className="text-xs text-sand-500">guessed</span>
                    )}
                  </button>
                </li>
              );
            })}
          </motion.ul>
        )}
      </AnimatePresence>
    </div>
  );
}
