import Link from "next/link";
import type { Band, GameProject } from "@/content/projects";

const BANDS: Record<Band, string> = {
  accent: "bg-accent",
  highlight: "bg-highlight",
  "accent-alt": "bg-accent-alt",
};

// A game as a cartridge: a coloured label band over a card body.
export default function CartridgeCard({ game }: { game: GameProject }) {
  return (
    <Link
      href={game.href}
      className="group block border-2 border-ink bg-card shadow-pop motion-safe:transition-[translate,box-shadow] motion-safe:hover:-translate-x-px motion-safe:hover:-translate-y-px motion-safe:hover:shadow-[4px_4px_0_var(--ink)] motion-safe:active:translate-x-0.5 motion-safe:active:translate-y-0.5 motion-safe:active:shadow-[1px_1px_0_var(--ink)]"
    >
      <div className={`flex h-20 items-center justify-center border-b-2 border-ink font-pixel text-xl tracking-wider text-on-accent uppercase ${BANDS[game.band]}`}>
        {game.title}
      </div>
      <div className="flex items-baseline justify-between gap-3 px-3 py-2 font-mono text-xs">
        <span>{game.players}</span>
        <span className="underline decoration-accent decoration-2 underline-offset-4 group-hover:decoration-ink">play ›</span>
      </div>
    </Link>
  );
}
