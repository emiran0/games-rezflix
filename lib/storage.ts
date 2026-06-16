import { mkdir, writeFile } from "fs/promises";
import path from "path";

/**
 * Avatar storage. Dev implementation writes to /public/uploads so files are
 * served statically. In production this is the seam to swap for object storage
 * (Vercel Blob / Supabase / S3) — keep the same (userId, file) -> url contract.
 */
const MAX_BYTES = 2 * 1024 * 1024; // 2 MB
const EXT_BY_TYPE: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

export function validateAvatar(file: Blob): string | null {
  if (!EXT_BY_TYPE[file.type]) return "Use a JPG, PNG or WebP image";
  if (file.size > MAX_BYTES) return "Image must be 2 MB or smaller";
  return null;
}

export async function saveAvatar(userId: string, file: Blob): Promise<string> {
  const ext = EXT_BY_TYPE[file.type] ?? "jpg";
  const dir = path.join(process.cwd(), "public", "uploads", "avatars");
  await mkdir(dir, { recursive: true });
  const filename = `${userId}-${Date.now()}.${ext}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  await writeFile(path.join(dir, filename), bytes);
  return `/uploads/avatars/${filename}`;
}
