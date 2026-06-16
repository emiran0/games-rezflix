export function Footer() {
  return (
    <footer className="border-t border-ink-800/70 py-8">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 text-sm text-sand-500 sm:flex-row">
        <p className="font-display text-base text-sand-300">Rezflix</p>
        <p>
          Daily movie & TV guessing games. Data from{" "}
          <a
            href="https://www.themoviedb.org/"
            target="_blank"
            rel="noreferrer"
            className="text-accent-400 transition-colors hover:text-accent-500"
          >
            TMDb
          </a>
          .
        </p>
        <p className="text-sand-500">© {new Date().getFullYear()}</p>
      </div>
    </footer>
  );
}
