"use client";

import { useEffect, useRef, useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Avatar } from "@/components/ui/Avatar";

export default function SettingsPage() {
  const { data: session, status, update } = useSession();
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") router.push("/login?callbackUrl=/settings");
  }, [status, router]);

  if (status !== "authenticated") {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center text-sand-400">
        Loading…
      </div>
    );
  }

  const user = session.user;

  async function onUpload(e: React.FormEvent) {
    e.preventDefault();
    const file = fileRef.current?.files?.[0];
    if (!file) {
      setError("Choose an image first");
      return;
    }
    setError(null);
    setMessage(null);
    setSaving(true);
    const body = new FormData();
    body.append("avatar", file);
    const res = await fetch("/api/profile", { method: "PATCH", body });
    const data = await res.json();
    setSaving(false);
    if (!res.ok) {
      setError(data.error ?? "Upload failed");
      return;
    }
    setPreview(data.avatarUrl);
    setMessage("Avatar updated!");
    await update({ image: data.avatarUrl });
    router.refresh();
  }

  // Show the chosen image immediately, before the user saves.
  function onSelectFile() {
    const file = fileRef.current?.files?.[0];
    setError(null);
    setMessage(null);
    setPreview((prev) => {
      if (prev && prev.startsWith("blob:")) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : prev;
    });
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl font-semibold text-sand-50">
        Profile settings
      </h1>
      <div className="card mt-6 p-6">
        <div className="flex items-center gap-4">
          <Avatar
            username={user.username ?? "?"}
            src={preview ?? user.image}
            size="lg"
          />
          <div>
            <p className="font-display text-lg text-sand-50">{user.username}</p>
            <p className="text-sm text-sand-400">{user.email}</p>
          </div>
        </div>

        <form onSubmit={onUpload} className="mt-6 space-y-3">
          <label className="block text-sm font-medium text-sand-300">
            Profile picture
          </label>
          <input
            ref={fileRef}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={onSelectFile}
            className="block w-full text-sm text-sand-400 file:mr-3 file:rounded-lg file:border-0 file:bg-ink-800 file:px-4 file:py-2 file:text-sm file:text-sand-100 hover:file:bg-ink-700"
          />
          <p className="text-xs text-sand-500">
            JPG, PNG or WebP, up to 2 MB. Your selection previews above before you save.
          </p>
          {error && <p className="text-sm text-clue-red">{error}</p>}
          {message && <p className="text-sm text-clue-green">{message}</p>}
          <button type="submit" disabled={saving} className="btn-primary py-2.5">
            {saving ? "Uploading…" : "Save avatar"}
          </button>
        </form>
      </div>

      <p className="mt-4 text-center text-sm text-sand-400">
        <Link
          href={`/profile/${user.username}`}
          className="text-accent-400 hover:underline"
        >
          View your profile →
        </Link>
      </p>
    </div>
  );
}
