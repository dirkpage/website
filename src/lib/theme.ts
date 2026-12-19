// Light/dark theme. html[data-theme] holds the current theme. A visitor's
// explicit choice is saved in localStorage; with no saved choice the site
// follows the system setting, live.
//
// Imported directly by tests/unit/theme.test.mjs, so keep it free of React,
// Next and path aliases.

export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "theme";

// The browser's localStorage, or undefined. With site data blocked, just
// reading window.localStorage throws.
export function browserStorage(): Storage | undefined {
  try {
    return window.localStorage;
  } catch {
    return undefined;
  }
}

export function readSavedTheme(storage: Pick<Storage, "getItem"> | undefined): Theme | null {
  let value: string | null = null;
  try {
    value = storage?.getItem(THEME_STORAGE_KEY) ?? null;
  } catch {
    // Storage can throw when it is blocked; treat that as no saved choice.
  }
  return value === "light" || value === "dark" ? value : null;
}

export function saveTheme(storage: Pick<Storage, "setItem"> | undefined, theme: Theme): void {
  try {
    storage?.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Blocked storage: the choice lasts until the page is reloaded.
  }
}

// Runs inline in <head> before first paint, so it must be self-contained.
// Keep the "theme" key in step with THEME_STORAGE_KEY.
export const themeInitScript =
  '(function(){var d=document.documentElement,k="theme",m=window.matchMedia("(prefers-color-scheme: dark)");function s(){var v=null;try{v=localStorage.getItem(k)}catch(e){}return v==="light"||v==="dark"?v:null}function a(){d.dataset.theme=s()||(m.matches?"dark":"light")}a();m.addEventListener("change",function(){if(!s())a()})})()';
