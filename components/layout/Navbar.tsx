"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { Avatar } from "@/components/ui/Avatar";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/play/popular-movies", label: "Play" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();
  const user = session?.user;

  return (
    <header className="sticky top-0 z-40 border-b border-ink-800/70 bg-ink-950/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2.5">
          <span
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-700 bg-black text-xl font-extrabold leading-none"
            style={{ color: "#E50914" }}
          >
            R
          </span>
          <span className="flex flex-col leading-none">
            <span className="text-[0.62rem] font-semibold uppercase tracking-[0.25em] text-sand-400">
              Games
            </span>
            <span className="text-lg font-bold tracking-tight text-sand-50">
              Rezflix
            </span>
          </span>
        </Link>

        <nav className="flex items-center gap-1">
          {LINKS.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  active
                    ? "text-sand-50"
                    : "text-sand-400 hover:text-sand-100"
                }`}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-accent-500" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          {status === "loading" ? (
            <div className="h-8 w-8 animate-pulse rounded-full bg-ink-800" />
          ) : user ? (
            <div className="flex items-center gap-2">
              <Link
                href={`/profile/${user.username}`}
                className="flex items-center gap-2 rounded-full p-1 pr-3 transition-colors hover:bg-ink-850"
              >
                <Avatar username={user.username ?? "?"} src={user.image} size="sm" />
                <span className="text-sm font-medium text-sand-100">
                  {user.username}
                </span>
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="btn-ghost px-3 py-1.5 text-xs"
              >
                Sign out
              </button>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-ghost px-3 py-1.5">
                Sign in
              </Link>
              <Link href="/signup" className="btn-primary px-3 py-1.5">
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
