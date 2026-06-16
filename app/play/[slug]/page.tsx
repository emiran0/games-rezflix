import { GameBoard } from "@/components/game/GameBoard";

export default function PlayPage({ params }: { params: { slug: string } }) {
  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <GameBoard slug={params.slug} />
    </div>
  );
}
