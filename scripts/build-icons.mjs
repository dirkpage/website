// Regenerates src/app/favicon.ico (16, 32 and 48 px) and src/app/apple-icon.png
// (180 px) from src/app/icon.svg. Run with `pnpm icons` after changing the mark,
// and commit the results.
import { readFile, writeFile } from "node:fs/promises";
import puppeteer from "puppeteer";
import { MARK_LETTER_PATH, MARK_VIEWBOX } from "../src/components/site/mark-path.ts";

const iconSvg = await readFile("src/app/icon.svg", "utf8");
if (!iconSvg.includes(`d="${MARK_LETTER_PATH}"`)) {
  throw new Error("src/app/icon.svg's letter path differs from MARK_LETTER_PATH in src/components/site/mark-path.ts");
}

// iOS masks the corners itself and shows transparency as black, so the touch
// icon is the mark full-bleed: a solid square, no rounding, no outline.
const appleSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${MARK_VIEWBOX}">
  <rect width="32" height="32" fill="#FF6B4A"/>
  <path fill="#1C1A17" d="${MARK_LETTER_PATH}"/>
</svg>`;

const browser = await puppeteer.launch({ args: process.env.CI ? ["--no-sandbox"] : [] });

async function render(svg, size, transparent) {
  const page = await browser.newPage();
  await page.setViewport({ width: size, height: size });
  const sized = svg.replace("<svg ", `<svg width="${size}" height="${size}" `);
  await page.setContent(`<!DOCTYPE html><style>html,body{margin:0}svg{display:block}</style>${sized}`);
  const png = await page.screenshot({ omitBackground: transparent, clip: { x: 0, y: 0, width: size, height: size } });
  await page.close();
  return Buffer.from(png);
}

// An ICO file that stores PNG images: ICONDIR header, one ICONDIRENTRY per
// image, then the PNG data.
function ico(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0); // reserved
  header.writeUInt16LE(1, 2); // type: icon
  header.writeUInt16LE(images.length, 4);
  let offset = 6 + 16 * images.length;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(16);
    entry.writeUInt8(size >= 256 ? 0 : size, 0); // width
    entry.writeUInt8(size >= 256 ? 0 : size, 1); // height
    entry.writeUInt8(0, 2); // palette colours
    entry.writeUInt8(0, 3); // reserved
    entry.writeUInt16LE(1, 4); // colour planes
    entry.writeUInt16LE(32, 6); // bits per pixel
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map(({ png }) => png)]);
}

try {
  const sizes = [16, 32, 48];
  const images = [];
  for (const size of sizes) images.push({ size, png: await render(iconSvg, size, true) });
  await writeFile("src/app/favicon.ico", ico(images));
  await writeFile("src/app/apple-icon.png", await render(appleSvg, 180, false));
} finally {
  await browser.close();
}
console.log("Wrote src/app/favicon.ico and src/app/apple-icon.png");
