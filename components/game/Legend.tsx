const ITEMS = [
  { color: "bg-clue-green", label: "Exact match" },
  { color: "bg-clue-yellow", label: "Close (year ±5 / revenue within 15%)" },
  { color: "bg-clue-red", label: "Far off — arrow points toward the answer" },
  { color: "bg-clue-gray", label: "Unknown / no data" },
];

export function Legend() {
  return (
    <div className="card p-5">
      <h2 className="font-display text-lg font-semibold text-sand-100">
        How to play
      </h2>
      <p className="mt-1 text-sm text-sand-400">
        Guess today&apos;s movie. Each guess reveals how it compares across year,
        director, cast, genres, revenue and country.
      </p>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {ITEMS.map((item) => (
          <div key={item.label} className="flex items-center gap-2.5">
            <span className={`h-4 w-4 rounded ${item.color}`} />
            <span className="text-sm text-sand-300">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
