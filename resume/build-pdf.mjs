// Builds resume/resume.pdf from resume/resume.md and copies it to
// public/resume/ for the site. Run with `pnpm resume:pdf`.
//
// The Markdown is rendered by src/lib/resume.ts, the same code the /resume
// page uses, so the PDF and the page always match. Needs Node 22.18+ to
// import the .ts file directly.
import { copyFile, mkdir, readFile } from "node:fs/promises";
import puppeteer from "puppeteer";
import { loadResume } from "../src/lib/resume.ts";

const { title, html } = loadResume();
const css = await readFile("resume/resume.css", "utf8");
const doc = `<!DOCTYPE html>
<html>
  <head><meta charset="utf-8"><title>${title}</title><style>${css}</style></head>
  <body>${html}</body>
</html>`;

const browser = await puppeteer.launch({
  // GitHub's Ubuntu runners can't use Chrome's sandbox; CI=true is set there.
  args: process.env.CI ? ["--no-sandbox"] : [],
});
try {
  const page = await browser.newPage();
  await page.setContent(doc, { waitUntil: "load" });
  await page.emulateMediaType("screen");
  await page.pdf({
    path: "resume/resume.pdf",
    format: "Letter",
    printBackground: true,
    margin: { top: "0.55in", right: "0.75in", bottom: "0.55in", left: "0.75in" },
  });
} finally {
  await browser.close();
}

await mkdir("public/resume", { recursive: true });
await copyFile("resume/resume.pdf", "public/resume/resume.pdf");
console.log("Wrote resume/resume.pdf and public/resume/resume.pdf");
