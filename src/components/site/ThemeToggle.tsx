"use client";

import { useSyncExternalStore } from "react";
import { browserStorage, saveTheme, type Theme } from "@/lib/theme";

// Watches html[data-theme], which the inline theme script sets before paint.
function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

const getTheme = () => (document.documentElement.dataset.theme as Theme | undefined) ?? null;
const getServerTheme = () => null;

// Light/dark switch. Hidden by globals.css when JavaScript is off (no
// data-theme). The icon is chosen by CSS from data-theme, so it is right
// before hydration; aria-pressed follows once the component has hydrated.
export default function ThemeToggle() {
  const theme = useSyncExternalStore(subscribe, getTheme, getServerTheme);

  function toggle() {
    const next: Theme = getTheme() === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    saveTheme(browserStorage(), next);
  }

  return (
    <button
      type="button"
      data-theme-toggle
      aria-label="Dark mode"
      aria-pressed={theme === null ? undefined : theme === "dark"}
      onClick={toggle}
      className="inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md border-[1.5px] border-ink bg-card text-ink shadow-pop motion-safe:transition-transform motion-safe:hover:-translate-x-px motion-safe:hover:-translate-y-px motion-safe:active:translate-x-0.5 motion-safe:active:translate-y-0.5"
    >
      {/* Moon in light mode (switch to dark), sun in dark mode. */}
      <svg className="size-4 dark:hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
      </svg>
      <svg className="hidden size-4 dark:block" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
      </svg>
    </button>
  );
}
