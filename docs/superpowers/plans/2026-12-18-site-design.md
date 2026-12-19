# dirkpage.dev Site Design Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give dirkpage.dev a personal "paper pop" look with a light/dark switch, a fuller home page, a games section with shared game chrome, a custom favicon and phone-friendly pages, styled with Tailwind CSS v4.

**Architecture:** Colour tokens live once in `src/styles/tokens.css` as CSS variables that switch on `html[data-theme]`, and Tailwind exposes them through `@theme inline`. An inline head script sets `data-theme` before first paint. Shared components (`SiteHeader`, `SiteFooter`, `PopCard`, `CartridgeCard`, `GameFrame`) build every page. `GameFrame` fences the play area from Tailwind's reset. Page text lives in typed content files.

**Tech Stack:** Next.js 16.5.3 App Router (static export), React 19.3, TypeScript 5.9, Tailwind CSS v4 with `@tailwindcss/turbopack`, `next/font/google`, Node's built-in test runner for unit tests, Puppeteer (already a dev dependency) for site checks.

**Spec:** `docs/superpowers/specs/2026-12-18-site-design-design.md`. Read it before starting any task. It holds the colour table, type roles, page structure and the reasons behind them.

## Global Constraints

- Run `nvm use` in the shell before any command; `.nvmrc` says Node 24 (the shell's default is Node 20, which can't run `.ts` imports).
- pnpm only (`pnpm@10.34.10`), never npm or yarn.
- Before writing Next code, read the matching guide in `node_modules/next/dist/docs/`. This Next version differs from older ones.
- Keep `output: "export"`, `trailingSlash: true`, `images.unoptimized: true` and `experimental.globalNotFound: true` in `next.config.ts`.
- Do not change `src/components/Shuttlecock/**`, except the one `mouseHandler` line in Task 9.
- Do not change `resume/resume.css`, `resume/build-pdf.mjs` or `resume/resume.md`.
- Commit messages and code never mention AI tools and carry no co-author trailers.
- Do not push, and do not merge into `main`.
- Every task ends with `pnpm exec tsc --noEmit`, `pnpm lint` and `pnpm build` passing.
- No request to a third-party origin at visit time: fonts only via `next/font/google`, no CDN links.
- Colour values, fonts and shapes come from the spec's "Visual design" section verbatim.

## Review Focus

1. **Bad or unavailable saved theme:** `localStorage` holds a junk value (`"blue"`) or throws (blocked storage). The site should fall back to the system setting without errors. Tested in Task 2.
2. **Theme across navigation:** after toggling, client-side navigation (home → games) and full loads into a different root layout (home → resume → back) keep the chosen theme, with no flash. Tested by `checkThemeAcrossNavigation` (Task 4, extended in Task 5).
3. **Very narrow phones:** at 320 px wide, no page except the game play area scrolls sideways. Tested in Task 4 (widths include 320).
4. **Keyboard-only use:** the theme switch can be reached with Tab and flipped with Space, and focus is visible. Tested in Task 4 (`checkToggleKeyboard`).
5. **Aim after the play area scrolls sideways:** at 1280 px the play area overflows, and a visitor scrolls it. The crosshair must still follow the mouse. Tested in Task 9 (`checkBadmintonAim`, play-area scroll case).

---

## File map

| File | Responsibility |
|---|---|
| `next.config.ts` | add the Tailwind Turbopack loader |
| `src/styles/tokens.css` | colour variables per theme, `color-scheme` |
| `src/app/globals.css` | Tailwind import, tokens import, `@theme inline`, dark variant, base styles, legacy fence |
| `src/app/fonts.ts` | the four `next/font/google` fonts |
| `src/lib/theme.ts` | theme type, storage key, `readSavedTheme`, `applyTheme`, `themeInitScript` |
| `src/components/site/ThemeToggle.tsx` | client switch button |
| `src/components/site/mark.ts` | the "d" mark's SVG path data, shared by favicon and header |
| `src/components/site/Mark.tsx` | inline SVG mark using theme tokens |
| `src/components/site/SiteHeader.tsx` | header: mark, wordmark, nav, switch |
| `src/components/site/SiteFooter.tsx` | footer links |
| `src/components/site/PopCard.tsx` | outlined card link with hard shadow |
| `src/components/site/ThemeScript.tsx` | `<script>` tag with `themeInitScript` |
| `src/content/games.ts` | list of games |
| `src/content/home.ts` | all home page copy |
| `src/components/games/CartridgeCard.tsx` | cartridge card and placeholder |
| `src/components/games/DesktopOnlyNote.tsx` | "needs a keyboard and mouse" note |
| `src/components/games/GameFrame.tsx` | shared game page chrome and fence |
| `src/app/(site)/layout.tsx` | fonts, theme script, `data-theme` defaults |
| `src/app/(site)/page.tsx` | home page (replaces `page.module.css`) |
| `src/app/(site)/games/page.tsx` | games page |
| `src/app/global-not-found.tsx` | styled 404 |
| `src/app/(resume)/resume-actions.css` | screen-only phone rules |
| `src/app/icon.svg`, `src/app/apple-icon.png`, `src/app/favicon.ico` | icons |
| `scripts/build-icons.mjs` | renders PNG and ICO from `icon.svg` |
| `scripts/lib/serve-out.mjs` | tiny static server for `out/` |
| `scripts/check-site.mjs` | Puppeteer checks on the built site |
| `scripts/compare-screens.mjs` | screenshot comparison of two builds |
| `tests/unit/*.test.mjs` | unit tests (`node --test`) |

