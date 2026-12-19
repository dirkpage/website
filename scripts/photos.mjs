// Turns the originals in photos/ (git-ignored) into web-sized WebP copies in
// public/photos/, which are committed. Each photo is turned upright using its
// orientation flag, and all metadata (location, camera, dates) is dropped:
// sharp keeps none unless asked to. Usage: pnpm photos
import { mkdir, readdir } from "node:fs/promises";
import { basename, extname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import sharp from "sharp";
import { PHOTO_WIDTHS, photoName } from "../src/content/photos.ts";

const READABLE = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const HEIC = new Set([".heic", ".heif"]);

// Writes <name>-<width>.webp for each width to outDir; returns their paths.
export async function processPhoto(inputPath, outDir) {
  const ext = extname(inputPath).toLowerCase();
  const file = basename(inputPath);
  if (HEIC.has(ext)) throw new Error(`${file}: HEIC is not supported. Export it as JPEG first.`);
  if (!READABLE.has(ext)) throw new Error(`${file}: only JPEG, PNG and WebP photos are supported.`);
  await mkdir(outDir, { recursive: true });
  const name = photoName(file);
  const written = [];
  for (const width of PHOTO_WIDTHS) {
    const out = join(outDir, `${name}-${width}.webp`);
    await sharp(inputPath).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78 }).toFile(out);
    written.push(out);
  }
  return written;
}

async function main() {
  const root = fileURLToPath(new URL("..", import.meta.url));
  const source = join(root, "photos");
  const files = (await readdir(source).catch(() => null))?.filter((f) => !f.startsWith(".")).sort();
  if (!files?.length) {
    console.log("No photos found. Put originals in photos/ at the repo root, then run pnpm photos again.");
    return;
  }
  for (const file of files) {
    for (const out of await processPhoto(join(source, file), join(root, "public", "photos"))) {
      console.log(out.slice(root.length));
    }
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((error) => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
