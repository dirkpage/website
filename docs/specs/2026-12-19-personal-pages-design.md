# dirkpage.dev personal pages

Date: 2026-12-19
Builds on: `docs/specs/2026-12-18-site-design-design.md` (the paper pop style, tokens, header, footer, theme switch, `GameFrame` and site checks). Everything in that spec still holds unless this one changes it.

## Intent

The site now looks right, but it reads like a resume with a game attached. Dirk wants it to feel like a person: his own words, a photo, the things he cares about outside work (sailing, badminton, game development), and the things he makes for fun, which now include mods (a Starfield mod is about to go up on Nexus Mods). Recruiters must still find his work and resume in seconds.

A second problem is the site's structure. The header mixes a link that jumps to a spot on the home page ("Work" → `/#work`) with links to whole pages ("Games", "Resume"). Every header link should go to a page of its own.

## Goals

- Every header link goes to a page: **About · Projects · Resume**, plus the theme switch.
- A new **Projects** page (`/projects/`) replaces the Games page. It has one section per kind of project: **Games** and **Mods** for now. Other kinds (for example code projects from GitHub) can be added later as new sections.
- **A section with no entries is not shown at all**: no heading and no "nothing yet" text. This is Dirk's rule and applies to every listed section on every page (Projects sections, the About page's "Proud of", and any future ones).
- A new **About** page (`/about/`) for Dirk's interests and personal achievements, with photos.
- The home page gets Dirk's photo (or a placeholder), the new tagline, and teasers that link to About and Projects.
- Photos load fast and never leak location or camera data.
- Content lives in typed files that Dirk edits by hand, like the home page and games list today.

## Non-goals

- No page per project (`/projects/<slug>/` with a write-up). That can come later on top of this, without redoing it.
- No GitHub API, no automatic repo list, no "code" section yet (it stays hidden until it has an entry, and none is added now).
- No contact form and no phone number anywhere.
- No change to the resume page, its print layout or its PDF.
- No change inside the game (`src/components/Shuttlecock/**`) or the badminton page file (`src/app/(site)/badminton/`): another session owns them.

## Anti-goals (failure even if it technically works)

- An empty section, a "coming soon" heading with nothing under it, or a placeholder sentence shown to visitors. (The one exception is the Starfield mod entry, which Dirk asked for: a real entry marked "in progress".)
- A photo that publishes where it was taken (GPS) or other camera metadata, or original full-size photos committed to the repo.
- Breaking a live link: `/badminton/` and `/games/` are both live and must keep working.
- A header that wraps onto two rows on a 320 px phone, or any page that scrolls sideways (the play area excepted, as before).
- Requests to any other site at visit time (fonts, images and data are all served from dirkpage.dev, as now).

## Decisions

### Site map and header

```
dirkpage.dev                         [About] [Projects] [Resume] [◐]
├─ /            Home
├─ /about/      About
├─ /projects/   Projects: #games, #mods
├─ /badminton/  the game (URL unchanged)
├─ /games/      old URL: sends visitors to /projects/#games
└─ /resume/     unchanged
```