Unit tests are `.test.mjs` files that import `.ts` modules directly, the same way `resume/build-pdf.mjs` imports `src/lib/resume.ts`. Modules they import must use only relative imports and erasable TypeScript syntax (no enums, no `@/` paths).

---

### Task 1: Tailwind, tokens, fonts and the legacy fence

**Files:**
- Modify: `package.json`, `next.config.ts`, `src/app/globals.css`, `src/app/(site)/layout.tsx`
- Create: `src/styles/tokens.css`, `src/app/fonts.ts`, `tests/unit/tokens.test.mjs`

**Interfaces:**
- Produces: Tailwind colour utilities `paper`, `paper-2`, `card`, `ink`, `ink-muted`, `hairline`, `accent`, `highlight`, `accent-alt`, `on-accent` (for example `bg-paper`, `text-ink`, `border-ink`); font utilities `font-display`, `font-sans`, `font-pixel`, `font-mono`; shadow utility `shadow-pop` (`3px 3px 0 var(--ink)`); variant `dark:` keyed on `html[data-theme="dark"]`; CSS class `legacy-fence`; `package.json` script `"test": "node --test tests/unit/"`.
- Produces from `src/app/fonts.ts`: `fraunces`, `inter`, `pixelify`, `jetbrainsMono` (each a `next/font` result with `.variable`), and `fontVariables: string` (all four `.variable` classes joined by spaces).

- [ ] **Step 1: Install Tailwind.** Read `node_modules/next/dist/docs/app/getting-started/css.md` (Tailwind section). Run `pnpm add -D tailwindcss @tailwindcss/turbopack`, and add the `turbopack.rules` entry for `*.css` to `next.config.ts` exactly as the guide shows, keeping all existing options and comments.

- [ ] **Step 2: Write the failing token test** `tests/unit/tokens.test.mjs`. It reads `src/styles/tokens.css` and parses three blocks: `:root { … }` (light), `[data-theme="dark"] { … }` (dark) and `:root:not([data-theme]) { … }` inside `@media (prefers-color-scheme: dark)` (dark fallback). Tests:
  - `light and dark define every token`: each block defines exactly `--paper --paper-2 --card --ink --ink-muted --hairline --accent --highlight --accent-alt --on-accent`.
  - `values match the spec`: light `--paper` is `#F6F1E6`, `--accent` is `#FF6B4A`, `--accent-alt` is `#4A7BFF`; dark `--paper` is `#17151F`, `--accent` is `#FF8A4C`, `--accent-alt` is `#FF5C8A`, `--highlight` is `#FFD23F` (compare case-insensitively).
  - `dark fallback equals dark`: the media-query block has the same values as `[data-theme="dark"]`.
  - `contrast meets AA` (WCAG relative-luminance formula, ratio ≥ 4.5) in both themes for: `ink` on `paper`, `paper-2`, `card`; `ink-muted` on `paper`, `paper-2`, `card`; `on-accent` on `accent`, `highlight`, `accent-alt`. Dark only: `accent`, `highlight`, `accent-alt` on `paper`.

- [ ] **Step 3: Add `"test": "node --test tests/unit/"` to `package.json` and run `pnpm test`.** Expected: FAIL, because `src/styles/tokens.css` does not exist.

- [ ] **Step 4: Write `src/styles/tokens.css`** with the three blocks above and all ten values per theme from the spec's colour table. Each block also sets `color-scheme` (`light` or `dark`).

- [ ] **Step 5: Run `pnpm test`.** Expected: PASS.

