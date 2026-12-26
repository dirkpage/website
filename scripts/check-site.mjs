// Browser checks on the built site. Run `pnpm build` first, then
// `pnpm check:site` (all checks) or `pnpm check:site --only <checkName>`.
// Options: --out <dir> (default out); --screenshots <dir> also saves a
// full-page screenshot of every page at 360, 768 and 1280px in both themes.
// Exits non-zero if any check fails.
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import puppeteer from "puppeteer";
import { startServer } from "./lib/serve-out.mjs";
import { about } from "../src/content/about.ts";

export const PAGES = ["/", "/about/", "/projects/", "/badminton/", "/resume/", "/does-not-exist/"];
const NOT_FOUND_PATH = "/does-not-exist/";

// Pages not yet rebuilt in the new style. Checks skip them and report it.
const knownPending = {};

const WIDTHS = [320, 360, 768, 1280];
const SCHEMES = ["light", "dark"];

function arg(name, fallback) {
  const i = process.argv.indexOf(name);
  return i === -1 ? fallback : process.argv[i + 1];
}

const skipped = [];

// Paths a page-by-page check should visit: drops pending pages (recording
// them) and pages that answer 404, except the 404 page itself.
async function pagesFor(check, browser, base, { needsHeader = false } = {}) {
  const result = [];
  for (const path of PAGES) {
    if (knownPending[path]) {
      skipped.push(`${check} ${path}: pending ${knownPending[path]}`);
      continue;
    }
    const page = await browser.newPage();
    const response = await page.goto(base + path);
    const hasHeader = await page.$("[data-site-header]");
    await page.close();
    if (response.status() === 404 && path !== NOT_FOUND_PATH) continue;
    if (needsHeader && !hasHeader) continue;
    result.push(path);
  }
  return result;
}

async function openPage(browser, url, { width = 1280, height = 800, scheme, context } = {}) {
  const page = await (context ?? browser).newPage();
  await page.setViewport({ width, height });
  if (scheme) await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: scheme }]);
  if (url) await page.goto(url, { waitUntil: "load" });
  return page;
}

// Emulated colour-scheme changes reach matchMedia listeners on the next frame.
async function setScheme(page, value) {
  await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value }]);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
}

const themeOf = (page) => page.evaluate(() => document.documentElement.dataset.theme ?? null);

