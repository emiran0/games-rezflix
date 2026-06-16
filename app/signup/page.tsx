"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function SignupPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  function update(key: keyof typeof form) {
    return (e: React.ChangeEvent<HTMLInputElement>) =>
      setForm((f) => ({ ...f, [key]: e.target.value }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create account");
        setLoading(false);
        return;
      }
      // Auto sign-in after signup.
      const login = await signIn("credentials", {
        redirect: false,
        identifier: form.email,
        password: form.password,
      });
      if (login?.error) {
        router.push("/login");
        return;
      }
      router.push("/settings");
      router.refresh();
    } catch {
      setError("Network error — try again");
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col px-4 py-16">
      <h1 className="font-display text-3xl font-semibold text-sand-50">
        Create your account
      </h1>
      <p className="mt-1 text-sand-400">
        Save scores, add an avatar, and climb the leaderboard.
      </p>
      <div className="card mt-6 p-6">
        <form onSubmit={onSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-sand-300">
              Username
            </label>
            <input
              className="input"
              value={form.username}
              onChange={update("username")}
              autoComplete="username"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-sand-300">
              Email
            </label>
            <input
              type="email"
              className="input"
              value={form.email}
              onChange={update("email")}
              autoComplete="email"
              required
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium text-sand-300">
              Password
            </label>
            <input
              type="password"
              className="input"
              value={form.password}
              onChange={update("password")}
              autoComplete="new-password"
              required
            />
            <p className="mt-1 text-xs text-sand-500">At least 8 characters.</p>
          </div>
          {error && <p className="text-sm text-clue-red">{error}</p>}
          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full py-2.5"
          >
            {loading ? "Creating…" : "Create account"}
          </button>
        </form>
      </div>
      <p className="mt-4 text-center text-sm text-sand-400">
        Already have an account?{" "}
        <Link href="/login" className="text-accent-400 hover:underline">
          Sign in
        </Link>
      </p>
    </div>
  );
}
