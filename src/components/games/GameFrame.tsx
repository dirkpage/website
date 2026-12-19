import type { ReactNode } from "react";
import SiteFooter from "@/components/site/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader";
import DesktopOnlyNote from "./DesktopOnlyNote";

export type KeyHint = { keys: string; action: string };

// Shared chrome for every game page: the site header with a back link to the
// games list, the game's title (and optional score or other display), a note
// for phones and touch screens, the play area and the controls.
//
// The play area is wrapped in .legacy-fence (see globals.css), which gives the
// game browser-default styling instead of Tailwind's reset. The fence reverts
// every property, so it carries no styles of its own: the sideways scrolling
// for windows narrower than the game lives on the wrapper around it. Nothing
// around the play area is positioned, so the game's own measurements hold.
export default function GameFrame({
  title,
  keys,
  hud,
  className = "",
  children,
}: {
  title: string;
  keys?: KeyHint[];
  hud?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`flex min-h-dvh flex-col ${className ?? ""}`}>
      <SiteHeader current="projects" back={{ href: "/projects/#games", label: "projects" }} wide />
      <main className="mx-auto w-full max-w-[1440px] flex-1 px-5 sm:px-8">
        <div className="flex flex-wrap items-baseline justify-between gap-3 pt-4">
          <h1 className="font-pixel text-3xl sm:text-4xl">{title}</h1>
          {hud && <div className="rounded-md border-[1.5px] border-ink bg-card px-3 py-1 font-mono text-sm shadow-pop">{hud}</div>}
        </div>
        <div className="mt-4 max-w-md">
          <DesktopOnlyNote single />
        </div>
        {/* Sprites draw up to about 80px past the court's edges, as they do on
            main. From 2xl (1536px) the court fits with room around it, so
            nothing clips. Narrower, the play area scrolls sideways, and
            padding inside the scroller leaves room for the sprites, so they
            are not cut off and it never scrolls up and down. The negative
            top margin keeps the court where it was; the padding beside it
            starts at the page edge (the -mx) so the page never scrolls. */}
        <div className="-mx-5 -mt-16 overflow-x-auto px-5 pt-20 pb-20 sm:-mx-8 sm:px-14 2xl:mx-0 2xl:mt-4 2xl:overflow-visible 2xl:p-0">
          <div data-play-area className="legacy-fence">
            {children}
          </div>
        </div>
        {keys && keys.length > 0 && (
          <ul aria-label="Controls" className="mt-4 flex flex-wrap gap-x-5 gap-y-2 font-mono text-sm text-ink-muted">
            {keys.map(({ keys: key, action }) => (
              <li key={key} className="flex items-center gap-2">
                <kbd className="rounded border-[1.5px] border-ink-muted px-1.5 py-0.5 font-mono text-xs text-ink">{key}</kbd>
                {action}
              </li>
            ))}
          </ul>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
