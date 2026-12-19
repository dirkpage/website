import Link from "next/link";
import type { GameProject } from "@/content/projects";
import { BAND_BG } from "@/components/site/bands";

// A game as a cartridge: a coloured label band over a card body. It fills
// its grid cell, and the band takes any extra height, so it matches the size
// of a mod card beside it.
export default function CartridgeCard({ game }: { game: GameProject }) {
  return (
    <Link
      data-game
      href={game.href}
      className="group flex h-full flex-col border-2 border-ink bg-card shadow-pop motion-safe:transition-[translate,box-shadow] motion-safe:hover:-translate-x-px motion-safe:hover:-translate-y-px motion-safe:hover:shadow-[4px_4px_0_var(--ink)] motion-safe:active:translate-x-0.5 motion-safe:active:translate-y-0.5 motion-safe:active:shadow-[1px_1px_0_var(--ink)]"
    >
      <div className={`flex min-h-20 flex-1 items-center justify-center border-b-2 border-ink font-pixel text-xl tracking-wider text-on-accent uppercase ${BAND_BG[game.band]}`}>
        {game.title}
      </div>
      <div className="flex items-baseline justify-between gap-3 px-3 py-2 font-mono text-xs">
        <span>{game.players}</span>
        <span className="underline decoration-accent decoration-2 underline-offset-4 group-hover:decoration-ink">play ›</span>
      </div>
    </Link>
  );
}