- [ ] **Step 6: Rewrite `src/app/globals.css`:**
  - `@import "tailwindcss";` then `@import "../styles/tokens.css";`.
  - `@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));` Without JavaScript `data-theme` is missing, and the tokens' media-query fallback still themes the page. Only `dark:` utilities don't apply then, so prefer tokens over `dark:` utilities.
  - `@theme inline` mapping `--color-<name>: var(--<name>)` for the ten tokens; `--font-display: var(--font-fraunces), Georgia, serif`, `--font-sans: var(--font-inter), system-ui, sans-serif`, `--font-pixel: var(--font-pixelify), monospace`, `--font-mono: var(--font-jetbrains-mono), ui-monospace, monospace`; `--shadow-pop: 3px 3px 0 var(--ink)`.
  - Base layer: `body` uses `bg-paper text-ink font-sans` and antialiasing; a global `:focus-visible` outline of 2px `var(--accent-alt)` with a 2px offset; under `prefers-reduced-motion: reduce`, transitions and transforms off.
  - The fence, in `@layer base`: `.legacy-fence, .legacy-fence * { all: revert-layer; }`, with a comment explaining that it rolls elements back to browser defaults (undoing preflight) while inline styles and CSS modules, which outrank layered rules, still apply. It also says the fence goes away with the game-sizing follow-up. This replaces the old `box-sizing` comment.

- [ ] **Step 7: Create `src/app/fonts.ts`.** Read `node_modules/next/dist/docs/app/api-reference/components/font.md`. Fonts: Fraunces (weight 500, `variable: "--font-fraunces"`), Inter (400 and 500, `--font-inter`), Pixelify Sans (500, `--font-pixelify`, `preload: false`), JetBrains Mono (400, `--font-jetbrains-mono`, `preload: false`). All use `subsets: ["latin"]` and `display: "swap"`. Export `fontVariables`.

- [ ] **Step 8: In `src/app/(site)/layout.tsx`, put `fontVariables` on `<html>`.** The current home page and badminton page keep their CSS modules for now.

- [ ] **Step 9: Verify the build and that the resume is untouched.** Run `pnpm build`. Then run `grep -l "tailwindcss\|--color-paper" $(grep -o '/_next/static/[^"]*\.css' out/resume/index.html | sed 's#^#out#')`. Expected: no output; the resume route's CSS contains no Tailwind. If it does, narrow the Turbopack rule's glob so `resume/` and `src/app/(resume)/` CSS is excluded, and rerun.

- [ ] **Step 10: Run `pnpm exec tsc --noEmit && pnpm lint`, then commit** with the message "Add Tailwind CSS, design tokens and site fonts".

---

### Task 2: Theme logic and switch

**Files:**
- Create: `src/lib/theme.ts`, `src/components/site/ThemeToggle.tsx`, `src/components/site/ThemeScript.tsx`, `tests/unit/theme.test.mjs`
- Modify: `src/app/(site)/layout.tsx`, `src/app/globals.css`

**Interfaces:**
- Produces from `src/lib/theme.ts`: `type Theme = "light" | "dark"`; `THEME_STORAGE_KEY = "theme"`; `readSavedTheme(storage: Pick<Storage, "getItem"> | undefined): Theme | null` (null for a missing value, a junk value or a throwing storage); `saveTheme(storage, theme: Theme): void` (swallows errors); `themeInitScript: string`.
- Produces: `<ThemeScript />` (server component rendering the inline `<script>`); `<ThemeToggle />` (client component, a `<button data-theme-toggle>` with `aria-label="Dark mode"` and `aria-pressed` true when dark).

- [ ] **Step 1: Write the failing tests** in `tests/unit/theme.test.mjs`, importing `../../src/lib/theme.ts`:
  - `readSavedTheme returns saved light/dark`, `returns null for "blue"`, `returns null when getItem throws`, `returns null for undefined storage`.
  - `init script follows system when nothing saved`: run `themeInitScript` in `node:vm` with a stub `document.documentElement.dataset = {}`, `localStorage.getItem → null` and `window.matchMedia → { matches: true, addEventListener }`. Assert `dataset.theme === "dark"`; repeat with `matches: false` and expect `"light"`.
  - `init script prefers saved choice`: saved `"light"`, system dark → `"light"`.
  - `init script survives throwing storage`: `getItem` throws, system dark → `"dark"`, and no exception.
  - `init script follows live system change only without a saved choice`: capture the `change` listener, flip `matches`, call it. With nothing saved, `dataset.theme` updates. With `"light"` saved, it stays `"light"`.

- [ ] **Step 2: Run `pnpm test`.** Expected: FAIL (module missing).

- [ ] **Step 3: Implement `src/lib/theme.ts`.** `themeInitScript` is this exact self-contained string. Keep it in sync with `THEME_STORAGE_KEY`:

```js
(function(){var d=document.documentElement,k="theme",m=window.matchMedia("(prefers-color-scheme: dark)");function s(){var v=null;try{v=localStorage.getItem(k)}catch(e){}return v==="light"||v==="dark"?v:null}function a(){d.dataset.theme=s()||(m.matches?"dark":"light")}a();m.addEventListener("change",function(){if(!s())a()})})()
```