function expectEqual(actual, expected, what) {
  if (actual !== expected) throw new Error(`${what}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

export const checks = {
  async checkNoSidewaysScroll(browser, base) {
    const failures = [];
    for (const path of await pagesFor("checkNoSidewaysScroll", browser, base)) {
      for (const width of WIDTHS) {
        for (const scheme of SCHEMES) {
          const page = await openPage(browser, base + path, { width, scheme });
          const { scrollWidth, innerWidth } = await page.evaluate(() => ({
            scrollWidth: document.documentElement.scrollWidth,
            innerWidth: window.innerWidth,
          }));
          if (scrollWidth > innerWidth) failures.push(`${path} at ${width}px ${scheme}: page is ${scrollWidth}px wide`);
          await page.close();
        }
      }
    }
    if (failures.length) throw new Error(failures.join("\n"));
  },

  // Every link and button in the header sits on one row at 320 and 360px.
  async checkHeaderOneRow(browser, base) {
    const paths = await pagesFor("checkHeaderOneRow", browser, base);
    const failures = [];
    let checked = 0;
    for (const path of paths) for (const width of [320, 360]) {
      const page = await openPage(browser, base + path, { width });
      const centres = await page.evaluate(() => {
        const header = document.querySelector("[data-site-header]");
        if (!header) return null;
        return [...header.querySelectorAll("a, button")]
          .filter((el) => el.getClientRects().length)
          .map((el) => {
            const r = el.getBoundingClientRect();
            return r.top + r.height / 2;
          });
      });
      await page.close();
      if (path === "/" && centres === null) failures.push("/ has no [data-site-header]");
      if (!centres) continue;
      checked++;
      if (Math.max(...centres) - Math.min(...centres) > 4) failures.push(`${path} at ${width}px: header items are on more than one row`);
    }
    if (!checked) failures.push("no page has a [data-site-header]");
    if (failures.length) throw new Error(failures.join("\n"));
  },

  async checkThemeDefaultAndSaved(browser, base) {
    const context = await browser.createBrowserContext();
    try {
      const page = await openPage(browser, base + "/", { scheme: "dark", context });
      expectEqual(await themeOf(page), "dark", "first visit with system dark");
      await page.click("[data-theme-toggle]");
      expectEqual(await themeOf(page), "light", "after clicking the switch");
      await page.reload({ waitUntil: "load" });
      expectEqual(await themeOf(page), "light", "after reload, saved choice");
      await setScheme(page, "light");
      await setScheme(page, "dark");
      expectEqual(await themeOf(page), "light", "system change with a saved choice");
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: "load" });
      expectEqual(await themeOf(page), "dark", "after clearing the saved choice");
      await setScheme(page, "light");
      expectEqual(await themeOf(page), "light", "live system change without a saved choice");
    } finally {
      await context.close();
    }
  },

  // data-theme is already set when <body> starts, so the first paint is themed.
  async checkNoFlash(browser, base) {
    for (const { scheme, saved, expected } of [
      { scheme: "dark", saved: null, expected: "dark" },
      { scheme: "dark", saved: "light", expected: "light" },
    ]) {
      const context = await browser.createBrowserContext();
      try {
        const page = await openPage(browser, saved ? base + "/" : null, { scheme, context });
        if (saved) await page.evaluate((value) => localStorage.setItem("theme", value), saved);
        await page.evaluateOnNewDocument(() => {
          new MutationObserver((_, observer) => {
            if (document.body) {
              window.__themeAtBody = document.documentElement.dataset.theme ?? null;
              observer.disconnect();
            }
          }).observe(document, { childList: true, subtree: true });
        });
        await page.goto(base + "/", { waitUntil: "load" });
        expectEqual(await page.evaluate(() => window.__themeAtBody), expected, `theme when <body> starts (system ${scheme}, saved ${saved})`);
      } finally {
        await context.close();
      }
    }
  },

  async checkThemeAcrossNavigation(browser, base) {
    const context = await browser.createBrowserContext();
    try {
      const page = await openPage(browser, base + "/", { context });
      await page.evaluate(() => localStorage.setItem("theme", "dark"));
      await page.reload({ waitUntil: "load" });
      // Client-side navigation within the site.
      await page.click('[data-site-header] a[href="/projects/"]');
      await page.waitForFunction(() => location.pathname === "/projects/");
      expectEqual(await themeOf(page), "dark", "on /projects/ after client navigation");
      await page.goBack({ waitUntil: "load" });
      await page.waitForFunction(() => location.pathname === "/");
      // Full load into the resume's root layout, then back.
      await Promise.all([page.waitForNavigation({ waitUntil: "load" }), page.click('[data-site-header] a[href="/resume/"]')]);
      await page.goBack({ waitUntil: "load" });
      expectEqual(await themeOf(page), "dark", "back on / after visiting the resume");
    } finally {
      await context.close();
    }
  },

  async checkToggleKeyboard(browser, base) {
    // Own context: flipping the switch saves a theme, which must not leak.
    const context = await browser.createBrowserContext();
    const page = await openPage(browser, base + "/", { context });
    try {
      let focused = false;
      for (let i = 0; i < 15 && !focused; i++) {
        await page.keyboard.press("Tab");
        focused = await page.evaluate(() => document.activeElement?.matches("[data-theme-toggle]") ?? false);
      }
      if (!focused) throw new Error("Tab never reached the theme switch");
      const outline = await page.evaluate(() => getComputedStyle(document.activeElement).outlineStyle);
      if (outline === "none") throw new Error("the focused theme switch has no visible outline");
      const before = await themeOf(page);
      await page.keyboard.press("Space");
      if ((await themeOf(page)) === before) throw new Error("Space did not flip the theme");
    } finally {
      await context.close();
    }
  },

  async checkNoThirdPartyRequests(browser, base) {
    const host = new URL(base).host;
    const failures = [];
    for (const path of await pagesFor("checkNoThirdPartyRequests", browser, base)) {
      const page = await openPage(browser, null);
      page.on("request", (request) => {
        const url = new URL(request.url());
        if (url.protocol.startsWith("http") && url.host !== host) failures.push(`${path} requested ${request.url()}`);
      });
      await page.goto(base + path, { waitUntil: "networkidle0" });
      await page.close();
    }
    if (failures.length) throw new Error(failures.join("\n"));
  },

  // Every header link goes to a page of its own: About, Projects, Resume.
  async checkHeaderNav(browser, base) {
    const expected = { "/": null, "/projects/": "Projects", "/badminton/": "Projects", [NOT_FOUND_PATH]: null };
    const failures = [];
    for (const [path, current] of Object.entries(expected)) {
      const page = await openPage(browser, base + path);
      const info = await page.evaluate(() => {
        const links = [...document.querySelectorAll("[data-site-header] nav a")];
        return {
          labels: links.map((a) => a.textContent.trim()),
          // The menu links; a game page's back link may point into a section.
          hashLinks: links.map((a) => a.getAttribute("href")).filter((h) => h.includes("#")),
          current: links.filter((a) => a.getAttribute("aria-current") === "page").map((a) => a.textContent.trim()),
        };
      });
      if (info.labels.join(",") !== "About,Projects,Resume") failures.push(`${path}: nav is ${info.labels.join(", ")}`);
      if (info.hashLinks.length) failures.push(`${path}: menu links to ${info.hashLinks.join(", ")}`);
      if (info.current.join(",") !== (current ?? "")) failures.push(`${path}: current is "${info.current.join(",")}", expected "${current ?? ""}"`);
      await page.close();
    }
    if (failures.length) throw new Error(failures.join("\n"));
  },

  // The old /games/ address sends visitors to /projects/#games, without
  // trapping the Back button, and still works with JavaScript off.
  async checkGamesRedirect(browser, base) {
    const page = await openPage(browser, base + "/");
    try {
      await page.goto(base + "/games/", { waitUntil: "load" });
      await page.waitForFunction(() => location.pathname === "/projects/", { timeout: 5000 });
      expectEqual(await page.evaluate(() => location.hash), "#games", "hash after redirect");
      await page.goBack({ waitUntil: "load" });
      expectEqual(await page.evaluate(() => location.pathname), "/", "Back after the redirect");
    } finally {
      await page.close();
    }
    const noJs = await browser.newPage();
    try {
      await noJs.setJavaScriptEnabled(false);
      // The page refreshes away at once, so hold that back while reading it.
      await noJs.setRequestInterception(true);
      noJs.on("request", (request) => {
        const leaving = request.isNavigationRequest() && new URL(request.url()).pathname !== "/games/";
        return leaving ? request.abort("aborted") : request.continue();
      });
      await noJs.goto(base + "/games/", { waitUntil: "load" });
      const info = await noJs.evaluate(() => ({
        refresh: document.querySelector('head meta[http-equiv="refresh"]')?.getAttribute("content") ?? "",
        robots: document.querySelector('meta[name="robots"]')?.getAttribute("content") ?? "",
        link: [...document.querySelectorAll("main a")].some((a) => a.getAttribute("href") === "/projects/#games" && a.getClientRects().length > 0),
      }));
      if (!/url=\/projects\/#games/i.test(info.refresh)) throw new Error(`no refresh to /projects/#games in <head> (got "${info.refresh}")`);
      if (!/noindex/.test(info.robots)) throw new Error(`robots meta is "${info.robots}"`);
      if (!info.link) throw new Error("no visible link to /projects/#games");
    } finally {
      await noJs.close();
    }
  },

  // The About page: three interest cards in order, a photo only where one
  // exists, and no "Proud of" section while that list is empty.
  async checkAboutPage(browser, base) {
    const page = await openPage(browser, base + "/about/", { width: 1280 });
    try {
      await page.waitForNetworkIdle();
      const info = await page.evaluate(() => {
        const cards = [...document.querySelectorAll("[data-interest]")];
        return {
          heading: document.querySelector("h1")?.textContent?.trim(),
          names: cards.map((c) => c.getAttribute("data-interest")),
          images: cards.map((c) =>
            [...c.querySelectorAll("img:not([aria-hidden='true'])")].map((img) => ({
              alt: img.getAttribute("alt") ?? "",
              srcset: img.getAttribute("srcset") ?? "",
              width: img.getAttribute("width"),
              height: img.getAttribute("height"),
            })),
          ),
          proudOf: [...document.querySelectorAll("main h2, main h3")].some((h) => /proud of/i.test(h.textContent)),
          heroPhoto: (() => {
            const img = document.querySelector("main [data-photo-card] img");
            return img ? { alt: img.getAttribute("alt") ?? "", srcset: img.getAttribute("srcset") ?? "", width: img.getAttribute("width"), height: img.getAttribute("height") } : null;
          })(),
          current: document.querySelector('[data-site-header] nav a[aria-current="page"]')?.textContent?.trim(),
        };
      });
      expectEqual(info.heading, "About me", "h1 text");
      expectEqual(info.names.join(","), "Game development,Badminton,Sailing", "interest cards");
      expectEqual(info.images.map((imgs) => imgs.length).join(","), "1,1,1", "photos showing in the Game development, Badminton and Sailing cards");
      for (const img of [...info.images.map((imgs) => imgs[0]), info.heroPhoto]) {
        if (!img) throw new Error("the About hero photo card shows no photo");
        if (!img.alt.trim()) throw new Error(`a photo has no alt text (${img.srcset})`);
        if (!img.srcset.includes("-480.webp 480w")) throw new Error(`srcset is "${img.srcset}"`);
        if (!img.width || !img.height) throw new Error(`a photo has no width/height (${img.srcset})`);
      }
      if (!info.heroPhoto.srcset.includes("/photos/dirk-kid-")) throw new Error(`About hero photo is ${info.heroPhoto.srcset}`);
      if (info.proudOf) throw new Error('"Proud of" shows with no entries');
      expectEqual(info.current, "About", "current header link");
    } finally {
      await page.close();
    }
  },

  // With rotation switched off (`rotatePhotos` in src/content/about.ts) the
  // Badminton card shows its first photo, plain, with no controls.
  //
  // With it on, the card fades through its photos every 8 s. Its dots and
  // pause button stay hidden until the photo is hovered or a control has
  // keyboard focus. It holds while hovered, stays put with reduced motion, and
  // on a touch phone (no hover) shows one still photo with no controls, as it
  // does without JavaScript. A single-photo card has no controls.
  async checkPhotoCycle(browser, base) {
    if (!about.rotatePhotos) {
      const page = await openPage(browser, base + "/about/");
      try {
        await page.waitForNetworkIdle({ idleTime: 300, timeout: 5000 }).catch(() => {});
        const card = await page.evaluate(() => {
          const el = document.querySelector('[data-interest="Badminton"]');
          return el && {
            cycles: el.querySelectorAll("[data-photo-cycle]").length,
            images: [...el.querySelectorAll("img")].map((img) => img.getAttribute("src")),
            buttons: el.querySelectorAll("button").length,
          };
        });
        if (!card) throw new Error("no Badminton card");
        expectEqual(card.cycles, 0, "rotating photo frames with rotation switched off");
        expectEqual(card.images.length, 1, "Badminton photos with rotation switched off");
        if (!card.images[0].includes("badminton-1")) throw new Error(`Badminton shows ${card.images[0]}`);
        expectEqual(card.buttons, 0, "Badminton controls with rotation switched off");
      } finally {
        await page.close();
      }
      skipped.push("checkPhotoCycle: rotation is switched off; checked the single photo only");
      return;
    }
    const CARD = '[data-interest="Badminton"] [data-photo-cycle]';
    const state = (page) =>
      page.evaluate((sel) => {
        const cycle = document.querySelector(sel);
        if (!cycle) return null;
        const showing = [...cycle.querySelectorAll("img:not([aria-hidden='true'])")];
        const controls = cycle.querySelector("[data-photo-controls]");
        return {
          active: cycle.getAttribute("data-active"),
          showing: showing.map((img) => img.getAttribute("src")),
          rendered: cycle.querySelectorAll("img").length,
          dots: [...cycle.querySelectorAll("button[aria-label^='Photo ']")].map((b) => b.getAttribute("aria-label")),
          pause: cycle.querySelector("button[data-pause]")?.getAttribute("aria-label") ?? null,
          controlsOpacity: controls ? getComputedStyle(controls).opacity : null,
          sailingControls: document.querySelectorAll('[data-interest="Sailing"] button').length,
        };
      }, CARD);
    const waitForActive = (page, value, timeout) =>
      page.waitForFunction((sel, v) => document.querySelector(sel)?.getAttribute("data-active") === v, { timeout, polling: 200 }, CARD, value);
    const waitForControls = (page, opacity, what) =>
      page
        .waitForFunction(
          (sel, o) => {
            const controls = document.querySelector(`${sel} [data-photo-controls]`);
            return controls && getComputedStyle(controls).opacity === o;
          },
          { timeout: 2000, polling: 100 },
          CARD,
          opacity,
        )
        .catch(() => {
          throw new Error(`controls ${what}: opacity never became ${opacity}`);
        });
    const pause = (ms) => new Promise((r) => setTimeout(r, ms));

    // One page at a time: a page opened later puts earlier ones in a hidden
    // tab, where the rotation (rightly) stops.
    const page = await openPage(browser, base + "/about/");
    try {
      // The controls appear once the page's script has started.
      await page.waitForSelector(`${CARD} button`, { timeout: 5000 }).catch(() => {});
      const start = await state(page);
      if (!start) throw new Error("the Badminton card does not rotate");
      expectEqual(start.dots.join("|"), "Photo 1 of 3|Photo 2 of 3|Photo 3 of 3", "dots");
      expectEqual(start.pause, "Pause photos", "pause button");
      expectEqual(start.controlsOpacity, "0", "controls opacity before hovering");
      expectEqual(start.showing.length, 1, "photos showing at once");
      if (!start.showing[0].includes("badminton-1")) throw new Error(`first photo is ${start.showing[0]}`);
      if (start.rendered > 2) throw new Error(`${start.rendered} photos loaded up front; only the first and the next should be`);
      expectEqual(start.sailingControls, 0, "controls on the single-photo Sailing card");

      // Tabbing to a dot shows the controls even without a mouse.
      for (let i = 0; i < 40; i++) {
        await page.keyboard.press("Tab");
        if (await page.evaluate((sel) => document.querySelector(sel)?.contains(document.activeElement), CARD)) break;
      }
      await waitForControls(page, "1", "with keyboard focus on a dot");
      await page.evaluate(() => document.activeElement?.blur());
      await waitForControls(page, "0", "after keyboard focus leaves");

      // Hovering shows the controls and holds the photo; leaving lets it move on.
      await page.hover(CARD);
      await waitForControls(page, "1", "while hovered");
      await page.click(`${CARD} button[aria-label='Photo 2 of 3']`);
      await waitForActive(page, "1", 2000);
      const jumped = await state(page);
      if (!jumped.showing[0].includes("badminton-2")) throw new Error(`after the second dot, showing ${jumped.showing[0]}`);
      await pause(9500);
      expectEqual((await state(page)).active, "1", "photo index while hovered for 9.5 s");
      await page.mouse.move(5, 5);
      await waitForControls(page, "0", "after the pointer leaves");
      await waitForActive(page, "2", 11000);

      await page.hover(CARD);
      await page.click(`${CARD} button[data-pause]`);
      expectEqual((await state(page)).pause, "Play photos", "pause button after pressing it");
    } finally {
      await page.close();
    }

    // With reduced motion the photo stays put past the first change (8 s plus
    // the card's 1.5 s stagger), and there is nothing to pause.
    const still = await openPage(browser, null);
    try {
      await still.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
      await still.goto(base + "/about/", { waitUntil: "load" });
      await pause(10000);
      const calm = await state(still);
      expectEqual(calm.active, "0", "photo index with reduced motion after 10 s");
      expectEqual(calm.pause, null, "pause button with reduced motion");
      expectEqual(calm.dots.length, 3, "dots with reduced motion");
    } finally {
      await still.close();
    }

    // A touch phone cannot hover, so it gets one still photo and no controls.
    const phone = await browser.newPage();
    try {
      await phone.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      await phone.goto(base + "/about/", { waitUntil: "load" });
      if (await phone.evaluate(() => matchMedia("(hover: hover)").matches)) throw new Error("the emulated phone reports hover");
      await phone.evaluate((sel) => document.querySelector(sel)?.scrollIntoView(), CARD);
      await pause(10000);
      const touch = await state(phone);
      expectEqual(touch.active, "0", "photo index on a phone after 10 s");
      expectEqual(touch.rendered, 1, "photos loaded on a phone");
      expectEqual(touch.dots.length + (touch.pause ? 1 : 0), 0, "controls on a phone");
    } finally {
      await phone.close();
    }

    const noJs = await browser.newPage();
    try {
      await noJs.setJavaScriptEnabled(false);
      await noJs.goto(base + "/about/", { waitUntil: "load" });
      const plain = await state(noJs);
      expectEqual(plain.showing.length, 1, "photos showing without JavaScript");
      if (!plain.showing[0].includes("badminton-1")) throw new Error(`without JavaScript, showing ${plain.showing[0]}`);
      expectEqual(plain.dots.length + (plain.pause ? 1 : 0), 0, "controls without JavaScript");
    } finally {
      await noJs.close();
    }
  },

  // No page shows a broken image.
  async checkNoBrokenImages(browser, base) {
    const failures = [];
    for (const path of PAGES) {
      const page = await openPage(browser, null);
      await page.goto(base + path, { waitUntil: "networkidle0" });
      const broken = await page.evaluate(() =>
        [...document.images].filter((img) => !(img.complete && img.naturalWidth > 0)).map((img) => img.currentSrc || img.src),
      );
      if (broken.length) failures.push(`${path}: ${broken.join(", ")}`);
      await page.close();
    }
    if (failures.length) throw new Error(failures.join("\n"));
  },

  // Game and mod tiles that sit side by side are the same size.
  async checkProjectTilesMatch(browser, base) {
    const failures = [];
    let rows = 0;
    for (const path of ["/", "/projects/"]) {
      for (const width of [1280, 768]) {
        const page = await openPage(browser, base + path, { width });
        const boxes = await page.evaluate(() =>
          [...document.querySelectorAll("main [data-game], main [data-mod]")].map((el) => {
            const r = el.getBoundingClientRect();
            return { top: Math.round(r.top + scrollY), width: r.width, height: r.height, name: el.textContent.trim().slice(0, 20) };
          }),
        );
        await page.close();
        const byTop = Map.groupBy(boxes, (b) => b.top);
        for (const row of byTop.values()) {
          if (row.length < 2) continue;
          rows++;
          for (const key of ["height", "width"]) {
            const values = row.map((b) => b[key]);
            if (Math.max(...values) - Math.min(...values) > 1)
              failures.push(`${path} at ${width}px: tile ${key}s differ (${row.map((b) => `${b.name} ${Math.round(b[key])}`).join(", ")})`);
          }
        }
      }
    }
    if (!rows) failures.push("no row with two or more tiles to compare");
    if (failures.length) throw new Error(failures.join("\n"));
  },

  // Home page: hero with the plain tagline and photo card, the three cards, work,
  // the featured projects and the line about the About page.
  async checkHomePage(browser, base) {
    const { projects, featuredProjects } = await import("../src/content/projects.ts");
    const { about, interestsSentence } = await import("../src/content/about.ts");
    const { home } = await import("../src/content/home.ts");
    const page = await openPage(browser, base + "/");
    try {
      const info = await page.evaluate(() => {
        const h1 = document.querySelector("h1");
        const tagline = document.querySelector("main [data-tagline]");
        const github = [...document.querySelectorAll('main a[href="https://github.com/dirkpage"]')];
        const footerGithub = document.querySelector('footer a[href="https://github.com/dirkpage"]');
        return {
          heading: h1?.textContent?.trim(),
          headingFont: h1 ? getComputedStyle(h1).fontFamily : "",
          highlighted: [...document.querySelectorAll("main mark")].map((m) => m.textContent),
          tagline: tagline?.textContent?.replace(/\s+/g, " ").trim(),
          photoCard: !!document.querySelector("main [data-photo-card]"),
          photoSrcset: document.querySelector("main [data-photo-card] img")?.getAttribute("srcset") ?? "",
          hrefs: [...document.querySelectorAll("main a")].map((a) => a.getAttribute("href")),
          modCardLinked: [...document.querySelectorAll("main [data-mod]")].some((card) => /starfield/i.test(card.textContent) && !!card.querySelector("a:not([data-notes-link])")),
          hasModCard: [...document.querySelectorAll("main [data-mod]")].some((card) => /starfield/i.test(card.textContent)),
          github: github.map((a) => ({ target: a.getAttribute("target"), text: a.textContent })),
          footerGithub: footerGithub ? { target: footerGithub.getAttribute("target"), text: footerGithub.textContent } : null,
          hasWork: !!document.querySelector("main #work"),
          jobs: [...document.querySelectorAll("main #work > ul > li")].map((job) => ({
            summary: job.querySelector("p")?.textContent,
            tools: [...job.querySelectorAll("li")].map((tool) => tool.textContent).join(),
          })),
          aboutHeading: [...document.querySelectorAll("main h2")].some((h) => h.textContent.trim() === "About"),
          text: document.querySelector("main").textContent.replace(/\s+/g, " "),
          hasFooter: !!document.querySelector("footer a[href^='mailto:']"),
        };
      });
      expectEqual(info.heading, "Dirk Page", "h1 text");
      if (!/fraunces/i.test(info.headingFont)) throw new Error(`h1 font is ${info.headingFont}, not Fraunces`);
      if (info.highlighted.length) throw new Error(`highlighted words in main: ${info.highlighted.join(", ")}`);
      expectEqual(info.tagline, "I build web apps and backends, and make games and mods.", "tagline");
      if (!info.photoCard) throw new Error("no photo card in the hero");
      if (!info.photoSrcset.includes("/photos/rooftop-")) throw new Error(`home photo card shows "${info.photoSrcset}", not the rooftop photo`);
      const featuredHrefs = featuredProjects(projects).flatMap((p) => (p.href ? [p.href] : []));
      for (const href of ["/resume/", "/projects/", "/about/", "https://github.com/dirkpage", ...featuredHrefs]) {
        if (!info.hrefs.includes(href)) throw new Error(`no link to ${href} in main`);
      }
      if (info.hrefs.includes("/games/")) throw new Error("main still links to /games/");
      if (!info.hasModCard) throw new Error("no Starfield mod card in the projects teaser");
      if (info.modCardLinked) throw new Error("the in-progress Starfield mod card is a link");
      if (!info.github.length) throw new Error("no GitHub card");
      for (const link of [...info.github, info.footerGithub]) {
        if (!link) throw new Error("no GitHub link in the footer");
        if (link.target) throw new Error(`a GitHub link opens in target=${link.target}`);
        if (!link.text.includes("(opens another site)")) throw new Error(`GitHub link text "${link.text}" does not say it opens another site`);
      }
      if (!info.hasWork) throw new Error("no #work section");
      expectEqual(info.jobs.length, home.roles.length, "number of jobs");
      home.roles.forEach((role, i) => {
        expectEqual(info.jobs[i].summary, role.summary, `${role.org}: summary`);
        expectEqual(info.jobs[i].tools, role.tools.join(), `${role.org}: tools`);
      });
      if (info.aboutHeading) throw new Error("the old About section is still on the home page");
      const sentence = interestsSentence(about.interests.map((i) => i.name));
      if (!info.text.includes(sentence)) throw new Error(`no "${sentence}" teaser`);
      if (!info.hasFooter) throw new Error("no footer with an email link");
    } finally {
      await page.close();
    }
  },

  // The projects page: one section per kind with entries, games then mods,
  // the in-progress Starfield mod not linked, and hash links that land with
  // the section heading in view below the header.
  async checkProjectsPage(browser, base) {
    const { games } = await import("../src/content/projects.ts");
    const wide = await openPage(browser, base + "/projects/");
    const narrow = await openPage(browser, base + "/projects/", { width: 360 });
    try {
      const info = await wide.evaluate(() => {
        const h1 = document.querySelector("h1");
        const sections = [...document.querySelectorAll("main section[id]")].map((s) => s.id);
        const gamesSection = document.querySelector("main section#games");
        const mods = document.querySelector("main section#mods");
        const note = document.querySelector("[data-desktop-only-note]");
        return {
          heading: h1?.textContent?.trim(),
          sections,
          gameHrefs: gamesSection ? [...gamesSection.querySelectorAll("a")].map((a) => a.getAttribute("href")) : [],
          modsText: mods?.textContent ?? "",
          starfieldLinked: !!mods && [...mods.querySelectorAll("[data-mod]")].some((card) => /starfield/i.test(card.textContent) && !!card.querySelector("a:not([data-notes-link])")),
          hasSoon: [...document.querySelectorAll("main *")].some((el) => el.children.length === 0 && /^\s*soon\s*$/i.test(el.textContent)),
          noteVisible: !!note && note.getClientRects().length > 0,
          fonts: {
            h1: h1 ? getComputedStyle(h1).fontFamily : "",
            games: gamesSection?.querySelector("h2") ? getComputedStyle(gamesSection.querySelector("h2")).fontFamily : "",
            mods: mods?.querySelector("h2") ? getComputedStyle(mods.querySelector("h2")).fontFamily : "",
          },
        };
      });
      expectEqual(info.heading, "Projects", "h1 text");
      // The pixel font belongs to the games, not to the page as a whole.
      if (!/fraunces/i.test(info.fonts.h1)) throw new Error(`h1 font is ${info.fonts.h1}, not Fraunces`);
      if (!/pixelify/i.test(info.fonts.games)) throw new Error(`Games heading font is ${info.fonts.games}, not Pixelify`);
      if (/pixelify/i.test(info.fonts.mods)) throw new Error("Mods heading uses the pixel font");
      expectEqual(info.sections.join(","), "games,mods", "sections in order");
      for (const game of games) {
        if (!info.gameHrefs.includes(game.href)) throw new Error(`#games has no link to ${game.href}`);
      }
      if (!/Starfield mod/.test(info.modsText) || !/in progress/i.test(info.modsText)) throw new Error("#mods lacks the in-progress Starfield mod");
      if (info.starfieldLinked) throw new Error("the in-progress Starfield mod card is a link");
      if (info.hasSoon) throw new Error('the page still has a "soon" placeholder');
      if (info.noteVisible) throw new Error("desktop-only note is visible at 1280px");
      const narrowNote = await narrow.evaluate(() => {
        const note = document.querySelector("[data-desktop-only-note]");
        return !!note && note.getClientRects().length > 0;
      });
      if (!narrowNote) throw new Error("desktop-only note is hidden at 360px");
    } finally {
      await wide.close();
      await narrow.close();
    }
    for (const id of ["games", "mods"]) {
      // Arrive from another page, as a visitor following a link would.
      const page = await openPage(browser, base + "/", { width: 1280, height: 700 });
      try {
        await page.goto(`${base}/projects/#${id}`, { waitUntil: "networkidle0" });
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        const m = await page.evaluate((id) => {
          const heading = document.querySelector(`section#${id} h2`);
          const header = document.querySelector("[data-site-header]");
          return { top: heading?.getBoundingClientRect().top ?? -1, bottom: heading?.getBoundingClientRect().bottom ?? -1, headerBottom: header.getBoundingClientRect().bottom, scrollY: window.scrollY, innerHeight: window.innerHeight };
        }, id);
        if (m.top < 0 || m.bottom > m.innerHeight) throw new Error(`/projects/#${id}: section heading is not in view (top ${m.top}px)`);
        if (m.scrollY > 0 && m.top < m.headerBottom - m.scrollY - 1 && m.top < 8) throw new Error(`/projects/#${id}: section heading sits under the top edge`);
      } finally {
        await page.close();
      }
    }
  },


  // Design notes: every card of a project with notes links to them and still
  // links to the project itself; the link lands on the notes, which show the
  // tags and every section.
  async checkDesignNotes(browser, base) {
    const { projects, notesHref } = await import("../src/content/projects.ts");
    const { loadNotes } = await import("../src/lib/notes.ts");
    const withNotes = projects.filter((p) => p.notes);
    if (!withNotes.length) throw new Error("no project has design notes");
    for (const project of withNotes) {
      const notes = loadNotes(project.notes);
      const target = notesHref(project);
      for (const [path, width] of [["/", 1280], ["/", 360], ["/projects/", 1280], ["/projects/", 360]]) {
        if (path === "/" && !project.featured) continue;
        const where = `${project.slug} card on ${path} at ${width}px`;
        const page = await openPage(browser, base + path, { width });
        try {
          const card = await page.evaluateHandle(
            (href) => document.querySelector(`main [data-notes-link][href="${href}"]`)?.closest("[data-game], [data-mod]") ?? null,
            target,
          );
          if (!card.asElement()) throw new Error(`${where}: no link to ${target}`);
          const hit = await page.evaluate((card) => {
            card.scrollIntoView({ block: "center" });
            const at = (el, fx, fy) => {
              const r = el.getBoundingClientRect();
              return document.elementFromPoint(r.left + r.width * fx, r.top + r.height * fy)?.closest("a")?.getAttribute("href");
            };
            return { notes: at(card.querySelector("[data-notes-link]"), 0.5, 0.5), band: at(card, 0.5, 0.2), corner: at(card, 0.97, 0.95) };
          }, card);
          expectEqual(hit.notes, target, `${where}: clicking "Design notes" goes to`);
          expectEqual(hit.band, project.href, `${where}: clicking the top of the card goes to`);
          expectEqual(hit.corner, project.href, `${where}: clicking the corner of the card goes to`);
          await page.click(`main [data-notes-link][href="${target}"]`);
          await page.waitForSelector("[data-design-notes]");
          await page.waitForFunction(() => {
            const heading = document.querySelector("[data-design-notes]").parentElement.querySelector("h1, h2");
            const top = heading.getBoundingClientRect().top;
            return top >= 0 && top < innerHeight / 2;
          }, { timeout: 5000 }).catch(() => {
            throw new Error(`${where}: the notes heading is not in view after following the link`);
          });
          expectEqual(await page.evaluate(() => location.pathname + location.hash), target, `${where}: address after the click`);
        } finally {
          await page.close();
        }
      }
      // The /projects/<slug>/ address always leads to the notes.
      const page = await openPage(browser, null);
      try {
        await page.goto(`${base}/projects/${project.slug}/`, { waitUntil: "load" });
        await page.waitForSelector("[data-design-notes]", { timeout: 5000 });
        const shown = await page.evaluate(() => {
          const root = document.querySelector("[data-design-notes]");
          return {
            address: location.pathname + location.hash,
            text: root.parentElement.textContent,
            tags: [...root.querySelectorAll('[aria-label="Tags"] li')].map((li) => li.textContent),
            sections: [...root.querySelectorAll("section > :is(h2, h3)")].map((h) => h.textContent),
          };
        });
        expectEqual(shown.address, target, `/projects/${project.slug}/ leads to`);
        for (const text of [notes.title, notes.pitch]) if (!shown.text.includes(text)) throw new Error(`${project.slug}: the notes do not show "${text}"`);
        expectEqual(shown.tags.join(), notes.tags.join(), `${project.slug}: tags`);
        expectEqual(shown.sections.join(), notes.sections.map((s) => s.heading).join(), `${project.slug}: sections`);
      } finally {
        await page.close();
      }
    }
  },

  // The resume prints on one Letter page (Print button), and so does the
  // downloaded PDF, which `pnpm resume:pdf` builds with the same margins.
  async checkResumeOnePage(browser, base) {
    const pages = (pdf) => (Buffer.from(pdf).toString("latin1").match(/\/Type \/Page\b/g) ?? []).length;
    const page = await openPage(browser, base + "/resume/");
    try {
      expectEqual(pages(await page.pdf({ format: "Letter", preferCSSPageSize: true })), 1, "printed pages");
      const href = await page.$eval("a[download]", (a) => a.href);
      const response = await fetch(href);
      if (!response.ok) throw new Error(`${href} answered ${response.status}`);
      expectEqual(pages(await response.arrayBuffer()), 1, "pages in the PDF");
    } finally {
      await page.close();
    }
  },

  // On phones, each role's dates fit on one line instead of squeezing beside
  // the title. (Print and desktop are covered by compare-screens.)
  async checkResumePhone(browser, base) {
    const page = await openPage(browser, base + "/resume/", { width: 360 });
    try {
      const wrapped = await page.evaluate(() =>
        [...document.querySelectorAll("h3 .dates")]
          .filter((el) => el.getBoundingClientRect().height > parseFloat(getComputedStyle(el).lineHeight) * 1.5)
          .map((el) => el.textContent),
      );
      if (wrapped.length) throw new Error(`dates wrap at 360px: ${wrapped.join(", ")}`);
    } finally {
      await page.close();
    }
  },

  async checkNotFoundPage(browser, base) {
    const context = await browser.createBrowserContext();
    const page = await openPage(browser, null, { scheme: "dark", context });
    try {
      const response = await page.goto(base + NOT_FOUND_PATH, { waitUntil: "load" });
      expectEqual(response.status(), 404, "status");
      const info = await page.evaluate(() => ({
        header: !!document.querySelector("[data-site-header]"),
        homeLink: !!document.querySelector('main a[href="/"]'),
        theme: document.documentElement.dataset.theme ?? null,
      }));
      if (!info.header) throw new Error("no site header");
      if (!info.homeLink) throw new Error("no link home in main");
      expectEqual(info.theme, "dark", "theme with system dark");
    } finally {
      await context.close();
    }
  },

  async checkBadmintonFrame(browser, base) {
    const page = await openPage(browser, base + "/badminton/");
    try {
      const info = await page.evaluate(() => {
        const h1 = document.querySelector("h1");
        return {
          header: !!document.querySelector("[data-site-header]"),
          heading: h1?.textContent?.trim(),
          headingFont: h1 ? getComputedStyle(h1).fontFamily : "",
          court: !!document.querySelector("[data-play-area] #game-container"),
          controls: document.querySelector('[aria-label="Controls"]')?.textContent ?? "",
          note: document.querySelector("[data-desktop-only-note]")?.textContent ?? "",
          back: document.querySelector("[data-site-header] a")?.getAttribute("href"),
        };
      });
      if (!info.header) throw new Error("no site header");
      expectEqual(info.heading, "Badminton", "h1 text");
      if (!/pixelify/i.test(info.headingFont)) throw new Error(`h1 font is ${info.headingFont}, not Pixelify`);
      if (!info.court) throw new Error("no #game-container inside [data-play-area]");
      if (!info.controls.includes("WASD")) throw new Error("controls do not mention WASD");
      if (info.back !== "/projects/#games") throw new Error(`back link goes to ${info.back}`);
      if (!info.note.startsWith("This game needs")) throw new Error(`the keyboard note reads "${info.note}" on a single-game page`);
    } finally {
      await page.close();
    }
  },

  // The crosshair follows the mouse unscrolled, after scrolling the page and
  // after scrolling the play area sideways.
  async checkBadmintonAim(browser, base) {
    const page = await openPage(browser, null, { width: 1280, height: 700 });
    try {
      // Measure only once fonts and layout have settled: a late font swap
      // moves the court after the crosshair was placed.
      await page.goto(base + "/badminton/", { waitUntil: "networkidle0" });
      await page.evaluate(() => document.fonts.ready);
      async function offset() {
        const target = await page.evaluate(() => {
          const r = document.querySelector("#court").getBoundingClientRect();
          return { x: r.left + r.width * 0.75, y: r.top + r.height / 2 };
        });
        // Nudge then move, so the game sees a fresh event at the target.
        await page.mouse.move(target.x - 10, target.y);
        await page.mouse.move(target.x, target.y);
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        return page.evaluate(({ x, y }) => {
          const r = document.querySelector('#court svg[viewBox="0 0 474.27 474.27"]').getBoundingClientRect();
          return { dx: r.left + r.width / 2 - x, dy: r.top + r.height / 2 - y };
        }, target);
      }
      const still = await offset();
      if (Math.abs(still.dx) > 6 || Math.abs(still.dy) > 6) {
        throw new Error(`unscrolled: crosshair is ${still.dx.toFixed(1)}, ${still.dy.toFixed(1)} px from the mouse`);
      }
      await page.evaluate(() => window.scrollBy(0, 120));
      const pageScrolled = await offset();
      await page.evaluate(() => {
        document.querySelector("[data-play-area]").parentElement.scrollLeft = 60;
      });
      const areaScrolled = await offset();
      for (const [name, o] of [["after scrolling the page", pageScrolled], ["after scrolling the play area", areaScrolled]]) {
        if (Math.abs(o.dx - still.dx) > 1 || Math.abs(o.dy - still.dy) > 1) {
          throw new Error(`${name}: crosshair is ${o.dx.toFixed(1)}, ${o.dy.toFixed(1)} px from the mouse (unscrolled: ${still.dx.toFixed(1)}, ${still.dy.toFixed(1)})`);
        }
      }
    } finally {
      await page.close();
    }
  },

  // On pages shorter than the window the footer sits at the bottom of the
  // window; it is never fixed or sticky, so on long pages it follows the content.
  async checkFooterAtBottom(browser, base) {
    const failures = [];
    for (const path of ["/", "/projects/", "/badminton/", NOT_FOUND_PATH]) {
      for (const height of [800, 2400]) {
        const page = await openPage(browser, base + path, { width: 1280, height });
        const m = await page.evaluate(() => {
          const footer = document.querySelector("footer");
          const r = footer.getBoundingClientRect();
          return {
            position: getComputedStyle(footer).position,
            bottom: r.bottom + window.scrollY,
            docHeight: document.documentElement.scrollHeight,
            innerHeight: window.innerHeight,
          };
        });
        if (m.position !== "static") failures.push(`${path}: footer is position ${m.position}`);
        const expected = Math.max(m.docHeight, m.innerHeight);
        if (Math.abs(m.bottom - expected) > 1) {
          failures.push(`${path} at 1280x${height}: footer ends at ${m.bottom}px, page ends at ${expected}px`);
        }
        await page.close();
      }
    }
    if (failures.length) throw new Error(failures.join("\n"));
  },

  // Sprites may draw past the court's edge (on main they spill over the page).
  // Whatever wraps the play area must not cut them off or start scrolling up
  // and down when the player walks into a corner or aims at the bottom wall.
  async checkPlayAreaNotClipped(browser, base) {
    const failures = [];
    for (const width of [1280, 1600]) {
      const page = await openPage(browser, null, { width, height: 1000 });
      try {
        await page.goto(base + "/badminton/", { waitUntil: "networkidle0" });
        await page.evaluate(() => document.fonts.ready);
        const measure = (where) =>
          page.evaluate((where) => {
            const out = [];
            const court = document.querySelector("#game-container");
            const sprites = [...document.querySelectorAll("#court svg")].filter((s) => s.getBoundingClientRect().width > 0);
            for (let el = court.parentElement; el && el !== document.body; el = el.parentElement) {
              const cs = getComputedStyle(el);
              if (cs.overflowX === "visible" && cs.overflowY === "visible") continue;
              if (el.scrollHeight > el.clientHeight) out.push(`${where}: a wrapper scrolls vertically (${el.scrollHeight} > ${el.clientHeight})`);
              const box = el.getBoundingClientRect();
              for (const s of sprites) {
                const r = s.getBoundingClientRect();
                const x = r.left - box.left - el.clientLeft + el.scrollLeft;
                const y = r.top - box.top - el.clientTop + el.scrollTop;
                if (x < -0.5 || y < -0.5 || x + r.width > el.scrollWidth + 0.5 || y + r.height > el.clientHeight + 0.5) {
                  out.push(`${where}: a ${Math.round(r.width)}px sprite is cut off by a wrapper`);
                }
              }
            }
            for (const s of sprites) {
              const r = s.getBoundingClientRect();
              if (r.left + window.scrollX < -0.5 || r.top + window.scrollY < -0.5) out.push(`${where}: a sprite is off the page's top or left edge`);
            }
            return out;
          }, where);
        const hold = async (keys, ms) => {
          for (const k of keys) await page.keyboard.down(k);
          await new Promise((done) => setTimeout(done, ms));
          for (const k of keys) await page.keyboard.up(k);
          await new Promise((done) => setTimeout(done, 100));
        };
        await hold(["a", "s"], 1500);
        failures.push(...(await measure(`${width}px, bottom-left corner`)));
        await hold(["w"], 2000);
        failures.push(...(await measure(`${width}px, top-left corner`)));
        const court = await page.evaluate(() => {
          const r = document.querySelector("#court").getBoundingClientRect();
          return { x: r.left + r.width * 0.75, y: r.bottom + 150 };
        });
        await page.mouse.move(court.x, court.y - 200);
        await page.mouse.move(court.x, court.y);
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        failures.push(...(await measure(`${width}px, aiming below the court`)));
      } finally {
        await page.close();
      }
    }
    if (failures.length) throw new Error([...new Set(failures)].join("\n"));
  },

  // With site storage blocked, reading window.localStorage itself throws.
  // The switch must still flip the theme without an uncaught error.
  async checkToggleBlockedStorage(browser, base) {
    const context = await browser.createBrowserContext();
    const page = await context.newPage();
    try {
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.evaluateOnNewDocument(() => {
        Object.defineProperty(window, "localStorage", {
          get() {
            throw new DOMException("Access is denied for this document.", "SecurityError");
          },
        });
      });
      await page.goto(base + "/", { waitUntil: "networkidle0" });
      const before = await themeOf(page);
      await page.click("[data-theme-toggle]");
      if ((await themeOf(page)) === before) throw new Error("the switch did not flip the theme");
      if (errors.length) throw new Error(`uncaught errors: ${errors.join("; ")}`);
    } finally {
      await context.close();
    }
  },

  async checkIcons(browser, base) {
    const page = await openPage(browser, base + "/");
    try {
      const hrefs = await page.evaluate(() =>
        ["icon", "apple-touch-icon"].map((rel) => [...document.querySelectorAll(`link[rel="${rel}"]`)].map((l) => l.href)),
      );
      if (!hrefs[0].length) throw new Error('no link[rel="icon"]');
      if (!hrefs[1].length) throw new Error('no link[rel="apple-touch-icon"]');
      for (const href of hrefs.flat()) {
        const response = await fetch(href);
        if (response.status !== 200) throw new Error(`${href} answered ${response.status}`);
      }
    } finally {
      await page.close();
    }
  },
};

