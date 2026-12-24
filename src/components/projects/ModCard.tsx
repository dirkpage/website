import { notesHref, type ModProject } from "@/content/projects";
import NotesLink from "./NotesLink";

const CARD = "relative h-full rounded-md border-[1.5px] border-ink bg-card px-4 py-3 shadow-pop";
const MOVE =
  "motion-safe:transition-[translate,box-shadow] motion-safe:hover:-translate-x-px motion-safe:hover:-translate-y-px motion-safe:hover:shadow-[4px_4px_0_var(--ink)] motion-safe:active:translate-x-0.5 motion-safe:active:translate-y-0.5 motion-safe:active:shadow-[1px_1px_0_var(--ink)]";
const TAG = "rounded border-[1.5px] border-ink-muted px-1.5 py-0.5 font-mono text-xs text-ink-muted";

// A mod in the paper pop card style. A published mod's title links to its
// page (in the same tab) and covers the whole card, with the design notes link
// above it; one still in progress is a plain card with a status tag.
export default function ModCard({ mod }: { mod: ModProject }) {
  const notes = notesHref(mod);
  return (
    <div data-mod className={mod.href ? `${CARD} ${MOVE}` : CARD}>
      <div className="flex flex-wrap items-center gap-2">
        <span className={TAG}>{mod.game}</span>
        {mod.status && <span className="rounded bg-highlight px-1.5 py-0.5 font-mono text-xs text-on-accent">{mod.status}</span>}
      </div>
      <h3 className="mt-2 font-medium">
        {mod.href ? (
          <a href={mod.href} className="after:absolute after:inset-0">
            {mod.title}
            <span className="sr-only"> on Nexus Mods (opens another site)</span>
          </a>
        ) : (
          mod.title
        )}
      </h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{mod.description}</p>
      {(mod.href || notes) && (
        <div className="mt-2 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 text-sm">
          <NotesLink href={notes} />
          {mod.href && (
            <span aria-hidden="true" className="underline decoration-accent decoration-2 underline-offset-4">
              Nexus Mods ↗
            </span>
          )}
        </div>
      )}
    </div>
  );
}