- [ ] **Step 4: Run `pnpm test`.** Expected: PASS.

- [ ] **Step 5: Add `ThemeScript` and `ThemeToggle`.**
  - Read the theme section of `node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md` first.
  - `ThemeScript` renders `<script dangerouslySetInnerHTML={{ __html: themeInitScript }} />`.
  - In `(site)/layout.tsx`: put `<head><ThemeScript /></head>` and `suppressHydrationWarning` on `<html>`.
  - `ThemeToggle` reads `document.documentElement.dataset.theme` through `useSyncExternalStore`: subscribe with a `MutationObserver` on the `data-theme` attribute, and use a server snapshot of `null`. On click it flips the value, sets `dataset.theme` and calls `saveTheme(localStorage, next)`.
  - It renders inline sun and moon SVGs. Use CSS to show the moon in light mode and the sun in dark mode, so the icon never depends on hydration.
  - In `globals.css`, add `html:not([data-theme]) [data-theme-toggle] { display: none; }` so the switch is hidden without JavaScript.

- [ ] **Step 6: Run `pnpm exec tsc --noEmit && pnpm lint && pnpm build`, then commit** with "Add light/dark theme script and switch". The switch is placed in the header in Task 4, and its browser behaviour is tested there.

---

### Task 3: Favicon and mark

**Files:**
- Create: `src/components/site/mark.ts`, `src/components/site/Mark.tsx`, `src/app/icon.svg`, `scripts/build-icons.mjs`, `src/app/apple-icon.png`
- Replace: `src/app/favicon.ico`
- Modify: `package.json`

**Interfaces:**
- Produces: `MARK_VIEWBOX = "0 0 32 32"` and `MARK_LETTER_PATH: string` (the "d" letter outline) from `mark.ts`; `<Mark className?: string />`, an inline SVG with a rounded square in `var(--accent)` with a 1.5px `var(--ink)` outline and the letter in `var(--on-accent)`, `aria-hidden`; `package.json` script `"icons": "node scripts/build-icons.mjs"`.

- [ ] **Step 1: Draw the letter.** Hand-author `MARK_LETTER_PATH`, a lowercase "d" in the style of Fraunces at weight 500. That means a high-contrast serif d: a round bowl and an ascender with a small top-left serif, inside the 32×32 box with about 6 units of padding. Plan decision: the letter is hand-drawn as a path rather than extracted from the font file, so the build needs no font download. At 16 to 48 px the difference doesn't show.

- [ ] **Step 2: Write `src/app/icon.svg`** with the same viewBox: a rounded square (`rx="7"`) filled `#FF6B4A` with a 1.5 px `#1C1A17` stroke, and the letter path filled `#1C1A17`. It is a static file, so copy the path string in. Add a comment in `mark.ts` saying the two must match and that `pnpm icons` regenerates the PNG and ICO.

- [ ] **Step 3: Write `scripts/build-icons.mjs`.** It uses Puppeteer to:
  - Render `icon.svg` to PNGs at 16, 32 and 48 px with a transparent background.
  - Render `src/app/apple-icon.png` at 180×180: the same mark full-bleed, with the square filling the whole image, no rounded corners or outline, and no transparency (iOS applies its own mask).
  - Write `src/app/favicon.ico` as an ICO container holding the three PNGs: a 6-byte `ICONDIR` header, then 16-byte `ICONDIRENTRY`s, then the PNG data.

- [ ] **Step 4: Run `pnpm icons`** and open `src/app/apple-icon.png` and the 32 px render to check them by eye. Expected: coral square, dark "d", readable at 16 px. Run `file src/app/favicon.ico`. Expected: "MS Windows icon resource - 3 icons".

- [ ] **Step 5: Build and check the tags.** Run `pnpm build && grep -o '<link rel="\(icon\|apple-touch-icon\)"[^>]*>' out/index.html`. Expected: links to `/favicon.ico`, `/icon.svg` and `/apple-icon.png`, and the same three in `out/resume/index.html`.

- [ ] **Step 6: Run tsc and lint, then commit** with "Add custom favicon and site mark".

---

### Task 4: Site header, footer and the site check harness

**Files:**
- Create: `src/components/site/SiteHeader.tsx`, `src/components/site/SiteFooter.tsx`, `src/components/site/PopCard.tsx`, `scripts/lib/serve-out.mjs`, `scripts/check-site.mjs`
- Modify: `package.json`, `src/app/(site)/page.tsx` (temporarily render `<SiteHeader />` above the existing content; Task 5 rewrites the page)

