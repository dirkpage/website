# dirkpage.dev site design

Date: 2026-12-18
Branch: `claude/site-design-cbf73a`

## Intent

dirkpage.dev is Dirk's personal site. Its main readers are hiring managers and recruiters (the Eco Inc. role ends December 2026), and it is also where Dirk shows things he built for fun, starting with the badminton game.

Today the home page is a name, a tagline and three links, the badminton page looks like a different site (a leftover Create React App grey, its own pixel fonts, a floating back link), and nothing is designed for phones. This work gives the site a personality and one consistent look across the main pages and the game area, makes everything outside the games work well on phones, adds a real favicon, and moves styling to Tailwind CSS.

The feel Dirk chose: fresh and not full of itself, with some playfulness. In his words he liked the "playful bold" colours and vibe, the "prairie paper" freshness, and the arcade idea only once it felt more unique.

## Goals

1. A fuller, personal home page that tells a recruiter who Dirk is and what he works on, and points to the resume, the games and GitHub.
2. A custom favicon with SVG, ICO and Apple touch icon variants.
3. Every page outside the games works well from 360 px wide phones up to desktop.
4. Tailwind CSS v4 is the styling system for the site (not the resume).
5. One set of design tokens and shared page chrome (header, back link, fonts, colours) used by the main site and the games section, including future games.
6. A light/dark switch that defaults to the visitor's system setting.

## Non-goals

- Rewriting or restyling the game's internals (`src/components/Shuttlecock/**`). Another session owns them. The one exception is the aiming fix below, which Dirk approved.
- Making the badminton game itself playable or resizable on phones. That is a planned follow-up (see "Follow-ups").
- Restyling the resume document. It keeps its own document look; it only gets screen-only mobile fixes.
- A blog, CMS, analytics, Open Graph images or a web app manifest.

## Anti-goals

These would make the work a failure even if everything else works:

- The resume's print output or `resume.pdf` changes in any way.
- The badminton game renders or plays differently than it does today (court position, line widths, sprites, the restart button).
- A flash of the wrong theme on page load.
- The site reads as loud or self-important, or looks like a generic template.
- Any font or asset loads from a third-party origin at visit time.

## Visual design (decided)

The style was chosen from rounds of mockups. Three parts:

- **Light mode, whole site ("paper pop"):** cream paper background, near-black ink, Fraunces serif for the name and headings, Inter for body text, cards with a 1.5 px ink outline, 6 px corners and a hard 3 px offset shadow in ink, coral/yellow/blue accents.
- **Dark mode, whole site ("pop after dark", sunset accents):** deep violet-black background, warm off-white ink, the same type and card shapes, with outlines in off-white and the "sunset" accent set (orange, pink, yellow). Cards may use an accent colour as their hard shadow instead of ink.
- **Games section:** the same header, colours and cards as the rest of the site, plus pixel touches: Pixelify Sans for game titles and the games page heading, JetBrains Mono for scores, key hints and game metadata, and "cartridge" cards (a coloured label band on top of a card, square corners, 2 px outline, hard shadow). Each game keeps its own look inside its play area.

### Colour tokens

Tokens are named by role, so components never reference a mode-specific colour.

| Token | Light | Dark | Use |
|---|---|---|---|
| `paper` | `#F6F1E6` | `#17151F` | page background |
| `paper-2` | `#EFE7D6` | `#1F1C29` | strips, footer, game frame bands |
| `card` | `#FFFFFF` | `#221F2D` | raised cards |
| `ink` | `#1C1A17` | `#F3EEE3` | body text, outlines, default hard shadow |
| `ink-muted` | `#5E574D` | `#A9A3B5` | secondary text |
| `hairline` | `#D8CEBD` | `#3A3647` | thin dividers |
| `accent` | `#FF6B4A` coral | `#FF8A4C` orange | primary card (Resume), favicon, key highlights |
| `highlight` | `#FFD23F` yellow | `#FFD23F` yellow | marker highlight, badges, small tags |
| `accent-alt` | `#4A7BFF` blue | `#FF5C8A` pink | cartridge bands, coloured shadows, focus ring |
| `on-accent` | `#1C1A17` | `#17151F` | text on any accent fill |

Contrast rules:

- In light mode, accent colours are never the colour of small text on `paper` (coral on cream fails AA). Links use `ink` text with an accent underline or a `highlight` background.
- In dark mode, accent-coloured text on `paper` is fine (all three pass AA for body text). Still check each pairing.
- Text on accent fills uses `on-accent`. White text on the light-mode blue is allowed only at 18 px and above.

