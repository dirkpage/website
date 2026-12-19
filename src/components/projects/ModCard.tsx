import ExternalMark from "@/components/site/ExternalMark";
import type { ModProject } from "@/content/projects";

const CARD = "block h-full rounded-md border-[1.5px] border-ink bg-card px-4 py-3 shadow-pop";
const MOVE =
  "motion-safe:transition-[translate,box-shadow] motion-safe:hover:-translate-x-px motion-safe:hover:-translate-y-px motion-safe:hover:shadow-[4px_4px_0_var(--ink)] motion-safe:active:translate-x-0.5 motion-safe:active:translate-y-0.5 motion-safe:active:shadow-[1px_1px_0_var(--ink)]";
const TAG = "rounded border-[1.5px] border-ink-muted px-1.5 py-0.5 font-mono text-xs text-ink-muted";

// A mod in the paper pop card style. A published mod links to its page (in
// the same tab); one still in progress is a plain card with a status tag.
export default function ModCard({ mod }: { mod: ModProject }) {
  const body = (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <span className={TAG}>{mod.game}</span>
        {mod.status && <span className="rounded bg-highlight px-1.5 py-0.5 font-mono text-xs text-on-accent">{mod.status}</span>}
      </div>
      <h3 className="mt-2 font-medium">{mod.title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-ink-muted">{mod.description}</p>
      {mod.href && (
        <p className="mt-2 text-sm underline decoration-accent decoration-2 underline-offset-4">
          Nexus Mods
          <ExternalMark />
        </p>
      )}
    </>
  );
  return mod.href ? (
    <a data-mod href={mod.href} className={`${CARD} ${MOVE}`}>
      {body}
    </a>
  ) : (
    <div data-mod className={CARD}>
      {body}
    </div>
  );
}