**Interfaces:**
- Consumes: `Mark`, `ThemeToggle` (Tasks 2, 3).
- Produces:
  - `<SiteHeader current?: "work" | "games" | "resume" back?: { href: string; label: string } />`, a `<header data-site-header>`. `back` renders a "← label" link before the mark, used by the games pages.
  - `<SiteFooter />`.
  - `<PopCard href: string tone?: "accent" | "plain" external?: boolean children />`, the outlined hard-shadow card link with the hover and press movement from the spec.
  - `startServer(dir: string): Promise<{ url: string; close(): Promise<void> }>` from `scripts/lib/serve-out.mjs`. It maps `/x/` to `x/index.html`, serves files by extension with the right content type, and answers anything else with `404.html` and status 404.
  - `package.json` script `"check:site": "node scripts/check-site.mjs"`, which runs against an existing `out/`.

- [ ] **Step 1: Write `scripts/lib/serve-out.mjs` and `scripts/check-site.mjs`.**
  - The check script exits non-zero on any failure and prints each check's name with pass or fail. It runs checks by name; `--only <name>` runs one.
  - Each check is an exported async function `(browser, baseUrl) => void` that throws on failure. Paths are listed in one array, `PAGES = ["/", "/games/", "/badminton/", "/resume/", "/does-not-exist/"]`; checks skip paths that answer 404 except the last.
  - Checks written now:
    - `checkNoSidewaysScroll`: for each path, widths 320, 360, 768 and 1280 (height 800), and both `prefers-color-scheme` values, assert `document.documentElement.scrollWidth <= window.innerWidth`.
    - `checkHeaderOneRow`: at 360, on every path that has `[data-site-header]`, the `top` of every direct child of the header is within 4 px of the others.
    - `checkThemeDefaultAndSaved`: in a fresh incognito context with emulated dark, `html[data-theme]` is `"dark"`. Click `[data-theme-toggle]` and it becomes `"light"`. Reload and it is still `"light"`. Switch the emulated scheme to light then dark, and it stays `"light"`. Then clear storage, reload, switch the emulated scheme, and it follows live.
    - `checkNoFlash`: with `evaluateOnNewDocument`, record `document.documentElement.dataset.theme` at the moment `document.body` first exists (a `MutationObserver` on `document`), with emulated dark and with saved `"light"`. Assert it was already `"dark"` or `"light"` respectively.
    - `checkThemeAcrossNavigation`: from `/` with saved `"dark"`, click the header's Resume link (a full load into the other root layout), go back to `/`, and confirm `data-theme` is still `"dark"`. Task 5 adds a client-navigation leg through Games.
    - `checkToggleKeyboard`: at 1280, press Tab until `document.activeElement` matches `[data-theme-toggle]` (at most 15 presses), assert its computed `outline-style` is not `none`, press Space, and assert `data-theme` flipped.
    - `checkNoThirdPartyRequests`: for each path, every request's host is the server's host.
    - `checkIcons`: `/` has `link[rel="icon"]` and `link[rel="apple-touch-icon"]`, and each linked file answers 200.

- [ ] **Step 2: Run `pnpm build && pnpm check:site`.** Expected: `checkHeaderOneRow`, the theme checks and `checkToggleKeyboard` FAIL, because there is no header or switch on the page yet.

- [ ] **Step 3: Build `SiteHeader`, `SiteFooter` and `PopCard`** to the spec's "Site header" and "Footer" rules:
  - Header nav links: Work → `/#work`, Games → `/games/`, Resume → `/resume/`. Resume is a plain `<a>`, because it's a different root layout. The current link gets `aria-current="page"` and an underline.
  - Below `sm`, the "dirkpage.dev" wordmark is visually hidden but stays in the link's accessible name.
  - Footer: GitHub (`https://github.com/dirkpage`), email (`mailto:dirkpage@hotmail.com`), "© 2026 Dirk Page".
  - Links in light mode use `ink` text with an accent-coloured underline, never accent-coloured text.
  - Add `<SiteHeader />` to the top of the current home page.

- [ ] **Step 4: Run `pnpm build && pnpm check:site`.** Expected: all checks PASS, except on three paths not yet rebuilt: `/badminton/` (Task 9), and `/does-not-exist/` and `/resume/` (Task 7). Mark those as `knownPending` in the script with a comment naming the task, and make the script report them as skipped, not passed. `/games/` answers 404 until Task 5, so checks skip it.

- [ ] **Step 5: Run tsc and lint, then commit** with "Add site header, footer and site checks".

---

### Task 5: Games page

**Files:**
- Create: `src/content/games.ts`, `src/components/games/CartridgeCard.tsx`, `src/components/games/DesktopOnlyNote.tsx`, `src/app/(site)/games/page.tsx`
- Modify: `scripts/check-site.mjs`