async function saveScreenshots(browser, base, dir) {
  await mkdir(dir, { recursive: true });
  for (const path of PAGES) {
    const slug = path === "/" ? "home" : path.replaceAll("/", "");
    for (const width of [360, 768, 1280]) {
      for (const scheme of SCHEMES) {
        const page = await openPage(browser, null, { width, scheme });
        await page.goto(base + path, { waitUntil: "networkidle0" });
        await page.evaluate(() => document.fonts.ready);
        await page.screenshot({ path: join(dir, `${slug}-${width}-${scheme}.png`), fullPage: true });
        await page.close();
      }
    }
  }
  console.log(`Screenshots saved to ${dir}`);
}

async function main() {
  const only = arg("--only");
  const names = only ? [only] : Object.keys(checks);
  for (const name of names) if (!checks[name]) throw new Error(`no check named ${name}`);

  const server = await startServer(arg("--out", "out"));
  const browser = await puppeteer.launch({ args: process.env.CI ? ["--no-sandbox"] : [] });
  let failed = 0;
  try {
    for (const name of names) {
      try {
        await checks[name](browser, server.url);
        console.log(`PASS ${name}`);
      } catch (error) {
        failed++;
        console.log(`FAIL ${name}\n  ${String(error.message).replaceAll("\n", "\n  ")}`);
      }
    }
    const screenshots = arg("--screenshots");
    if (screenshots) await saveScreenshots(browser, server.url, screenshots);
  } finally {
    await browser.close();
    await server.close();
  }
  for (const line of new Set(skipped)) console.log(`SKIP ${line}`);
  console.log(`${names.length - failed}/${names.length} checks passed${skipped.length ? ", some skipped (see SKIP lines)" : ""}`);
  process.exitCode = failed ? 1 : 0;
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