### Type

| Token | Font | Use |
|---|---|---|
| `font-display` | Fraunces, weight 500 | name, page and section headings on the main site |
| `font-sans` | Inter 400/500 | body text and UI |
| `font-pixel` | Pixelify Sans 500 | games page heading, game titles, cartridge labels |
| `font-mono` | JetBrains Mono 400 | scores, key hints, game metadata |

All four load through `next/font/google`, which self-hosts them at build time. Pages that do not use the pixel and mono fonts must not preload them.

### Shapes and motion

- Cards: 1.5 px outline in `ink`, 6 px radius, `3px 3px 0` hard shadow. Cartridge cards: 2 px outline, square corners.
- Hover on interactive cards: move up-left 1 px with a 4 px shadow. Press: move down-right 2 px with a 1 px shadow. No transitions or movement under `prefers-reduced-motion: reduce`.
- Focus: visible 2 px `accent-alt` outline with an offset, on every interactive element.
- Flat colours only: no gradients, blur or glows.

### Favicon

A lowercase Fraunces "d" in `ink`, on a coral (`#FF6B4A`) rounded square with a thin ink outline, matching the mark in the site header.

- `src/app/icon.svg`: the master. The letter is converted to outlined paths so it does not depend on fonts.
- `src/app/favicon.ico`: replaces the Next default, with 16, 32 and 48 px sizes rasterised from the SVG.
- `src/app/apple-icon.png`: 180×180, the same mark with no transparency (Apple fills transparent areas with black).
- The PNG and ICO are committed files generated once from the SVG by a small script (Puppeteer is already a dev dependency). The script stays in the repo so the icons can be regenerated.

The same favicon applies to every route, including `/resume/` and the 404 page.

## Page structure (builder's design, within these lines)

Dirk handed layout and responsive sizing to the builder. These are the decided structure and rules; spacing, exact sizes and component internals are the builder's to make.

### Site header (every main-site and games page)

- Left: the favicon mark, then "dirkpage.dev" (links home). Below `sm`, only the mark shows.
- Right: nav links "Work" (`/#work`), "Games" (`/games/`), "Resume" (`/resume/`), then the theme switch.
- It must fit on one row at 360 px wide.
- The current page's nav link shows as current (underline and `aria-current="page"`).

### Home page (`/`)

In order:

1. **Hero.** Name in Fraunces (fluid, roughly 2.5rem on phones to 4.5rem on desktop), the line "Software developer in Winnipeg", and a one-line intro with a yellow marker highlight on a phrase (draft: "I build web apps, backends and the odd browser game."). Then three cards: Resume (accent fill), Games, GitHub (`https://github.com/dirkpage`). Three across from `sm` up; stacked full-width below.
2. **About.** Two or three sentences drawn from the resume summary.
3. **Work** (`id="work"`). The two most recent roles from the resume (Software Developer, Eco Inc., 2023–2026; Lead Developer, Meta Core Health, 2020–2022), each with a one-line summary, plus a row of tech tags (TypeScript, React, Next.js, Node.js, NestJS, PostgreSQL). Links to the resume for the rest.
4. **Games teaser.** One cartridge card for Badminton and a link to `/games/`.
5. **Footer.** GitHub, email (`mailto:` the address already published on the resume), and "© 2026 Dirk Page".

All home page text lives in one typed content file (for example `src/content/home.ts`), not parsed from `resume.md`. All copy above is a draft for Dirk to edit during review.

### Games page (`/games/`), new

- The site header with "Games" current.
- A Pixelify Sans heading "Games" and a JetBrains Mono line ("small things I made for fun").
- A grid of cartridge cards, driven by a typed list of games (title, href, short description, band colour token, players line such as "1P vs CPU"). Badminton is the only entry, linking to `/badminton/`. One dashed "next game" placeholder card follows the real entries.
- On touch devices or below `lg`, a short note that the games need a keyboard and mouse. The cards stay visible and clickable.

### Game frame (shared chrome for every game page)

A component (for example `src/components/games/GameFrame.tsx`) that every game page wraps its game in:

- The site header, with a back link to `/games/` in the title row.
- Title row: the game's title in Pixelify Sans, and an optional slot for a score or other heads-up display, styled as a small mono card.
- The play area: the game's own component, unstyled by the site. The play area is wrapped in the legacy fence (below).
- Below the play area: an optional list of key hints rendered as mono keycaps ("WASD move", "click hit", "⌫ restart").
- On touch devices or below `lg`: a notice that the game needs a keyboard and mouse. The game still renders below the notice, so nothing is hidden from wide touch screens.
- It accepts a `className` so a game page can set CSS variables on the wrapper (badminton sets `--font-vt323` and `--font-bebas-neue` this way).