**Interfaces:**
- Produces:
  - `type Game = { slug: string; title: string; href: string; description: string; players: string; band: "accent" | "highlight" | "accent-alt" }`.
  - `games: Game[]` with one entry: `{ slug: "badminton", title: "Badminton", href: "/badminton/", description: "Rally against the computer.", players: "1P vs CPU", band: "accent-alt" }`.
  - `<CartridgeCard game: Game />` and `<CartridgeCard placeholder />`.
  - `<DesktopOnlyNote />`, visible below `lg` and on coarse pointers, hidden otherwise.

- [ ] **Step 1: Extend `checkThemeAcrossNavigation`, and add `checkGamesPage` to `scripts/check-site.mjs`.** Add a first leg to the navigation check: from `/` with saved `"dark"`, click the header's Games link (client navigation) and confirm `data-theme` is `"dark"`. Then `checkGamesPage`: at 1280, `/games/` has an `h1` with the text "Games" whose computed `font-family` contains "Pixelify", one link per entry in `games` pointing to its `href`, and the note hidden. At 360 the note is visible.

- [ ] **Step 2: Run `pnpm build && pnpm check:site --only checkGamesPage`.** Expected: FAIL (404).

- [ ] **Step 3: Build `CartridgeCard`, `DesktopOnlyNote` and the games page** to the spec's "Games page" section:
  - Cartridge: square corners, 2 px `ink` outline, `shadow-pop`, a top band in `bg-{band}` with the title in `font-pixel` and `on-accent` text, and a body with `players` in `font-mono` plus a "play ›" cue.
  - Placeholder: dashed `hairline` outline, "SOON" band text, "next game" body, not a link.
  - Grid: one column on phones, two from `sm`, three from `lg`.
  - Page: `<SiteHeader current="games" />`, `h1` "Games" in `font-pixel`, the mono subline "small things I made for fun", `DesktopOnlyNote`, the grid with a placeholder last, and `<SiteFooter />`.
  - `DesktopOnlyNote` uses Tailwind's `pointer-coarse` variant together with `lg:hidden`. Check in the built CSS that the coarse-pointer rule wins over `lg:hidden` (add an arbitrary-variant rule if needed).

- [ ] **Step 4: Run `pnpm build && pnpm check:site`.** Expected: all non-pending checks PASS.

- [ ] **Step 5: Run tsc and lint, then commit** with "Add games page".

---

### Task 6: Home page

**Files:**
- Create: `src/content/home.ts`
- Modify: `src/app/(site)/page.tsx`
- Delete: `src/app/(site)/page.module.css`

**Interfaces:**
- Consumes: `SiteHeader`, `SiteFooter`, `PopCard` (Task 4); `CartridgeCard`, `games` (Task 5).
- Produces: `home` from `src/content/home.ts`, typed as:

```ts
type Home = {
  name: string;
  role: string;                      // "Software developer in Winnipeg"
  intro: { before: string; highlight: string; after: string };
  about: string[];                   // 2–3 sentences, one per entry or one paragraph
  roles: { title: string; org: string; years: string; summary: string }[];
  tags: string[];
};
```

- [ ] **Step 1: Write `src/content/home.ts`** with the spec's draft copy:
  - name "Dirk Page", role "Software developer in Winnipeg".
  - Intro "I build web apps, backends and the odd " + highlight "browser game" + ".".
  - About: two or three sentences adapted from the resume summary in `resume/resume.md`.
  - Roles: Software Developer, Eco Inc., 2023–2026; Lead Developer, Meta Core Health, 2020–2022. Each gets a one-line summary drawn from the resume bullets.
  - Tags: TypeScript, React, Next.js, Node.js, NestJS, PostgreSQL.

- [ ] **Step 2: Rewrite `page.tsx`** to the spec's "Home page" order: hero, about, work (`id="work"`), games teaser, footer.
  - Hero name: `font-display` with a fluid size from about `2.5rem` to `4.5rem` (`clamp`). The intro highlight uses a `bg-highlight` marker.
  - Hero cards: three `PopCard`s for Resume (tone `accent`, `/resume/`), Games (`/games/`) and GitHub (external). Three columns from `sm` up, stacked below.
  - Work section: `ink`-outlined role cards, tags as small outlined chips, and a "Full resume" link.
  - Main column: `max-w-3xl` centred, with `px-5` on phones.

- [ ] **Step 3: Games teaser.** Render `<CartridgeCard game={games[0]} />` and a link "All games →" to `/games/`.

