# dirkpage.dev Personal Pages Implementation Plan

Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Turn the site's header into About · Projects · Resume, replace the Games page with a Projects page (Games and Mods sections), add an About page with interest cards and photos, and rework the home page, all from hand-edited content files.

**Architecture:** Three typed content files (`projects.ts`, `about.ts`, `home.ts`) feed the pages; a small pure helper drops empty sections. Photos are resized and stripped of metadata once on Dirk's machine by `pnpm photos` (sharp) and the web-sized WebP files are committed under `public/photos/`. Everything is verified by unit tests (`node --test`) and the Puppeteer site checks (`scripts/check-site.mjs`).

**Tech Stack:** Next.js 16.5 App Router with `output: "export"`, React 19, TypeScript, Tailwind CSS v4 (site tokens in `src/styles/tokens.css`), pnpm, Node 24, sharp 0.35 (dev only), Puppeteer.

**Spec:** `docs/specs/2026-12-19-personal-pages-design.md`. Read it before starting any task. It builds on `docs/specs/2026-12-18-site-design-design.md`.

## Global Constraints

- Never mention AI tools or assistants in code, comments, docs, commit messages or branch names.
- pnpm only. Node 24: run `source ~/.nvm/nvm.sh && nvm use` first in each shell.
- Before writing Next code, read the relevant guide in `node_modules/next/dist/docs/` (from the main checkout, `/Users/dirksmac/dev/dirk/website/node_modules/next/dist/docs/`). Config `redirects` do not work with static export.
- Do not change `src/components/Shuttlecock/**` or `src/app/(site)/badminton/**`.
- No change to the resume page, its print layout or its PDF. `node scripts/compare-screens.mjs <main out> out <dir> --only resume-screen` and `--only resume-print` must stay SAME.
- No requests to other sites at visit time; images, fonts and data come from dirkpage.dev.
- Every listed section (Projects sections, "Proud of", the home teasers) renders only when it has at least one entry: no heading, no "nothing yet" text.
- No invented facts about Dirk. Draft copy is plain and true and carries a `// draft: Dirk to rewrite` comment.
- Links that leave the site open in the same tab and show `↗` (`aria-hidden`) plus visually hidden "(opens another site)".
- Header fits on one row at 320 and 360 px; no page scrolls sideways (the play area excepted).
- Original photos are never committed: `photos/` at the repo root is git-ignored.
- Done means `pnpm test`, `pnpm exec tsc --noEmit`, `pnpm lint` (0 errors), `pnpm build` and `pnpm check:site` all pass.

## Review Focus

