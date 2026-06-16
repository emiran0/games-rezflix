import Image from "next/image";

const SIZES = { sm: 28, md: 40, lg: 96 } as const;

export function Avatar({
  username,
  src,
  size = "md",
}: {
  username: string;
  src?: string | null;
  size?: keyof typeof SIZES;
}) {
  const px = SIZES[size];
  if (src) {
    // Local previews (blob:/data:) can't go through the image optimizer.
    const local = src.startsWith("blob:") || src.startsWith("data:");
    return (
      <Image
        src={src}
        alt={username}
        width={px}
        height={px}
        unoptimized={local}
        className="rounded-full object-cover ring-1 ring-ink-700"
        style={{ width: px, height: px }}
      />
    );
  }
  const initial = username.charAt(0).toUpperCase();
  return (
    <div
      className="flex items-center justify-center rounded-full bg-accent-600/30 font-semibold text-accent-400 ring-1 ring-ink-700"
      style={{ width: px, height: px, fontSize: px * 0.4 }}
      aria-hidden
    >
      {initial}
    </div>
  );
}