- [ ] **Step 4: Delete `page.module.css`, then run `pnpm build && pnpm check:site`.** Expected: PASS for `/` at every width and theme. Look at `/` in a browser at 360 and 1280 in both themes, and compare against the round 3 mockup described in the spec.

- [ ] **Step 5: Run tsc and lint, then commit** with "Rebuild home page in the new style".

---

### Task 7: 404 page and resume on phones

**Files:**
- Modify: `src/app/global-not-found.tsx`, `src/app/(resume)/resume-actions.css`, `scripts/check-site.mjs`
- Create: `scripts/compare-screens.mjs`

**Interfaces:**
- Consumes: `fontVariables`, `ThemeScript`, `SiteHeader`, `SiteFooter`, `PopCard`.
- Produces: `node scripts/compare-screens.mjs <baseOutDir> <branchOutDir> <reportDir>` (also `pnpm compare:screens`). It serves both builds and writes PNG pairs to `reportDir`. It exits non-zero if any pair differs, comparing buffers byte for byte. Its comparisons:
  - `resume-screen`: `/resume/` at 1280×900, full page, screen media.
  - `resume-print`: the same with `emulateMediaType("print")`.
  - `badminton-court` (used in Task 9): the `#game-container` element on `/badminton/` at 1600×1000, 1000 ms after load.

- [ ] **Step 1: Build the base for comparison.**
  - Run `git worktree add ../site-design-base main`.
  - In it: `nvm use && pnpm install --frozen-lockfile && pnpm build`.
  - Copy its `out/` to the session scratchpad as `base-out`, then remove the worktree (`git worktree remove ../site-design-base`).

- [ ] **Step 2: Write `compare-screens.mjs`, then remove `/does-not-exist/` and `/resume/` from `knownPending` in `check-site.mjs`.** Run `pnpm build && pnpm check:site`. Expected: `checkNoSidewaysScroll` FAILS on `/resume/` at 320 and 360, and `checkHeaderOneRow` FAILS on `/does-not-exist/`.

- [ ] **Step 3: Restyle the 404.** `global-not-found.tsx` gets `fontVariables`, `<ThemeScript />` in `<head>`, `suppressHydrationWarning`, `<SiteHeader />`, a short message ("That page doesn't exist."), a `PopCard` back home, and `<SiteFooter />`. Remove the inline styles.

- [ ] **Step 4: Fix the resume on phones.** In `resume-actions.css`, add rules inside `@media screen and (max-width: 640px)` only:
  - `body` padding about 16px.
  - `.resume-actions` wraps.
  - `h3` stacks (`flex-direction: column`) with `.dates` on its own line.
  - `h1` slightly smaller.

  Do not touch the `@media print` block or `resume/resume.css`.

- [ ] **Step 5: Run `pnpm build && pnpm check:site`.** Expected: all non-pending checks PASS.