1. A portrait phone photo whose pixels are stored sideways with an EXIF orientation flag: the output must be upright, with no metadata left. (Task 4 test `rotates by the orientation flag`.)
2. Photo file names with capitals, spaces or a `.JPG`/`.jpeg` extension, and HEIC files from an iPhone (sharp's prebuilt binaries cannot read HEIC): a predictable output name, or a clear error naming the file and saying to export it as JPEG. (Task 4 tests `names outputs predictably` and `rejects HEIC with a clear message`.)
3. Arriving at `/projects/#mods` or `/projects/#games` from another page: the section heading must be visible below the header, not hidden under it or off screen. (Task 2 `checkProjectsPage`.)
4. A JavaScript-on visitor sent from `/games/` to `/projects/#games` who presses Back must not land on `/games/` and get bounced forward again; a no-JS visitor must still get there. (Task 3 `checkGamesRedirect`.)
5. A kind with no entries, or no `featured` entries at all: the section or teaser disappears without leaving a heading or a gap. (Task 1 unit tests for `visibleSections` and `featuredProjects`.)

---

### Task 1: Projects content model

Folds `src/content/games.ts` into `src/content/projects.ts` and adds the empty-section helper. Nothing visible changes yet: the existing `/games/` page and home teaser read games from the new file.

**Files:**
- Create: `src/content/projects.ts`, `tests/unit/projects.test.mjs`
- Delete: `src/content/games.ts`
- Modify: `src/components/games/CartridgeCard.tsx`, `src/app/(site)/games/page.tsx`, `src/app/(site)/page.tsx`, `scripts/check-site.mjs` (the `games.ts` import in `checkGamesPage`)

**Interfaces:**
- Produces (all from `src/content/projects.ts`, no React, no path aliases):
  - `type Band = "accent" | "highlight" | "accent-alt"`
  - `type ProjectKind = "game" | "mod"`
  - `type GameProject = { kind: "game"; slug: string; title: string; description: string; href: string; players: string; band: Band; featured?: boolean }`
  - `type ModProject = { kind: "mod"; slug: string; title: string; description: string; game: string; href?: string; status?: "in progress"; featured?: boolean }`
  - `type Project = GameProject | ModProject`
  - `type ProjectSection = { kind: ProjectKind; id: string; heading: string }`
  - `const SECTIONS: ProjectSection[]` = `[{ kind: "game", id: "games", heading: "Games" }, { kind: "mod", id: "mods", heading: "Mods" }]`
  - `const projects: Project[]`: the Badminton game (fields from today's `games.ts`, `featured: true`), then `{ kind: "mod", slug: "starfield-mod", title: "Starfield mod", game: "Starfield", status: "in progress", featured: true, description: <one true line, marked draft> }`
  - `function visibleSections(sections: ProjectSection[], list: Project[]): (ProjectSection & { entries: Project[] })[]`
  - `function featuredProjects(list: Project[]): Project[]`
  - `const games: GameProject[]` (the game entries, for existing callers)

- [ ] **Step 1: Write the failing tests** in `tests/unit/projects.test.mjs`:
  - `visibleSections keeps section order and drops empty kinds`: with `SECTIONS` and a list of one mod and two games, returns `["games", "mods"]` ids with 2 and 1 entries; with only games, returns `["games"]`; with `[]`, returns `[]`.
  - `featuredProjects keeps file order and returns [] when nothing is featured`.
  - `the shipped list has the badminton game and an in-progress Starfield mod with no link`: `projects.find(p => p.slug === "badminton").href === "/badminton/"`; the mod has `status === "in progress"` and `href === undefined`.
  - `every slug is unique`.
- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL, cannot find `projects.ts`.
- [ ] **Step 3: Implement `src/content/projects.ts`**, delete `games.ts`, and point every importer at `projects.ts` (`Game` becomes `GameProject`, `Game["band"]` becomes `Band`).
- [ ] **Step 4: Run** `pnpm test && pnpm exec tsc --noEmit && pnpm build && pnpm check:site`. Expected: all pass (17/17 checks).
- [ ] **Step 5: Commit** `git commit -m "Move the games list into a projects list with sections"` (with the files above).

### Task 2: Projects page

**Files:**
- Create: `src/app/(site)/projects/page.tsx`, `src/components/projects/ModCard.tsx`
- Modify: `src/components/games/CartridgeCard.tsx` (remove the `placeholder` variant), `scripts/check-site.mjs`

**Interfaces:**
- Consumes: `SECTIONS`, `projects`, `visibleSections` (Task 1); `SiteHeader`, `SiteFooter`, `DesktopOnlyNote`, `CartridgeCard` (existing).
- Produces: `ModCard({ mod }: { mod: ModProject })`, `ExternalMark()` in `src/components/site/ExternalMark.tsx` (renders `<span aria-hidden="true"> ↗</span><span className="sr-only"> (opens another site)</span>`), used again in Task 5.

- [ ] **Step 1: Write the failing check** `checkProjectsPage` in `scripts/check-site.mjs` and add `"/projects/"` to `PAGES`:
  - At 1280 px: `h1` text "Projects"; `main section#games` and `main section#mods` exist, in that order; every game `href` from `projects.ts` is linked inside `#games`; `#mods` contains "Starfield mod" and "in progress", and the mod card contains no `a` element; the page has no element with text "soon" (case-insensitive).
  - The keyboard note is hidden at 1280 px and visible at 360 px (move these assertions over from `checkGamesPage`).
  - Load `/projects/#mods` at 1280×700: the `#mods` heading's `getBoundingClientRect().top` is ≥ 0 and below the header's bottom. Same for `#games`.
- [ ] **Step 2: Run** `pnpm build && pnpm check:site --only checkProjectsPage`. Expected: FAIL (404 on /projects/).
- [ ] **Step 3: Implement the page.** Header has no `current` yet (Task 3 adds it). Heading in the pixel font (as the Games page today), one line under it, then one `<section id={id} aria-labelledby=…>` per `visibleSections(...)` result, with `scroll-mt` so hash links clear the header. Games: the note (plural wording) and the cartridge grid. Mods: `ModCard`s in the `PopCard` look (1.5 px ink border, `shadow-pop`); a mod with `href` is a link ending in "Nexus Mods" plus `ExternalMark`; without one it is a plain `div` showing an "in progress" mono tag. The game name ("Starfield") shows as a small mono tag. Remove the cartridge `placeholder` variant and its use on `/games/`.
- [ ] **Step 4: Run** `pnpm build && pnpm check:site`. Expected: all pass, including `checkProjectsPage` and the existing page-by-page checks on `/projects/`.
- [ ] **Step 5: Commit** `git commit -m "Add the projects page with games and mods sections"`.

### Task 3: Header, game frame and the old games address

**Files:**
- Modify: `src/components/site/SiteHeader.tsx`, `src/components/games/GameFrame.tsx`, `src/app/(site)/games/page.tsx` (becomes the redirect page), `src/app/(site)/projects/page.tsx` (`current="projects"`), `src/app/global-not-found.tsx` if it passes `current`, `scripts/check-site.mjs`
- Create: `src/components/site/RedirectTo.tsx` (client component)

**Interfaces:**
- Produces: `type Section = "about" | "projects" | "resume"` in `SiteHeader`, with `NAV` = About `/about/`, Projects `/projects/`, Resume `/resume/` in that order. `RedirectTo({ href }: { href: string })` runs `location.replace(href)` in an effect.

- [ ] **Step 1: Write the failing checks** in `scripts/check-site.mjs`:
  - `checkHeaderNav`: on `/`, `/projects/`, `/badminton/` and `/does-not-exist/`, the header's nav link texts are exactly `["About", "Projects", "Resume"]`, no header link `href` contains `#`, and `aria-current="page"` is on Projects for `/projects/` and `/badminton/` and on no link for `/`.
  - `checkGamesRedirect`: (a) with JS on, open `/`, then go to `/games/`; it ends at `/projects/` with hash `#games`; `page.goBack()` lands on `/`. (b) With JS off (`page.setJavaScriptEnabled(false)`), `/games/` has `meta[http-equiv="refresh"]` whose content contains `url=/projects/#games`, a visible link to `/projects/#games`, and `meta[name="robots"]` containing `noindex`.
  - In `checkBadmintonFrame`: the back link's `href` is `/projects/#games`.
  - Remove `/games/` from `PAGES`; in `checkThemeAcrossNavigation` click the header link to `/projects/` instead of `/games/`; in `checkFooterAtBottom` replace `/games/` with `/projects/`; remove `checkGamesPage` (its assertions now live in `checkProjectsPage`).
- [ ] **Step 2: Run** `pnpm build && pnpm check:site`. Expected: `checkHeaderNav`, `checkGamesRedirect` and `checkBadmintonFrame` FAIL; the rest pass.
- [ ] **Step 3: Implement.**
  - Header: new `Section` type and `NAV`. Resume stays a full page load, as today.
  - `GameFrame`: `current="projects"`, back link `{ href: "/projects/#games", label: "projects" }`.
  - `/games/`: metadata `robots: { index: false }` and title "Games moved"; the page renders `<meta httpEquiv="refresh" content="0; url=/projects/#games" />` (React 19 hoists it into `<head>`), `<RedirectTo href="/projects/#games" />`, and a short visible paragraph with a link "Games moved to Projects". Use `SiteHeader` and `SiteFooter` so the page looks right during the redirect. Confirm in the built `out/games/index.html` that the meta tag is inside `<head>`.
- [ ] **Step 4: Run** `pnpm build && pnpm check:site`. Expected: all pass, including `checkHeaderOneRow` at 320 and 360 px with the longer labels. If the header wraps at 320 px, tighten the nav gap below `sm`; do not hide nav labels.
- [ ] **Step 5: Commit** `git commit -m "Point the header at About, Projects and Resume and send the old games address to Projects"`.

### Task 4: Photo command

**Files:**
- Create: `scripts/photos.mjs`, `src/content/photos.ts`, `tests/unit/photos.test.mjs`, `public/photos/.gitkeep`
- Modify: `package.json` (`"photos": "node scripts/photos.mjs"`, devDependency `sharp` at the version already in the lockfile, 0.35.6), `.gitignore` (`/photos/`)

**Interfaces:**
- Produces in `src/content/photos.ts` (no React, no aliases):
  - `type Photo = { name: string; alt: string; focus?: string }` (`focus` is a CSS `object-position`, default `"50% 50%"`)
  - `const PHOTO_WIDTHS = [480, 960] as const`
  - `function photoSources(name: string): { src: string; srcSet: string }` → `src: "/photos/<name>-960.webp"`, `srcSet: "/photos/<name>-480.webp 480w, /photos/<name>-960.webp 960w"`
  - `function photoName(fileName: string): string`: lower-case, extension removed, runs of anything but `a-z0-9` become `-`, trimmed of `-` (e.g. `"Sailing Trip.JPG"` → `"sailing-trip"`)
- Produces in `scripts/photos.mjs`: `export async function processPhoto(inputPath, outDir)` → `Promise<string[]>` (written file paths). Run directly, it processes every `.jpg`, `.jpeg`, `.png` and `.webp` in `photos/` into `public/photos/`, prints each output, and exits non-zero on the first error. `.heic`/`.heif` files fail with `"<file>: HEIC is not supported. Export it as JPEG first."`.

- [ ] **Step 1: Write the failing tests** in `tests/unit/photos.test.mjs`. Build fixtures at test time with sharp into a temp dir (no binary fixtures):
  - `strips all metadata`: a 1200×900 JPEG written with `withExif` containing GPS tags (`IFD3: { GPSLatitudeRef: "N", GPSLatitude: "49/1 53/1 0/1" }`) and a `Make`; every output's `sharp(file).metadata()` has no `exif`, `xmp`, `iptc` or `icc` beyond what WebP needs (assert `exif` and `xmp` and `iptc` are undefined).
  - `rotates by the orientation flag`: a 1200×900 JPEG with EXIF orientation 6; the 960 output is 960 wide and 1280 high (portrait).
  - `writes 480 and 960 wide WebP files`: names `<name>-480.webp` and `<name>-960.webp`, format `webp`, widths 480 and 960; a source narrower than 960 is not enlarged (sharp `withoutEnlargement`).
  - `names outputs predictably`: `photoName("Sailing Trip.JPG") === "sailing-trip"`, `photoName("badminton.jpeg") === "badminton"`.
  - `rejects HEIC with a clear message`: `processPhoto("x.HEIC", dir)` rejects with a message containing "Export it as JPEG".
  - `photoSources builds src and srcSet` with the exact strings above.
  - `every photo named in the content files exists`: for each `Photo` in `home.ts`, `about.ts` (when it exists, Task 5) and `projects.ts`, both WebP files exist in `public/photos/`. Write it to collect photos from whichever of those modules export them, so it passes trivially now and guards Tasks 5 and 6.
- [ ] **Step 2: Run** `pnpm test`. Expected: FAIL (modules missing).
- [ ] **Step 3: Implement.** Add sharp; confirm it loads with `node -e "import('sharp').then(s => console.log(s.default.versions))"` (sharp 0.35 uses prebuilt `@img/*` packages, so its install script, which `pnpm-workspace.yaml` ignores, is not needed). Pipeline per width: `.rotate()` then `.resize({ width, withoutEnlargement: true })` then `.webp({ quality: 78 })`; never call `withMetadata`/`keepMetadata`.
- [ ] **Step 4: Run** `pnpm test`. Expected: all pass.
- [ ] **Step 5: Commit** `git commit -m "Add a photo command that resizes photos and strips their metadata"`.

### Task 5: About page

**Files:**
- Create: `src/content/about.ts`, `src/components/site/PhotoCard.tsx`, `src/components/site/InterestCard.tsx`, `src/app/(site)/about/page.tsx`, `public/photos/game-development-480.webp`, `public/photos/game-development-960.webp`
- Modify: `src/components/site/SiteHeader.tsx` callers (`current="about"` on the new page), `scripts/check-site.mjs`, `tests/unit/projects.test.mjs` or a new `tests/unit/about.test.mjs`

**Interfaces:**
- Consumes: `Photo`, `photoSources` (Task 4), `Band` (Task 1), `Mark` / `MARK_LETTER_PATH` (existing).
- Produces:
  - In `src/content/about.ts`: `type Interest = { name: string; text: string; band: Band; photo?: Photo }`, `type Achievement = { year: string; text: string }`, `const about: { statement: string[]; interests: Interest[]; proudOf: Achievement[] }`, and `function interestsSentence(names: string[]): string` → `"Outside work: a."`, `"Outside work: a and b."`, `"Outside work: a, b and c."` (lower-case names), `""` for none.
  - `PhotoCard({ photo, shadow, priority }: { photo?: Photo; shadow: "accent" | "accent-alt"; priority?: boolean })`: the tilted, outlined frame (about 2° rotation, 7.5 rem wide on phones, 10 rem from `sm`, fixed 5:6 aspect). With a photo: `<img>` from `photoSources`, `sizes="10rem"`, `width={960} height={1152}`, `object-cover` with `object-position` from `focus`, `alt` from the photo, `loading` eager when `priority`, else lazy, `decoding="async"`. Without one: the coral `d` letter (the mark's letter path, large, on `bg-accent`), `aria-hidden`.
  - `InterestCard({ interest }: { interest: Interest })`: outlined card with `shadow-pop`; top area 4:3, either the photo (`sizes` for 1/2/3 columns) or a band in the interest's token colour with its name in lower-case JetBrains Mono; then the name and text.

- [ ] **Step 1: Write the failing tests.**
  - Unit: `interestsSentence` cases above.
  - Unit: `about.interests` names are exactly `["Sailing", "Badminton", "Game development"]`; `about.proudOf` is `[]`; Game development has `photo.name === "game-development"`; Sailing and Badminton have no `photo` (their photos are not on disk yet).
  - Site check `checkAboutPage` (and add `"/about/"` to `PAGES`): `h1` text "About me"; exactly three interest cards (`[data-interest]`) with names in that order; one `img` inside the Game development card with non-empty `alt`, `srcset` containing `-480.webp 480w`, and `width`/`height` set; the Sailing and Badminton cards contain no `img`; no element with text "Proud of"; header link About has `aria-current="page"`.
  - Site check `checkNoBrokenImages`: on every path in `PAGES`, after `networkidle0`, every `img` has `complete && naturalWidth > 0`.
- [ ] **Step 2: Run** `pnpm test` and `pnpm build && pnpm check:site --only checkAboutPage`. Expected: FAIL.
- [ ] **Step 3: Make the game screenshot.** With the site built, capture `#game-container` on `/badminton/` at 1600×1000 after fonts settle (the crosshair may stay; it is part of the game) to `photos/game-development.png`, then run `pnpm photos`. Commit only the two WebP outputs.
- [ ] **Step 4: Implement** `about.ts` (statement: the two current home "about" sentences, marked draft; interest texts: one plain, true sentence each, marked draft, e.g. "I sail whenever I get the chance." / "I play badminton, which is why the first game here is a badminton game." / "I make small games in my spare time, like the badminton game on this site."), the two components and the page: header `current="about"`, intro (PhotoCard with `shadow="accent-alt"`, no photo, beside "About me" and the statement), "What I'm into" grid (1 column, 2 from `sm`, 3 from `lg`), "Proud of" only when `about.proudOf.length > 0` (year in mono, coral left rule), footer.
- [ ] **Step 5: Run** `pnpm test && pnpm build && pnpm check:site`. Expected: all pass.
- [ ] **Step 6: Commit** `git commit -m "Add the about page with interest cards"`.

### Task 6: Home page

**Files:**
- Modify: `src/content/home.ts`, `src/app/(site)/page.tsx`, `src/components/site/PopCard.tsx` (external links show `ExternalMark`), `src/components/site/SiteFooter.tsx` (GitHub link shows `ExternalMark`), `scripts/check-site.mjs`

**Interfaces:**
- Consumes: `PhotoCard`, `about`, `interestsSentence` (Task 5); `featuredProjects`, `projects` (Task 1); `ModCard`, `ExternalMark` (Task 2); `CartridgeCard`.
- Produces: `home` gains `statement: string[]` (replaces `about`) and `photo?: Photo` (unset); `intro` becomes `{ before: "I build web apps and backends, and make ", highlight: "games and mods", after: "." }`.

- [ ] **Step 1: Rewrite `checkHomePage`** to assert, at 1280 px:
  - `h1` "Dirk Page" in Fraunces; the hero `mark` text is "games and mods" and the paragraph reads "I build web apps and backends, and make games and mods.".
  - A photo card frame is present in the hero (`[data-photo-card]`).
  - Links in `main` include `/resume/`, `/projects/`, `/about/`, `https://github.com/dirkpage`, and every featured project's `href` (today `/badminton/`); the Starfield mod card is present and not a link.
  - The GitHub card has no `target` attribute and its text contains "(opens another site)"; same for the footer GitHub link.
  - `#work` exists; there is no `h2` with text "About" (the old section is gone) and no link to `/games/`.
  - The About teaser text equals `interestsSentence(about.interests.map(i => i.name))`.
- [ ] **Step 2: Run** `pnpm build && pnpm check:site --only checkHomePage`. Expected: FAIL.
- [ ] **Step 3: Implement** in the spec's order: hero (photo card beside the text from `sm`, above it below `sm`; `priority`), statement paragraphs, the three PopCards (Resume accent, Projects, GitHub external), Work (unchanged content, keep `id="work"`), Projects teaser (heading, one line, a grid of featured entries: games as `CartridgeCard`, mods as `ModCard`; whole section only when `featuredProjects(projects).length > 0`; "All projects →"), About teaser (the sentence and "More about me →", only when there are interests), footer.
- [ ] **Step 4: Run** `pnpm test && pnpm exec tsc --noEmit && pnpm lint && pnpm build && pnpm check:site`. Expected: all pass.
- [ ] **Step 5: Commit** `git commit -m "Rework the home page around the new pages"`.

### Task 7: Final verification and hand-over

- [ ] **Step 1:** Run `pnpm install --frozen-lockfile && pnpm test && pnpm exec tsc --noEmit && pnpm lint && pnpm build && pnpm check:site`. Expected: exit 0, nothing skipped.
- [ ] **Step 2:** Build `main` in a detached worktree of `main` in the scratchpad and run `node scripts/compare-screens.mjs <main out> out <report dir>`. Expected: `resume-screen`, `resume-print` and `badminton-court` SAME.
- [ ] **Step 3:** `pnpm check:site --only checkIcons --screenshots <dir>` (it covers every path in `PAGES`, which now includes `/about/` and `/projects/`); look at `/`, `/about/` and `/projects/` at 360, 768 and 1280 in light and dark, then send them to Dirk.
- [ ] **Step 4:** Append to the shared hand-over note (`site-design-handover.md`): `games.ts` is gone, game entries live in `projects.ts` with `featured`, and how to add a photo (`photos/`, `pnpm photos`, set it in the content file).
- [ ] **Step 5:** Project entries have no image field yet (the design allows an optional one): add it with the first project that needs a picture, using `Photo` from Task 4. Note this in the hand-over.
- [ ] **Step 6:** `git status` is clean apart from git-ignored files; a case-insensitive search of `docs`, `src`, `scripts` and `tests` for the names of AI tools or their vendors finds nothing.
