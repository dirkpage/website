// Compares screenshots of two builds of the site, byte for byte, for the
// pages that must not change: the resume (screen and print) and the badminton
// court. Usage:
//   node scripts/compare-screens.mjs <baseOutDir> <branchOutDir> <reportDir> [--only <name>]
// Writes <name>-base.png and <name>-branch.png to reportDir and exits non-zero
// if any pair differs by more than its comparison's maxDifferentPixels (0
// unless set).
import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import puppeteer from "puppeteer";
import { startServer } from "./lib/serve-out.mjs";

const COMPARISONS = {
  "resume-screen": { path: "/resume/", width: 1280, height: 900, fullPage: true },
  "resume-print": { path: "/resume/", width: 1280, height: 900, fullPage: true, media: "print" },
  "badminton-court": {
    path: "/badminton/",
    width: 1600,
    height: 1000,
    element: "#game-container",
    wait: 1000,
    // The crosshair spins on a timer, so it is hidden in both builds.
    css: '#court svg[viewBox="0 0 474.27 474.27"] { visibility: hidden !important; }',
    // The birdie is a rotated SVG with gradients. Where the court sits on the
    // page changes its anti-aliasing slightly (about 260 pixels inside the
    // 24px birdie). A real change to the court, lines, players or score
    // changes thousands of pixels.
    maxDifferentPixels: 400,
  },
};

// Counts pixels whose RGB differs between two PNGs of the same size, by
// drawing both into canvases in the browser.
async function countDifferentPixels(browser, a, b) {
  const page = await browser.newPage();
  try {
    return await page.evaluate(
      async (a, b) => {
        const load = (src) =>
          new Promise((done) => {
            const img = new Image();
            img.onload = () => done(img);
            img.src = src;
          });
        const [ia, ib] = await Promise.all([load(a), load(b)]);
        if (ia.width !== ib.width || ia.height !== ib.height) return Infinity;
        const pixels = (img) => {
          const canvas = document.createElement("canvas");
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext("2d");
          ctx.drawImage(img, 0, 0);
          return ctx.getImageData(0, 0, img.width, img.height).data;
        };
        const [pa, pb] = [pixels(ia), pixels(ib)];
        let count = 0;
        for (let i = 0; i < pa.length; i += 4) {
          if (pa[i] !== pb[i] || pa[i + 1] !== pb[i + 1] || pa[i + 2] !== pb[i + 2]) count++;
        }
        return count;
      },
      `data:image/png;base64,${a.toString("base64")}`,
      `data:image/png;base64,${b.toString("base64")}`,
    );
  } finally {
    await page.close();
  }
}

async function shoot(browser, base, { path, width, height, fullPage, media, element, wait, css }) {
  const page = await browser.newPage();
  try {
    await page.setViewport({ width, height });
    await page.emulateMediaFeatures([{ name: "prefers-color-scheme", value: "light" }]);
    if (media) await page.emulateMediaType(media);
    await page.goto(base + path, { waitUntil: "networkidle0" });
    if (css) await page.addStyleTag({ content: css });
    await page.evaluate(() => document.fonts.ready);
    if (wait) await new Promise((done) => setTimeout(done, wait));
    if (element) {
      const handle = await page.$(element);
      if (!handle) throw new Error(`${path} has no ${element}`);
      return Buffer.from(await handle.screenshot());
    }
    return Buffer.from(await page.screenshot({ fullPage }));
  } finally {
    await page.close();
  }
}

const [baseDir, branchDir, reportDir] = process.argv.slice(2).filter((a, i, all) => !a.startsWith("--") && all[i - 1] !== "--only");
if (!baseDir || !branchDir || !reportDir) {
  console.error("usage: compare-screens.mjs <baseOutDir> <branchOutDir> <reportDir> [--only <name>]");
  process.exit(2);
}
const onlyIndex = process.argv.indexOf("--only");
const names = onlyIndex === -1 ? Object.keys(COMPARISONS) : [process.argv[onlyIndex + 1]];

await mkdir(reportDir, { recursive: true });
const [baseServer, branchServer] = await Promise.all([startServer(baseDir), startServer(branchDir)]);
const browser = await puppeteer.launch({ args: process.env.CI ? ["--no-sandbox"] : [] });
let differ = 0;
try {
  for (const name of names) {
    const spec = COMPARISONS[name];
    if (!spec) throw new Error(`no comparison named ${name}`);
    const [before, after] = [await shoot(browser, baseServer.url, spec), await shoot(browser, branchServer.url, spec)];
    await writeFile(join(reportDir, `${name}-base.png`), before);
    await writeFile(join(reportDir, `${name}-branch.png`), after);
    if (before.equals(after)) {
      console.log(`SAME ${name}`);
      continue;
    }
    const count = await countDifferentPixels(browser, before, after);
    const allowed = spec.maxDifferentPixels ?? 0;
    if (count > allowed) differ++;
    console.log(`${count > allowed ? "DIFF" : "SAME"} ${name} (${count === Infinity ? "different sizes" : `${count} pixels differ, ${allowed} allowed`})`);
  }
} finally {
  await browser.close();
  await Promise.all([baseServer.close(), branchServer.close()]);
}
process.exitCode = differ ? 1 : 0;