- `SiteHeader`'s `current` becomes `"about" | "projects" | "resume"`, marked with `aria-current="page"` and the accent underline as now. "Work" is removed from the header. The mark plus "dirkpage.dev" stays the home link (wordmark visually hidden below `sm`, as now).
- `GameFrame` passes `current="projects"` and its back link becomes `{ href: "/projects/#games", label: "projects" }` (arrow only below `sm`, as now). This is in `GameFrame`, so the badminton page file does not change.
- **`/games/` keeps working.** It becomes a page that sends visitors to `/projects/#games`. GitHub Pages has no server redirects, so this must work in the static export: an immediate client-side redirect, a `<meta http-equiv="refresh">` fallback for no-JS, a visible "Games moved to Projects" link, and `<meta name="robots" content="noindex">`. The builder chooses the mechanism (check what `redirect()` produces under `output: "export"` in this Next version's docs before hand-rolling one).

### Home page (`/`)

Order, top to bottom:

1. **Hero.** Name (Fraunces, as now), role line, then the tagline: **"I build web apps and backends, and make [games and mods]."** with "games and mods" in the yellow highlight. Beside the text, on `sm` and up, the **photo card**. Below `sm` the card sits above the name.
2. **Personal statement.** A short paragraph (two to four sentences) Dirk writes. Until he does, the current "about" sentences from `home.ts` stand in, as real text, not a placeholder. It sits directly under the tagline, not under an "About" heading (the old home "About" section is removed: About is now a page).
3. **Action cards** (PopCards, as now): **Resume** (accent), **Projects**, **GitHub ↗**.
4. **Work.** Same content as today (roles, tags, "Full resume" link), but no longer a header target. Keep `id="work"` so old `/#work` links still land.
5. **Projects teaser.** Heading "Projects", one line, then every entry marked `featured` in the projects file, in file order, in a responsive grid (today: the Badminton cartridge and the Starfield mod card), then "All projects →". There is no cap: Dirk controls the teaser by marking entries.
6. **About teaser.** One line naming the interests (built from the About content, e.g. "Outside work: sailing, badminton and game development.") and "More about me →".
7. Footer (unchanged).

### Photo card (home and About)

The "pinned polaroid" from the mockups: the photo in a 1.5 px ink-outlined rounded rectangle, slightly rotated (about 2°), with an offset solid shadow in a token colour (`accent` on home, `accent-alt` on About; `accent-alt` is blue in light mode and pink in dark, which is fine). Width about 7.5 rem on phones and 10 rem from `sm`.

- With **no photo** set, the same frame shows the coral `d` mark instead (the favicon's letter, large), so the layout never changes when a photo is added later.
- The photo is optional in the content file. Alt text is required whenever a photo is set (enforce it in the type).
- Respect reduced motion (the rotation is static, so nothing to do there; no hover animation on the card).

### About page (`/about/`)

Header `current="about"`. Then:

1. **Intro.** Photo card plus a heading ("About me") and Dirk's longer statement (one or two short paragraphs). The draft can reuse the home statement until Dirk writes it.
2. **What I'm into.** A grid of interest cards (1 column on phones, 2 on `sm`, 3 on `lg`). Each card: a top area, then the interest name and one or two sentences from Dirk.
   - Top area is the interest's **photo** when it has one (cropped to a fixed aspect ratio, about 4:3, with `object-fit: cover` and a per-photo focal point option), otherwise a **colour band** in a token colour with the interest's name in JetBrains Mono, like the cartridge labels.
   - Initial interests: **Sailing**, **Badminton** and **Game development**. Dirk has a photo for sailing and one for badminton, but they are not on disk yet. The build ships whatever exists when it runs: an interest's photo is set in `about.ts` only once its WebP outputs are in `public/photos/`, and until then the card shows its colour band. Adding a photo later is: drop the original into `photos/`, run `pnpm photos`, set the name in `about.ts`. Game development uses a screenshot of the badminton game as its photo, captured once and run through the same command, so it has a photo from the start.
3. **Proud of.** A dated list (year in mono, then one line each), with a coral rule on the left as in the mockup. Hidden entirely until Dirk adds an entry (none are added now: Dirk hasn't named them, and none may be invented).
4. Footer.

Copy for the interest sentences is Dirk's to write. Until then each interest gets one plain, true sentence the builder can safely write without inventing facts (e.g. "Sailing." is too thin; "I sail whenever I get the chance." is the level, and Dirk edits it). Mark every such line in the content file with a `// draft: Dirk to rewrite` comment.

### Projects page (`/projects/`)

Header `current="projects"`. Heading "Projects" (Fraunces, matching About and the 404, or pixel font: builder's call, but the game cartridges keep their pixel style either way), one line under it, then sections in this order, each with an `id` for linking and its own heading:

- **Games** (`#games`): the existing `CartridgeCard`s and the keyboard-and-mouse note (the plural "These games" wording), as on today's `/games/` page. The "soon" placeholder cartridge from `/games/` is **removed** (it is an empty placeholder, which the new rule forbids).
- **Mods** (`#mods`): mod cards in the paper pop card style (outlined, offset shadow, as `PopCard`), each with: title, the game it is for ("Starfield") as a small mono tag, one line of text, a status, and its link. The first entry is the **Starfield mod**, status **"in progress"**, no link yet, and a one-line description marked `// draft`. When a mod has a link, the whole card links to it with "Nexus Mods ↗"; with no link, the card is not a link and shows the "in progress" tag instead. Use a working title "Starfield mod" unless Dirk gives a name.

A section renders only if it has at least one entry (see Goals). The page itself always exists (it always has at least the game).

### Content files

All three follow the existing pattern (`src/content/*.ts`, typed, no React or path aliases, so `scripts/check-site.mjs` and unit tests can import them).

- `src/content/projects.ts`: one list of entries. Each entry has a `kind` (`"game" | "mod"`, extendable), `title`, `description`, optional `href` and `external` flag, optional `status` (`"in progress"`), optional image (see Photos), optional `featured`, plus kind-specific fields (games keep `players` and `band` from today's `games.ts`; mods have `game`, e.g. "Starfield"). It also exports the section list (kind, heading, id) and a small pure helper that returns only the sections that have entries, in order. `src/content/games.ts` is folded into this file; anything that imported it moves over.
- `src/content/about.ts`: the statement, the interests (name, sentence(s), optional photo, band colour), and the "Proud of" list (year, text).
- `src/content/home.ts`: gains the tagline wording above, the optional profile photo, and the statement. Its "about" sentences stay as the draft statement.

### Photos

- Dirk puts originals in a **git-ignored** folder, `photos/` at the repo root (add it to `.gitignore`). Originals are never committed.
- A command, **`pnpm photos`**, turns each original into web-sized copies in `public/photos/`: **WebP**, about 480 px and 960 px wide (the card shows at most ~320 CSS px, so 960 covers 3× screens), sensible quality (around 75 to 80), rotated upright per the camera's orientation flag, and **with all metadata removed** (EXIF including GPS, XMP, IPTC, comments). These outputs are committed. The command is safe to re-run.
- The builder picks the image library (sharp is the obvious one; a dev dependency is fine since it only runs on Dirk's machine, not at build or deploy time).
- Pages use plain `<img>` with `srcset`/`sizes`, explicit `width`/`height` (so nothing jumps while loading), `loading="lazy"` except the hero photo, and `decoding="async"`. The static export already sets images to unoptimized, so `next/image` adds nothing here; the builder may use it if it produces the same markup.
- The content files refer to a photo by its base name (e.g. `"sailing"`), and a small helper builds the `src`/`srcset`. A missing output file must fail the build or a check, not show a broken image.

### External links

Links that leave dirkpage.dev (GitHub, Nexus Mods) open in the **same tab** and show a small **↗** after the label, marked `aria-hidden`, with visually hidden text "(opens another site)" or similar for screen readers. This applies to the home GitHub card, the footer GitHub link, and mod links. The footer Email link stays as it is.

## Badminton V2 (another branch)

The badminton session has an approved design for Badminton V2 on its own branch (`docs/specs/2026-12-19-badminton-v2-design.md` there). It is a design only, with no code yet, and it assumes today's structure: a V2 entry in `src/content/games.ts`, a back link to `/games/`, and the home teaser reading the games list.

- **This work lands first.** V2 then adds its entry to `src/content/projects.ts` as a `kind: "game"` entry (same fields its spec lists: slug, title "Badminton V2", href `/badminton-v2/`, players, its own band colour, description), marked `featured` so it still shows in the home teaser, as Dirk decided for V2.
- V2's page uses `GameFrame`, so it gets the new back link (`/projects/#games`) and `current="projects"` with no change on its side.
- Leave a hand-over note in the shared notes folder telling the badminton session about the file move and the `featured` flag.
- If V2's code lands on `main` first after all, this work moves its `games.ts` entry into `projects.ts` as part of the fold.

## Approaches considered

1. **Typed content files (chosen).** One `projects.ts`, one `about.ts`, plus the existing `home.ts`; sections hide when empty; photos resized by a one-off command and committed. Same pattern the site already uses, no network at build, quick for Dirk to edit.
2. **One Markdown file per project, with its own page.** Good for long mod write-ups and changelogs, but needs a Markdown setup in Next, and with one game and one mod most pages would be thin. Can be added later on top of approach 1.
3. **Repos pulled from GitHub automatically.** Rejected: Dirk's public repos are mostly old coursework, so an automatic list would make the site look stale. A hand-picked "code" section can come later as one more `kind`.

## Verification (what "done" means)

Extend `pnpm check:site` and the unit tests (the existing tools; keep every current check passing):

- Header: on every page, exactly About, Projects and Resume links, each pointing at a page path (no `#` links); `aria-current` on the right one; one row at 320 and 360 px (existing check, now covering `/about/` and `/projects/`).
- `/projects/`: has `#games` with every game entry and `#mods` with the Starfield mod (not a link, shows "in progress"); no "soon" placeholder.
- Empty-section rule: a unit test for the helper (an empty kind is left out; order is kept), and a page check that the About page has no "Proud of" heading while its list is empty.
- `/games/` lands on `/projects/#games` with JavaScript on, and has a working link and `noindex` with JavaScript off.
- `/about/`: three interest cards; photo cards have `srcset`, `width`, `height` and non-empty `alt`; no broken images on any page.
- Photos: a unit test runs the photo command on a fixture JPEG that carries GPS EXIF and checks the outputs have no metadata and are upright; a check that every photo named in the content files exists in `public/photos/`.
- Home: the tagline text with "games and mods" highlighted; Resume, Projects and GitHub cards; GitHub shows ↗ and is not `target="_blank"`; the projects teaser shows the featured entries; `#work` still exists.
- Badminton: back link goes to `/projects/#games`, header marks Projects; all existing badminton checks pass unchanged.
- The existing page list (`PAGES`) gains `/about/` and `/projects/`, so the no-sideways-scroll, theme, footer-at-bottom and no-third-party-request checks cover them.
- Screenshots of `/`, `/about/` and `/projects/` at 360, 768 and 1280 px in light and dark, sent to Dirk.
- `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm lint`, `pnpm build`, `pnpm check:site` all pass; the resume screen and print comparisons still show no change.

## Left to the builder

- Exact spacing, card sizes and type sizes within the existing style.
- The redirect mechanism for `/games/` (within the requirements above).
- The image library and exact WebP quality.
- Whether the Projects heading uses Fraunces or the pixel font.
- How featured entries are ordered on the home page when more than two are marked.

## Calls I made that Dirk should check

- The photo card is the "pinned polaroid" (option 1 from the first mockup), with the `d` mark until a photo exists.
- The game URL stays `/badminton/`; `/games/` redirects.
- The "soon" placeholder cartridge goes away under the no-empty-sections rule.
- The home page keeps a Work section (not in the header) so recruiters still see roles at a glance.
- The game development card uses a screenshot of the badminton game as its photo.
- Sailing and badminton show colour bands until their photos are added; nothing waits on the photos.
- The home teaser shows every `featured` entry (no cap), so Badminton V2 can join it later.
- This work lands before Badminton V2; V2 adds its entry to `projects.ts`.
- Draft sentences for interests are plain and true, and marked for Dirk to rewrite.