The play area may overflow horizontally on narrow screens; the frame scrolls it horizontally rather than shrinking it.

### 404 page

`src/app/global-not-found.tsx` gets the site header, the theme script, tokens and a short styled message with a link home.

### Resume page (`/resume/`)

It keeps its own root layout and `resume/resume.css` and gets no Tailwind and no theme. The only change is screen-only rules (inside `@media screen and (max-width: …)` in `src/app/(resume)/resume-actions.css`) so it reads well on phones: the toolbar wraps, the role-and-dates headings stack instead of squeezing, and body padding shrinks. Print and the PDF must be unaffected.

## Light/dark switch

Requirements:

- On a first visit the site follows the system setting (`prefers-color-scheme`).
- The switch in the header flips between light and dark. The choice is saved in `localStorage` and wins on later visits.
- With no saved choice, a change to the system setting while the page is open is followed live.
- No flash: an inline script in `<head>` sets `data-theme="light|dark"` on `<html>` before first paint (see `node_modules/next/dist/docs/app/guides/preventing-flash-before-hydration.md`). `<html>` gets `suppressHydrationWarning`.
- Without JavaScript the site still follows the system setting via a `prefers-color-scheme` fallback in CSS, and the switch is hidden.
- The switch is a `<button>` with an accessible name and `aria-pressed` (or equivalent) reflecting dark mode, with a sun/moon icon.
- It applies to the main site, the games section and the 404 page. The resume has no theme. The game's own play area keeps its own colours in both modes.

## Tailwind setup

- Tailwind CSS v4, installed with pnpm as Next 16.5's docs describe: `tailwindcss` and `@tailwindcss/turbopack` as dev dependencies, with the loader in `turbopack.rules` in `next.config.ts` (`node_modules/next/dist/docs/app/getting-started/css.md`). Keep `output: "export"`, `trailingSlash` and `images.unoptimized`.
- Tokens are defined once in CSS (for example `src/styles/tokens.css`, imported by `globals.css`) as CSS variables that switch with `data-theme`, and exposed to Tailwind through `@theme` so utilities like `bg-paper`, `text-ink`, `font-pixel` exist. Dark mode uses a custom variant keyed on `data-theme`.
- Full Tailwind preflight (its CSS reset) is on for the site. This was Dirk's chosen approach (see "Approaches").
- The resume's stylesheet must come out of the build byte-identical in content to today's (the Turbopack rule matches `*.css`, so check that the loader leaves `resume/resume.css` and `resume-actions.css` alone, or narrow the rule).
- Existing CSS modules (`page.module.css`) are replaced with Tailwind classes. `globals.css` keeps only the Tailwind import, tokens and the small amount of base styling Tailwind does not cover. The old comment about not setting `box-sizing` is replaced by a comment about the legacy fence.

### The legacy fence

Tailwind's preflight sets `box-sizing: border-box` on every element, makes SVGs and images `display: block`, strips button styles and zeroes borders and margins. The badminton court's maths assumes the browser defaults (content-box sizing, inline SVGs, a native restart button).

The game frame wraps the play area in a fence class that undoes preflight inside it, so the game sees browser defaults. A suggested mechanism is a rule in Tailwind's `base` layer that sets `all: revert-layer` on the fence and everything inside it, which rolls those elements back to browser defaults while leaving the game's inline styles and CSS modules (which outrank layered rules) untouched. The builder picks the mechanism, but must prove the result: the game renders and behaves identically to `main` (compare screenshots of the court, players, net, lines and restart button at the same window size).

The fence lives in the shared game frame, not in the game's files, and is removed when the game-sizing follow-up lands.

## Badminton page: what changes to match

The badminton page (`src/app/(site)/badminton/page.tsx` and `badminton.module.css`) is owned by the session working on the game. To adopt the new chrome, the page needs:

1. Replace its wrapper, floating back link, `<h1>` and "How to play" paragraph with `<GameFrame title="Badminton" keys={…} className={fontVariables}>` around `<Shuttlecock />`.
2. Keep the `VT323` and `Bebas_Neue` font setup and pass their `.variable` classes through `className`, since the game reads them.
3. Delete the `#282c34` background, centred flex layout and VT323 title styles from `badminton.module.css` (or delete the file if nothing is left).
4. Move the controls text into the frame's key hints (WASD move, mouse aim, click hit, Backspace restart).
5. **Aiming fix (approved by Dirk, the one change inside the game).** The game's mouse handler computes the crosshair as `clientX - courtRef.current.offsetLeft` and `clientY - courtRef.current.offsetTop` (`src/components/Shuttlecock/index.tsx`, `mouseHandler`). That is wrong as soon as the page or a scroll container is scrolled, which the new frame makes likely (the play area is about 1352 × 600 px, and the header, title row and key hints sit above and below it). Change it to read the court's on-screen position, `courtRef.current.getBoundingClientRect()` `.left` / `.top`, at each mouse move. With no scrolling this gives the same numbers as today (both measure the court's outer border edge), so play is unchanged; with scrolling it stays correct. Nothing else in `src/components/Shuttlecock/**` changes.

With the fix in place the frame uses normal layout: the header, title row and key hints may make the page scroll vertically, and the play area scrolls sideways on narrow windows, without breaking aim.

Sequencing: preflight is global, so it reaches the badminton page the moment Tailwind lands. The page swap therefore belongs to this work and must ship in the same merge as Tailwind. This work builds the tokens, Tailwind setup, header, theme switch, home page, games page and `GameFrame` first, without touching the badminton files. The swap is the last step: rebase onto `main` after the badminton-polish branch (`claude/badminton-polish-afad65`) has merged, then make the five changes above (the page file, its CSS module, and the one aiming line in `src/components/Shuttlecock/index.tsx`). The earlier badminton-let work is already on `main`. If the polish branch has not merged by then (including if it is still empty), stop and ask Dirk rather than editing the same files in parallel. A hand-over note in the shared notes folder tells the game session about this.

## Approaches considered

1. **Tailwind without its reset.** Load Tailwind's theme and utilities, write a short reset that leaves sizing alone. The game is safe without anyone touching it, at the cost of maintaining a custom reset.
2. **Tailwind with its full reset, game fenced off.** Standard Tailwind everywhere, with a fence around the play area that restores browser defaults. **Chosen.** Dirk plans a follow-up that fixes the game's dimensions and sizing, after which the fence goes away, so the fence is temporary. Placing it in the shared game frame (owned by this work) keeps it out of the game's files.
3. **No Tailwind.** Plain CSS with shared variables and media queries. Fewest moving parts, but skips something Dirk asked for.

## Constraints

- Next.js 16.5.3 App Router, static export to GitHub Pages; React 19.3; TypeScript 5.9; ESLint 10; pnpm 10 only; Node 24 (`nvm use`). Read the relevant guide in `node_modules/next/dist/docs/` before writing Next code.
- Two root layouts, `(site)` and `(resume)`, plus `global-not-found.tsx`. The theme script and header go in both the `(site)` layout and the 404 page.
- No server features: no middleware, no request-time rendering.
- Commit messages and code must not mention AI tools or carry co-author trailers.
- Do not push or merge into `main` without Dirk's explicit OK.

## Verification

- `pnpm exec tsc --noEmit`, `pnpm lint` and `pnpm build` pass.
- Screenshots of home, games, badminton, 404 and resume at 360, 768 and 1280 px wide, in light and dark: no horizontal scroll on anything but the game play area, and the header fits on one row.
- The theme switch: system default, saved choice wins after reload, no flash on reload in either mode, live follow of system changes with no saved choice.
- Badminton looks identical to `main` (screenshot comparison of the play area) and plays the same, with aim correct both unscrolled and after scrolling the page and the play area.
- `resume.pdf` and the printed resume are unchanged (compare `pnpm resume:pdf` output to `main`'s, visually and by text).
- `out/` contains the icon files, and the HTML references them. No request goes to a third-party origin when browsing the built site.
- Lighthouse accessibility on home and games: no contrast or name failures.

## Left to the builder

- Spacing scale, container widths, exact font sizes and breakpoints (Tailwind defaults are fine).
- Component breakdown and file names beyond those named here.
- The fence mechanism, as long as the game is proven unchanged.
- Icon set for the theme switch (inline SVG, no icon font).
- How to generate the ICO.

## Follow-ups (not in this work)

- Fix the badminton game's dimensions and sizing so it scales, then remove the fence. (The aiming fix is not a follow-up; it ships with this work.) Possibly move it to `/games/badminton/` with a redirect page at `/badminton/`.
- Optionally bring the resume page's toolbar into the site's style.