- [ ] **Step 6: Run `pnpm compare:screens <scratchpad>/base-out out <scratchpad>/compare`.** Expected: `resume-screen` and `resume-print` are identical (the phone rules don't apply at 1280 or in print). `badminton-court` may differ at this point, which is expected until Task 9.

- [ ] **Step 7: Check the PDF.** Run `pnpm resume:pdf` and confirm it succeeds. The PDF build reads `resume/resume.css` directly, which this work does not change.

- [ ] **Step 8: Run tsc and lint, then commit** with "Style the 404 page and fit the resume on phones".

---

### Task 8: GameFrame

**Files:**
- Create: `src/components/games/GameFrame.tsx`

**Interfaces:**
- Consumes: `SiteHeader`, `DesktopOnlyNote`.
- Produces: `type KeyHint = { keys: string; action: string }` and `<GameFrame title: string keys?: KeyHint[] hud?: React.ReactNode className?: string children: React.ReactNode />`. It renders:
  - `<SiteHeader current="games" back={{ href: "/games/", label: "games" }} />`.
  - A title row with `title` in `font-pixel` and `hud`, if given, in a small `font-mono` card with `shadow-pop`.
  - `<DesktopOnlyNote />`.
  - A `<div data-play-area className="legacy-fence">` holding `children`, inside an outer `overflow-x-auto` wrapper. Put the scroll on the wrapper, not on the fence: the fence reverts every property, so its own styles don't apply. The play area must not be centred by a positioned ancestor (no `position: relative` wrappers).
  - Key hints as `font-mono` keycaps ("WASD" then "move").
  - `className` goes on the outermost element.

- [ ] **Step 1: Implement `GameFrame`** as above. No page uses it until Task 9, so its browser checks live in Task 9.

- [ ] **Step 2: Run `pnpm exec tsc --noEmit && pnpm lint && pnpm build`, then commit** with "Add shared game frame".

---

### Task 9: Badminton page swap and aiming fix (gated)

**Files:**
- Modify: `src/app/(site)/badminton/page.tsx`, `src/components/Shuttlecock/index.tsx` (one line in `mouseHandler`), `scripts/check-site.mjs`
- Modify or delete: `src/app/(site)/badminton/badminton.module.css`

**Interfaces:**
- Consumes: `GameFrame`, `KeyHint`.

- [ ] **Step 1: Gate.** Run `git fetch origin && git log --oneline main..claude/badminton-polish-afad65` and `git merge-base --is-ancestor claude/badminton-polish-afad65 main && echo merged`.
  - Proceed only if the branch has commits and prints `merged`.
  - Otherwise stop: report the state to Dirk and wait. Do not edit these files while the game session may be editing them.
  - Once it has merged: `git rebase main`, resolve any conflicts, rerun `pnpm build && pnpm check:site`, and rebuild `base-out` from the new `main` (Task 7 Step 1).

- [ ] **Step 2: Add the badminton checks to `check-site.mjs`** and remove `/badminton/` from `knownPending`:
  - `checkBadmintonFrame`: `/badminton/` has `[data-site-header]`, an `h1` "Badminton" in Pixelify, `[data-play-area] #game-container`, and key hints that include "WASD".
  - `checkBadmintonAim`: at 1280×700, find the crosshair (`#court svg[viewBox="0 0 474.27 474.27"]`). Move the mouse to the centre of the court's right half. Record the offset between the crosshair's bounding-box centre and the mouse.
    1. Unscrolled: the offset is within 6 px on each axis.
    2. Scroll the window down 120 px, move the mouse again, and the offset equals the unscrolled one within 1 px.
    3. Scroll `[data-play-area]`'s scroll wrapper right 60 px, move again, and it's the same.

- [ ] **Step 3: Run `pnpm build && pnpm check:site --only checkBadmintonFrame` and `--only checkBadmintonAim`.** Expected: both FAIL (old page; aim off after scrolling).

- [ ] **Step 4: Swap the page.** Follow the spec's "Badminton page: what changes to match" steps 1–4:
  - `<GameFrame title="Badminton" keys={[{keys:"WASD",action:"move"},{keys:"mouse",action:"aim"},{keys:"click",action:"hit"},{keys:"⌫",action:"restart"}]} className={`${vt323.variable} ${bebasNeue.variable}`}>` around `<Shuttlecock />`.
  - Keep the `VT323` and `Bebas_Neue` setup and the `metadata`.
  - Delete the now-unused styles; delete `badminton.module.css` if empty.

- [ ] **Step 5: Aiming fix.** In `mouseHandler`, compute `const rect = courtRef.current.getBoundingClientRect();` and use `clientX - rect.left` and `clientY - rect.top` in place of `offsetLeft` and `offsetTop`. Change nothing else in `src/components/Shuttlecock/**`.

- [ ] **Step 6: Run `pnpm build && pnpm check:site`.** Expected: all checks PASS, nothing pending.

- [ ] **Step 7: Run `pnpm compare:screens <scratchpad>/base-out out <scratchpad>/compare`.** Expected: `badminton-court` is identical. If it differs, open the PNG pair. The game has idle animation (the crosshair rotates), so a difference confined to animated sprites is acceptable. Any difference in court position, line widths, net, colours, players at rest or the score text is not: fix the fence and rerun. Then play a rally by hand to confirm movement, aim, hitting and Backspace restart.

- [ ] **Step 8: Run tsc and lint, then commit** with "Move badminton page into the shared game frame and fix aim when scrolled".

---

### Task 10: Final verification

- [ ] **Step 1: Run** `nvm use && pnpm install --frozen-lockfile && pnpm test && pnpm exec tsc --noEmit && pnpm lint && pnpm build && pnpm check:site`. Expected: every command passes and no check is skipped.
- [ ] **Step 2: Note the accessibility check.** The spec's Lighthouse accessibility check is covered by the token contrast test (Task 1), `checkToggleKeyboard` and the accessible names on the switch and header links. If Lighthouse is available locally, run it on `/` and `/games/` too; no new dependency is needed for this plan.
- [ ] **Step 3: Take screenshots** of `/`, `/games/`, `/badminton/`, `/does-not-exist/` and `/resume/` at 360, 768 and 1280 in light and dark (a `--screenshots <dir>` flag on `check-site.mjs`, writing to the scratchpad). Review them against the spec's "Visual design" section and send them to Dirk.
- [ ] **Step 4: Check with `git status`** that `AGENTS.md` changes from `next dev`, if any, are committed or absent, and that no scratch files are tracked.
- [ ] **Step 5: Update the hand-over note** in the shared notes folder to say the swap is done, and report to Dirk. Do not push.
