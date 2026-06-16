import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { saveAvatar, validateAvatar } from "@/lib/storage";

/** Update the signed-in user's avatar (multipart form, field `avatar`). */
export async function PATCH(req: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }

  const form = await req.formData();
  const file = form.get("avatar");
  // Node 18 has no global `File`; uploaded files are Blobs (File extends Blob).
  if (!(file instanceof Blob)) {
    return NextResponse.json({ error: "No image provided" }, { status: 400 });
  }

  const invalid = validateAvatar(file);
  if (invalid) return NextResponse.json({ error: invalid }, { status: 400 });

  const avatarUrl = await saveAvatar(session.user.id, file);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { avatarUrl },
  });

  return NextResponse.json({ avatarUrl });
}
