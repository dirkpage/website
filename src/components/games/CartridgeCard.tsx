import Link from "next/link";
import NotesLink from "@/components/projects/NotesLink";
import { notesHref, type GameProject } from "@/content/projects";
import { BAND_BG } from "@/components/site/bands";

// A game as a cartridge: a coloured label band over a card body. It fills
// its grid cell, and the band takes any extra height, so it matches the size
// of a mod card beside it. The title's link covers the whole card, and the
// design notes link sits above it.
export default function CartridgeCard({ game }: { game: GameProject }) {
  return (
    <div
      data-game
      className="group relative flex h-full flex-col border-2 border-ink bg-card shadow-pop motion-safe:transition-[translate,box-shadow] motion-safe:hover:-translate-x-px motion-safe:hover:-translate-y-px motion-safe:hover:shadow-[4px_4px_0_var(--ink)] motion-safe:active:translate-x-0.5 motion-safe:active:translate-y-0.5 motion-safe:active:shadow-[1px_1px_0_var(--ink)]"
    >
      <div className={`flex min-h-20 flex-1 items-center justify-center border-b-2 border-ink font-pixel text-xl tracking-wider text-on-accent uppercase ${BAND_BG[game.band]}`}>
        <Link href={game.href} className="after:absolute after:inset-0">
          {game.title}
        </Link>
      </div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 px-3 py-2 font-mono text-xs">
        <span>{game.players}</span>
        <NotesLink href={notesHref(game)} />
        <span aria-hidden="true" className="underline decoration-accent decoration-2 underline-offset-4 group-hover:decoration-ink">
          play ›
        </span>
      </div>
    </div>
  );
}
