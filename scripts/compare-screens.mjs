// Compares screenshots of two builds of the site, byte for byte, for the
// pages that must not change: the resume (screen and print) and the badminton
// court. Usage:
//   node scripts/compare-screens.mjs <baseOutDir> <branchOutDir> <reportDir> [--only <name>]
// Writes <name>-base.png and <name>-branch.png to reportDir and exits non-zero
// if any pair differs.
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
  },
};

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
    const same = before.equals(after);
    if (!same) differ++;
    console.log(`${same ? "SAME" : "DIFF"} ${name}`);
  }
} finally {
  await browser.close();
  await Promise.all([baseServer.close(), branchServer.close()]);
}
process.exitCode = differ ? 1 : 0;
