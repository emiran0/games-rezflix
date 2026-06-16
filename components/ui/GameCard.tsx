import Link from "next/link";

export function GameCard({
  slug,
  name,
  description,
  badge,
}: {
  slug: string;
  name: string;
  description: string;
  badge?: string;
}) {
  return (
    <Link
      href={`/play/${slug}`}
      className="card group relative flex flex-col gap-3 p-6 transition-colors duration-200 hover:border-accent-500/60 hover:bg-ink-850"
    >
      <div className="flex items-center justify-between">
        <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-accent-500/15 text-accent-400 transition-colors duration-200 group-hover:bg-accent-500/25">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="4" width="20" height="16" rx="2" />
            <path d="M7 4v16M17 4v16M2 9h5M2 15h5M17 9h5M17 15h5" />
          </svg>
        </span>
        {badge && (
          <span className="rounded-full border border-accent-500/40 bg-accent-500/10 px-2.5 py-0.5 text-xs font-medium text-accent-400">
            {badge}
          </span>
        )}
      </div>
      <h3 className="text-xl font-semibold tracking-tight text-sand-50">{name}</h3>
      <p className="text-sm leading-relaxed text-sand-400">{description}</p>
      <span className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-accent-400 transition-transform duration-200 group-hover:translate-x-0.5">
        Play today&apos;s puzzle
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M5 12h14M13 6l6 6-6 6" />
        </svg>
      </span>
    </Link>
  );
}
